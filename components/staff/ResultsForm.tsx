'use client';

import React, { useState, useEffect } from 'react';
import StudentSelector from './StudentSelector';
import TermSelector from './TermSelector';
import ClassSelector from './ClassSelector';
import SubjectResultRow, { SubjectScore } from './SubjectResultRow';
import ClassSubjectMatrix from './ClassSubjectMatrix';
import SignatureUpload from './SignatureUpload';
import Card from '../ui/Card';
import Button from '../ui/Button';

interface Student {
  studentId: string;
  fullName: string;
  className: string;
}

export default function ResultsForm() {
  const [activeTab, setActiveTab] = useState<'bySubject' | 'byStudent'>('bySubject');

  const [students, setStudents] = useState<Student[]>([]);
  const [fetchedSubjects, setFetchedSubjects] = useState<string[]>([]);
  const [selectedClassFilter, setSelectedClassFilter] = useState<string>('ALL');

  // Single Student state
  const [selectedStudent, setSelectedStudent] = useState<string>('');
  const [selectedTerm, setSelectedTerm] = useState<number>(1);
  const [scores, setScores] = useState<SubjectScore[]>([]);
  const [signature, setSignature] = useState<string>('');

  const [isLoadingStudents, setIsLoadingStudents] = useState<boolean>(true);
  const [isLoadingResults, setIsLoadingResults] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'warning' } | null>(null);

  // Show toast feedback
  const showToast = (message: string, type: 'success' | 'error' | 'warning') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 5000);
  };

  // Load students and existing subjects on mount
  useEffect(() => {
    async function loadInitialData() {
      try {
        setIsLoadingStudents(true);
        const [studentsRes, subjectsRes] = await Promise.all([
          fetch('/api/sheets?action=getStudents'),
          fetch('/api/sheets?action=getSubjects'),
        ]);

        const studentsData = await studentsRes.json();
        if (Array.isArray(studentsData)) {
          setStudents(studentsData);
        } else {
          showToast('Failed to parse students list.', 'error');
        }

        try {
          const subjectsData = await subjectsRes.json();
          if (Array.isArray(subjectsData)) {
            setFetchedSubjects(subjectsData);
          }
        } catch (e) {
          // ignore subject fetch error
        }
      } catch (err) {
        showToast('Error connecting to school portal.', 'error');
      } finally {
        setIsLoadingStudents(false);
      }
    }
    loadInitialData();
  }, []);

  // Filter students by selected class dropdown
  const filteredStudents = selectedClassFilter === 'ALL'
    ? students
    : students.filter((s) => s.className.toLowerCase() === selectedClassFilter.toLowerCase());

  // Restore draft from local storage when student or term changes
  useEffect(() => {
    if (!selectedStudent) return;
    
    const localKey = `results_${selectedStudent}_${selectedTerm}`;
    const cached = localStorage.getItem(localKey);
    
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        if (parsed.scores && parsed.scores.length > 0) {
          setScores(parsed.scores);
          if (parsed.signature) setSignature(parsed.signature);
        }
      } catch (e) {
        // Bad cache, ignore
      }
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

  const handleRemoveSubject = async (index: number) => {
    const target = scores[index];
    const updated = scores.filter((_, i) => i !== index);
    setScores(updated);
    saveToLocal(updated, signature);

    // If removing an existing subject from server, call deleteSubjectResult
    if (target.subject && selectedStudent) {
      try {
        await fetch('/api/sheets', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'deleteSubjectResult',
            term: selectedTerm,
            studentId: selectedStudent,
            subject: target.subject,
          }),
        });
        showToast(`Removed subject ${target.subject}`, 'warning');
      } catch (e) {
        // ignore network error
      }
    }
  };

  // Load existing results from backend for selected student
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
        const studentResults = data.filter((r: any) => r.studentId === selectedStudent);
        
        if (studentResults.length > 0) {
          const loadedScores: SubjectScore[] = studentResults.map((r: any) => ({
            subject: r.subject,
            test: r.test,
            note: r.note,
            assignment: r.assignment,
            exam: r.exam
          }));
          
          const firstWithSig = studentResults.find((r: any) => r.signatureBase64);
          const loadedSig = firstWithSig ? firstWithSig.signatureBase64 : '';
          
          setScores(loadedScores);
          if (loadedSig) setSignature(loadedSig);
          
          saveToLocal(loadedScores, loadedSig || signature);
          showToast(`Loaded ${studentResults.length} subjects for student.`, 'success');
        } else {
          // Initialize with 1 empty row
          const defaultRows: SubjectScore[] = [{ subject: '', test: '', note: '', assignment: '', exam: '' }];
          setScores(defaultRows);
          showToast('No existing scores found for student. Started fresh row.', 'warning');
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

  // Validate values before saving single student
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

    try {
      setIsSaving(true);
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
        showToast('Student subject scores saved successfully!', 'success');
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
  const availableClasses = Array.from(new Set(students.map((s) => s.className))).filter(Boolean);

  return (
    <div className="space-y-6">
      {/* Toast Alert */}
      {toast && (
        <div className={`fixed bottom-5 right-5 z-50 rounded-xl p-4 shadow-xl text-sm font-bold transition-all duration-300 transform translate-y-0 max-w-sm ${
          toast.type === 'success' ? 'bg-green-600 text-white' :
          toast.type === 'error' ? 'bg-red-600 text-white' : 'bg-amber-500 text-gray-900'
        }`}>
          {toast.message}
        </div>
      )}

      {/* Mode Switcher Tabs */}
      <div className="bg-white border border-gray-100 p-2 rounded-2xl shadow-sm flex flex-col sm:flex-row justify-between items-center gap-2">
        <div className="flex bg-gray-100/80 p-1 rounded-xl w-full sm:w-auto">
          <button
            type="button"
            onClick={() => setActiveTab('bySubject')}
            className={`flex-1 sm:flex-initial px-5 py-2.5 rounded-lg text-xs font-black transition-all ${
              activeTab === 'bySubject'
                ? 'bg-school-primary text-white shadow-md'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Fill by Subject (Class-wide)
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('byStudent')}
            className={`flex-1 sm:flex-initial px-5 py-2.5 rounded-lg text-xs font-black transition-all ${
              activeTab === 'byStudent'
                ? 'bg-school-primary text-white shadow-md'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Fill by Student
          </button>
        </div>
      </div>

      {/* TAB 1: Fill by Subject (Class-wide Matrix) */}
      {activeTab === 'bySubject' && (
        <ClassSubjectMatrix
          students={students}
          fetchedSubjects={fetchedSubjects}
          showToast={showToast}
        />
      )}

      {/* TAB 2: Fill by Student */}
      {activeTab === 'byStudent' && (
        <div className="space-y-6">
          {/* Selectors Card */}
          <Card title="Student Selection Panel" subtitle="Identify the student and term to manage grades">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 items-end">
              {isLoadingStudents ? (
                <div className="col-span-4 flex justify-center py-4">
                  <div className="h-6 w-6 animate-spin rounded-full border-2 border-school-primary border-t-transparent"></div>
                  <span className="ml-2 text-sm text-gray-500">Loading student records...</span>
                </div>
              ) : (
                <>
                  <div>
                    <TermSelector
                      value={selectedTerm}
                      onChange={setSelectedTerm}
                      disabled={isLoadingResults || isSaving}
                    />
                  </div>

                  <div>
                    <ClassSelector
                      value={selectedClassFilter}
                      onChange={setSelectedClassFilter}
                      availableClasses={availableClasses}
                      allowAll={true}
                      disabled={isLoadingResults || isSaving}
                      label="Filter Class"
                    />
                  </div>

                  <div>
                    <StudentSelector
                      students={filteredStudents}
                      value={selectedStudent}
                      onChange={setSelectedStudent}
                      disabled={isLoadingResults || isSaving}
                    />
                  </div>

                  <div>
                    <Button
                      type="button"
                      variant="primary"
                      className="w-full h-[46px]"
                      onClick={handleLoadResults}
                      isLoading={isLoadingResults}
                      disabled={!selectedStudent || isSaving}
                    >
                      Load Student Marks
                    </Button>
                  </div>
                </>
              )}
            </div>
          </Card>

          {/* Scores Input form */}
          {selectedStudent && scores.length > 0 && (
            <form onSubmit={handleSaveResults} className="space-y-6 pb-20 sm:pb-0">
              <Card 
                title={`Result Entry — ${selectedStudentInfo?.fullName || selectedStudent}`}
                subtitle={`${selectedStudentInfo?.className || ''} | Term ${selectedTerm} Results`}
                headerAction={
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleAddSubject}
                    disabled={isSaving}
                    className="text-xs font-bold"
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
                      fetchedSubjects={fetchedSubjects}
                    />
                  ))}

                  <div className="border-t border-gray-100 pt-6 mt-6">
                    <SignatureUpload
                      value={signature}
                      onChange={handleSignatureChange}
                      disabled={isSaving}
                    />
                  </div>

                  <div className="border-t border-gray-100 pt-6 mt-6 hidden sm:flex justify-end gap-3">
                    <Button
                      type="submit"
                      variant="primary"
                      className="px-8 py-3 text-base font-bold shadow-lg shadow-school-primary/20"
                      isLoading={isSaving}
                    >
                      Save Student Results
                    </Button>
                  </div>
                </div>
              </Card>

              {/* Sticky Mobile Action Bar */}
              <div className="sm:hidden fixed bottom-0 left-0 right-0 p-4 bg-white/95 backdrop-blur-md border-t border-gray-200 shadow-2xl z-40 flex items-center justify-between">
                <div>
                  <p className="text-[10px] uppercase font-bold text-gray-500">{selectedStudentInfo?.fullName || 'Student'}</p>
                  <p className="text-xs font-black text-gray-900">{scores.length} Subjects</p>
                </div>
                <Button
                  type="submit"
                  variant="primary"
                  className="py-2.5 px-5 text-sm font-bold"
                  isLoading={isSaving}
                >
                  Save Results
                </Button>
              </div>
            </form>
          )}

          {selectedStudent && scores.length === 0 && !isLoadingResults && (
            <div className="bg-gray-50 border border-dashed border-gray-200 rounded-2xl p-12 text-center text-gray-500">
              <svg className="w-12 h-12 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
              <p className="font-semibold text-gray-600">No rows loaded yet</p>
              <p className="text-sm text-gray-400 mt-1">Click &quot;Load Student Marks&quot; to fetch from the server database.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
