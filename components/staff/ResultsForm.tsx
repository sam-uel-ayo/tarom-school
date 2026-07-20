'use client';

import React, { useState, useEffect } from 'react';
import StudentSelector from './StudentSelector';
import TermSelector from './TermSelector';
import SubjectResultRow, { SubjectScore } from './SubjectResultRow';
import SignatureUpload from './SignatureUpload';
import Card from '../ui/Card';
import Button from '../ui/Button';

interface Student {
  studentId: string;
  fullName: string;
  className: string;
}

export default function ResultsForm() {
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<string>('');
  const [selectedTerm, setSelectedTerm] = useState<number>(1);
  
  const [scores, setScores] = useState<SubjectScore[]>([]);
  const [signature, setSignature] = useState<string>('');
  
  const [isLoadingStudents, setIsLoadingStudents] = useState<boolean>(true);
  const [isLoadingResults, setIsLoadingResults] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'warning' } | null>(null);

  // Show temporary toast
  const showToast = (message: string, type: 'success' | 'error' | 'warning') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 5000);
  };

  // Fetch students on mount
  useEffect(() => {
    async function fetchStudents() {
      try {
        setIsLoadingStudents(true);
        const res = await fetch('/api/sheets?action=getStudents');
        const data = await res.json();
        if (Array.isArray(data)) {
          setStudents(data);
        } else {
          showToast('Failed to parse students list.', 'error');
        }
      } catch (err) {
        showToast('Error loading students from server.', 'error');
      } finally {
        setIsLoadingStudents(false);
      }
    }
    fetchStudents();
  }, []);

  // Sync form with localStorage when student/term changes
  useEffect(() => {
    if (!selectedStudent) return;
    
    const localKey = `results_${selectedStudent}_${selectedTerm}`;
    const cached = localStorage.getItem(localKey);
    
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        setScores(parsed.scores || []);
        setSignature(parsed.signature || '');
        showToast('Restored unsaved draft from local storage.', 'warning');
      } catch (e) {
        // Bad cache, do nothing
      }
    } else {
      // Clear current form if no cache
      setScores([]);
      setSignature('');
    }
  }, [selectedStudent, selectedTerm]);

  // Save to localStorage on changes
  const saveToLocal = (updatedScores: SubjectScore[], updatedSig: string) => {
    if (!selectedStudent) return;
    const localKey = `results_${selectedStudent}_${selectedTerm}`;
    localStorage.setItem(localKey, JSON.stringify({
      scores: updatedScores,
      signature: updatedSig
    }));
  };

  const handleScoreChange = (index: number, field: keyof SubjectScore, value: any) => {
    const updated = [...scores];
    updated[index] = { ...updated[index], [field]: value };
    setScores(updated);
    saveToLocal(updated, signature);
  };

  const handleSignatureChange = (base64: string) => {
    setSignature(base64);
    saveToLocal(scores, base64);
  };

  const handleAddSubject = () => {
    const updated = [...scores, { subject: '', test: '', note: '', assignment: '', exam: '' }];
    setScores(updated);
    saveToLocal(updated, signature);
  };

  const handleRemoveSubject = (index: number) => {
    const updated = scores.filter((_, i) => i !== index);
    setScores(updated);
    saveToLocal(updated, signature);
  };

  // Load existing results from backend
  const handleLoadResults = async () => {
    if (!selectedStudent) {
      showToast('Please select a student first.', 'error');
      return;
    }

    try {
      setIsLoadingResults(true);
      const res = await fetch(`/api/sheets?action=getResults&term=${selectedTerm}`);
      const data = await res.json();
      
      if (Array.isArray(data)) {
        // Filter rows for the selected student
        const studentResults = data.filter((r: any) => r.studentId === selectedStudent);
        
        if (studentResults.length > 0) {
          const loadedScores: SubjectScore[] = studentResults.map((r: any) => ({
            subject: r.subject,
            test: r.test,
            note: r.note,
            assignment: r.assignment,
            exam: r.exam
          }));
          
          // Get signature if present in any row
          const firstWithSig = studentResults.find((r: any) => r.signatureBase64);
          const loadedSig = firstWithSig ? firstWithSig.signatureBase64 : '';
          
          setScores(loadedScores);
          setSignature(loadedSig);
          
          // Cache loaded data
          saveToLocal(loadedScores, loadedSig);
          showToast(`Successfully loaded results for student.`, 'success');
        } else {
          // Initialize with 5 blank rows
          const defaultRows = Array(5).fill(null).map(() => ({
            subject: '', test: '', note: '', assignment: '', exam: ''
          }));
          setScores(defaultRows);
          setSignature('');
          showToast('No results found. Started with fresh rows.', 'warning');
        }
      } else {
        showToast('Failed to load existing results from server.', 'error');
      }
    } catch (e) {
      showToast('Connection error while fetching results.', 'error');
    } finally {
      setIsLoadingResults(false);
    }
  };

  // Validate values before saving
  const validateForm = () => {
    if (scores.length === 0) {
      showToast('Please add at least one subject.', 'error');
      return false;
    }

    for (let i = 0; i < scores.length; i++) {
      const s = scores[i];
      if (!s.subject.trim()) {
        showToast(`Subject name at row ${i + 1} cannot be empty.`, 'error');
        return false;
      }
      
      const t = Number(s.test) || 0;
      const n = Number(s.note) || 0;
      const a = Number(s.assignment) || 0;
      const e = Number(s.exam) || 0;

      if (t < 0 || t > 15) {
        showToast(`Test score for ${s.subject} must be between 0 and 15.`, 'error');
        return false;
      }
      if (n < 0 || n > 15) {
        showToast(`Note score for ${s.subject} must be between 0 and 15.`, 'error');
        return false;
      }
      if (a < 0 || a > 10) {
        showToast(`Assignment score for ${s.subject} must be between 0 and 10.`, 'error');
        return false;
      }
      if (e < 0 || e > 60) {
        showToast(`Exam score for ${s.subject} must be between 0 and 60.`, 'error');
        return false;
      }
    }
    
    return true;
  };

  const handleSaveResults = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudent) {
      showToast('Select a student before saving.', 'error');
      return;
    }
    if (!validateForm()) return;

    if (!signature) {
      const confirmSaveWithoutSig = window.confirm(
        'Warning: No signature has been uploaded. Do you want to save without a signature?'
      );
      if (!confirmSaveWithoutSig) return;
    }

    try {
      setIsSaving(true);
      // Map rows including signature
      const subjectsPayload = scores.map((s) => ({
        subject: s.subject.trim(),
        test: Number(s.test) || 0,
        note: Number(s.note) || 0,
        assignment: Number(s.assignment) || 0,
        exam: Number(s.exam) || 0,
        signatureBase64: signature
      }));

      const response = await fetch('/api/sheets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'saveResults',
          term: selectedTerm,
          studentId: selectedStudent,
          subjects: subjectsPayload
        })
      });

      const data = await response.json();

      if (data.success) {
        showToast('Results saved successfully!', 'success');
        // Clear local storage cache on success
        const localKey = `results_${selectedStudent}_${selectedTerm}`;
        localStorage.removeItem(localKey);
      } else {
        showToast(data.error || 'Failed to save results.', 'error');
      }
    } catch (err) {
      showToast('Network error while saving results.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const selectedStudentInfo = students.find(s => s.studentId === selectedStudent);

  return (
    <div className="space-y-6">
      {/* Toast Alert */}
      {toast && (
        <div className={`fixed bottom-5 right-5 z-50 rounded-xl p-4 shadow-lg text-sm font-semibold transition-all duration-300 transform translate-y-0 ${
          toast.type === 'success' ? 'bg-green-600 text-white' :
          toast.type === 'error' ? 'bg-red-600 text-white' : 'bg-amber-500 text-gray-900'
        }`}>
          {toast.message}
        </div>
      )}

      {/* Selectors Card */}
      <Card title="Selection Panel" subtitle="Identify the student and term to manage grades">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
          {isLoadingStudents ? (
            <div className="col-span-3 flex justify-center py-4">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-school-primary border-t-transparent"></div>
              <span className="ml-2 text-sm text-gray-500">Loading student records...</span>
            </div>
          ) : (
            <>
              <div className="md:col-span-1">
                <StudentSelector
                  students={students}
                  value={selectedStudent}
                  onChange={setSelectedStudent}
                  disabled={isLoadingResults || isSaving}
                />
              </div>
              <div className="md:col-span-1">
                <TermSelector
                  value={selectedTerm}
                  onChange={setSelectedTerm}
                  disabled={isLoadingResults || isSaving}
                />
              </div>
              <div className="md:col-span-1">
                <Button
                  type="button"
                  variant="primary"
                  className="w-full"
                  onClick={handleLoadResults}
                  isLoading={isLoadingResults}
                  disabled={!selectedStudent || isSaving}
                >
                  Load Student Results
                </Button>
              </div>
            </>
          )}
        </div>
      </Card>

      {/* Scores Input form */}
      {selectedStudent && scores.length > 0 && (
        <form onSubmit={handleSaveResults} className="space-y-6">
          <Card 
            title={`Result entry — ${selectedStudentInfo?.fullName || selectedStudent}`}
            subtitle={`${selectedStudentInfo?.className || ''} | Term ${selectedTerm} Results`}
            headerAction={
              <Button
                type="button"
                variant="outline"
                onClick={handleAddSubject}
                disabled={isSaving}
              >
                + Add Subject Row
              </Button>
            }
          >
            <div className="space-y-4">
              {scores.map((score, index) => (
                <SubjectResultRow
                  key={index}
                  index={index}
                  score={score}
                  onChange={handleScoreChange}
                  onRemove={handleRemoveSubject}
                  disabled={isSaving}
                />
              ))}

              <div className="border-t border-gray-100 pt-6 mt-6">
                <SignatureUpload
                  value={signature}
                  onChange={handleSignatureChange}
                  disabled={isSaving}
                />
              </div>

              <div className="border-t border-gray-100 pt-6 mt-6 flex justify-end gap-3">
                <Button
                  type="submit"
                  variant="primary"
                  className="px-8 py-2.5 text-base"
                  isLoading={isSaving}
                >
                  Save Results
                </Button>
              </div>
            </div>
          </Card>
        </form>
      )}

      {selectedStudent && scores.length === 0 && !isLoadingResults && (
        <div className="bg-gray-50 border border-dashed border-gray-200 rounded-2xl p-12 text-center text-gray-500">
          <svg className="w-12 h-12 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
          </svg>
          <p className="font-semibold text-gray-600">No rows initialized yet</p>
          <p className="text-sm text-gray-400 mt-1">Click &quot;Load Student Results&quot; to fetch from the sheets database.</p>
        </div>
      )}
    </div>
  );
}
