'use client';

import React, { useState, useEffect } from 'react';
import SubjectSelect from './SubjectSelect';
import ClassSelector from './ClassSelector';
import TermSelector from './TermSelector';
import SignatureUpload from './SignatureUpload';
import Card from '../ui/Card';
import Button from '../ui/Button';

interface Student {
  studentId: string;
  fullName: string;
  className: string;
}

interface StudentSubjectEntry {
  studentId: string;
  fullName: string;
  className: string;
  test: string | number;
  note: string | number;
  assignment: string | number;
  exam: string | number;
}

interface ClassSubjectMatrixProps {
  students: Student[];
  fetchedSubjects?: string[];
  showToast: (message: string, type: 'success' | 'error' | 'warning') => void;
}

export default function ClassSubjectMatrix({
  students,
  fetchedSubjects = [],
  showToast,
}: ClassSubjectMatrixProps) {
  const [selectedTerm, setSelectedTerm] = useState<number>(1);
  const [selectedClass, setSelectedClass] = useState<string>('Primary 1');
  const [selectedSubject, setSelectedSubject] = useState<string>('Mathematics');

  const [entries, setEntries] = useState<StudentSubjectEntry[]>([]);
  const [signature, setSignature] = useState<string>('');
  
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [hasLoaded, setHasLoaded] = useState<boolean>(false);

  // Available classes derived from students list
  const availableClasses = Array.from(new Set(students.map((s) => s.className))).filter(Boolean);

  // Filter students for the chosen class
  const classStudents = students.filter((s) => s.className.toLowerCase() === selectedClass.toLowerCase());

  // Auto-load class subject results when selections change
  useEffect(() => {
    if (!selectedClass || selectedClass === 'ALL' || !selectedSubject) {
      setEntries([]);
      setHasLoaded(false);
      return;
    }

    let isMounted = true;

    async function loadClassSubjectResults() {
      try {
        setIsLoading(true);
        setHasLoaded(false);

        const res = await fetch(`/api/sheets?action=getResults&term=${selectedTerm}`);
        const data = await res.json();

        if (!isMounted) return;

        const existingMap: Record<string, any> = {};
        if (Array.isArray(data)) {
          data.forEach((r: any) => {
            if (r.subject && r.subject.toLowerCase() === selectedSubject.toLowerCase()) {
              existingMap[r.studentId] = r;
            }
          });
        }

        const initialEntries: StudentSubjectEntry[] = classStudents.map((s) => {
          const match = existingMap[s.studentId];
          return {
            studentId: s.studentId,
            fullName: s.fullName,
            className: s.className,
            test: match ? match.test : '',
            note: match ? match.note : '',
            assignment: match ? match.assignment : '',
            exam: match ? match.exam : '',
          };
        });

        let foundSig = '';
        if (Array.isArray(data)) {
          const sigMatch = data.find((r: any) => r.subject?.toLowerCase() === selectedSubject.toLowerCase() && r.signatureBase64);
          if (sigMatch) foundSig = sigMatch.signatureBase64;
        }

        setEntries(initialEntries);
        if (foundSig) setSignature(foundSig);
        setHasLoaded(true);
      } catch (e) {
        showToast('Error loading class subject results.', 'error');
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    loadClassSubjectResults();

    return () => {
      isMounted = false;
    };
  }, [selectedTerm, selectedClass, selectedSubject, students.length]);

  const handleManualRefresh = async () => {
    if (!selectedClass || !selectedSubject) return;
    try {
      setIsLoading(true);
      const res = await fetch(`/api/sheets?action=getResults&term=${selectedTerm}`);
      const data = await res.json();
      const existingMap: Record<string, any> = {};
      if (Array.isArray(data)) {
        data.forEach((r: any) => {
          if (r.subject && r.subject.toLowerCase() === selectedSubject.toLowerCase()) {
            existingMap[r.studentId] = r;
          }
        });
      }
      setEntries(classStudents.map((s) => {
        const match = existingMap[s.studentId];
        return {
          studentId: s.studentId,
          fullName: s.fullName,
          className: s.className,
          test: match ? match.test : '',
          note: match ? match.note : '',
          assignment: match ? match.assignment : '',
          exam: match ? match.exam : '',
        };
      }));
      showToast('Refreshed student marks.', 'success');
    } catch (e) {
      showToast('Failed to refresh data.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEntryChange = (studentId: string, field: keyof StudentSubjectEntry, value: any) => {
    setEntries((prev) =>
      prev.map((e) => (e.studentId === studentId ? { ...e, [field]: value } : e))
    );
  };

  const handleSaveBatch = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedSubject) {
      showToast('Please select a subject before saving.', 'error');
      return;
    }

    if (entries.length === 0) {
      showToast('No students in this class to save.', 'warning');
      return;
    }

    // Validate score ranges
    for (let i = 0; i < entries.length; i++) {
      const entry = entries[i];
      const t = Number(entry.test) || 0;
      const n = Number(entry.note) || 0;
      const a = Number(entry.assignment) || 0;
      const ex = Number(entry.exam) || 0;

      if (t < 0 || t > 15) {
        showToast(`Test score for ${entry.fullName} must be 0-15`, 'error');
        return;
      }
      if (n < 0 || n > 15) {
        showToast(`Note score for ${entry.fullName} must be 0-15`, 'error');
        return;
      }
      if (a < 0 || a > 10) {
        showToast(`Assignment score for ${entry.fullName} must be 0-10`, 'error');
        return;
      }
      if (ex < 0 || ex > 60) {
        showToast(`Exam score for ${entry.fullName} must be 0-60`, 'error');
        return;
      }
    }

    try {
      setIsSaving(true);

      const subjectsPayload = entries.map((entry) => ({
        studentId: entry.studentId,
        subject: selectedSubject.trim(),
        test: Number(entry.test) || 0,
        note: Number(entry.note) || 0,
        assignment: Number(entry.assignment) || 0,
        exam: Number(entry.exam) || 0,
        signatureBase64: signature,
      }));

      const res = await fetch('/api/sheets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'saveResults',
          term: selectedTerm,
          subjects: subjectsPayload,
        }),
      });

      const data = await res.json();

      if (data.success) {
        showToast(`Successfully saved ${selectedSubject} scores for ${entries.length} students!`, 'success');
      } else {
        showToast(data.error || 'Failed to save results.', 'error');
      }
    } catch (err) {
      showToast('Network error while saving results.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Selector Box */}
      <Card
        title="Class & Subject Selection (Batch Subject Mode)"
        subtitle="Selection automatically loads class students and their saved scores"
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
          <div>
            <TermSelector
              value={selectedTerm}
              onChange={setSelectedTerm}
              disabled={isLoading || isSaving}
            />
          </div>

          <div>
            <ClassSelector
              value={selectedClass}
              onChange={setSelectedClass}
              availableClasses={availableClasses}
              allowAll={false}
              disabled={isLoading || isSaving}
            />
          </div>

          <div>
            <SubjectSelect
              value={selectedSubject}
              onChange={setSelectedSubject}
              fetchedSubjects={fetchedSubjects}
              disabled={isLoading || isSaving}
            />
          </div>
        </div>
      </Card>

      {/* Skeleton Loading State */}
      {isLoading && (
        <Card title="Loading Class Students..." subtitle={`Fetching ${selectedSubject} scores for ${selectedClass}`}>
          <div className="space-y-3 animate-pulse">
            <div className="h-10 bg-gray-100 rounded-xl w-full"></div>
            <div className="h-12 bg-gray-100 rounded-xl w-full"></div>
            <div className="h-12 bg-gray-100 rounded-xl w-full"></div>
            <div className="h-12 bg-gray-100 rounded-xl w-full"></div>
          </div>
        </Card>
      )}

      {/* Results List / Form */}
      {hasLoaded && (
        <form onSubmit={handleSaveBatch} className="space-y-6 pb-20 sm:pb-0">
          <Card
            title={`${selectedSubject} — ${selectedClass}`}
            subtitle={`Term ${selectedTerm} | ${entries.length} Students Listed`}
            headerAction={
              <button
                type="button"
                onClick={handleManualRefresh}
                disabled={isSaving || isLoading}
                className="p-2 text-gray-500 hover:text-school-primary hover:bg-gray-100 rounded-xl transition-colors border border-gray-200 flex items-center gap-1 text-xs font-semibold"
                title="Refresh class scores"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                <span className="hidden sm:inline">Refresh</span>
              </button>
            }
          >
            {entries.length === 0 ? (
              <div className="text-center py-10 text-gray-500 border border-dashed border-gray-200 rounded-xl">
                <p className="font-semibold text-gray-600">No students found in {selectedClass}</p>
                <p className="text-xs text-gray-400 mt-1">Check student registration or pick a different class.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Desktop Table View */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="bg-gray-50 border-b border-gray-100 text-gray-600 font-semibold text-xs uppercase tracking-wider text-center">
                        <th className="px-4 py-3 text-left w-12">#</th>
                        <th className="px-4 py-3 text-left">Student Name</th>
                        <th className="px-3 py-3 w-28">Test /15</th>
                        <th className="px-3 py-3 w-28">Note /15</th>
                        <th className="px-3 py-3 w-28">Ass /10</th>
                        <th className="px-3 py-3 w-24 bg-gray-100/50">CA /40</th>
                        <th className="px-3 py-3 w-28">Exam /60</th>
                        <th className="px-3 py-3 w-24 bg-school-primary/5 text-school-primary">Total /100</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 font-medium">
                      {entries.map((entry, idx) => {
                        const testNum = Number(entry.test) || 0;
                        const noteNum = Number(entry.note) || 0;
                        const asgnNum = Number(entry.assignment) || 0;
                        const examNum = Number(entry.exam) || 0;

                        const caTotal = Math.min(40, testNum + noteNum + asgnNum);
                        const total = Math.min(100, caTotal + examNum);

                        return (
                          <tr key={entry.studentId} className="hover:bg-gray-50/50 transition-colors">
                            <td className="px-4 py-3 text-xs text-gray-400">{idx + 1}</td>
                            <td className="px-4 py-3">
                              <p className="font-bold text-gray-900">{entry.fullName}</p>
                              <p className="text-[10px] text-gray-400 font-normal">{entry.studentId}</p>
                            </td>
                            <td className="px-2 py-2">
                              <input
                                type="number"
                                inputMode="decimal"
                                min={0}
                                max={15}
                                step="0.5"
                                placeholder="0"
                                value={entry.test}
                                onChange={(e) => handleEntryChange(entry.studentId, 'test', e.target.value)}
                                disabled={isSaving}
                                className="w-full text-center px-2 py-1.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-school-primary/20 focus:border-school-primary"
                              />
                            </td>
                            <td className="px-2 py-2">
                              <input
                                type="number"
                                inputMode="decimal"
                                min={0}
                                max={15}
                                step="0.5"
                                placeholder="0"
                                value={entry.note}
                                onChange={(e) => handleEntryChange(entry.studentId, 'note', e.target.value)}
                                disabled={isSaving}
                                className="w-full text-center px-2 py-1.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-school-primary/20 focus:border-school-primary"
                              />
                            </td>
                            <td className="px-2 py-2">
                              <input
                                type="number"
                                inputMode="decimal"
                                min={0}
                                max={10}
                                step="0.5"
                                placeholder="0"
                                value={entry.assignment}
                                onChange={(e) => handleEntryChange(entry.studentId, 'assignment', e.target.value)}
                                disabled={isSaving}
                                className="w-full text-center px-2 py-1.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-school-primary/20 focus:border-school-primary"
                              />
                            </td>
                            <td className="px-3 py-3 text-center bg-gray-50/50 text-gray-700 font-bold text-sm">
                              {caTotal}
                            </td>
                            <td className="px-2 py-2">
                              <input
                                type="number"
                                inputMode="decimal"
                                min={0}
                                max={60}
                                step="0.5"
                                placeholder="0"
                                value={entry.exam}
                                onChange={(e) => handleEntryChange(entry.studentId, 'exam', e.target.value)}
                                disabled={isSaving}
                                className="w-full text-center px-2 py-1.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-school-primary/20 focus:border-school-primary font-semibold"
                              />
                            </td>
                            <td className="px-3 py-3 text-center bg-school-primary/5 text-school-primary font-black text-sm">
                              {total}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Mobile Touch-Friendly Card View */}
                <div className="block md:hidden space-y-4">
                  {entries.map((entry, idx) => {
                    const testNum = Number(entry.test) || 0;
                    const noteNum = Number(entry.note) || 0;
                    const asgnNum = Number(entry.assignment) || 0;
                    const examNum = Number(entry.exam) || 0;

                    const caTotal = Math.min(40, testNum + noteNum + asgnNum);
                    const total = Math.min(100, caTotal + examNum);

                    return (
                      <div
                        key={entry.studentId}
                        className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm space-y-3"
                      >
                        <div className="flex justify-between items-center border-b border-gray-100 pb-2">
                          <div>
                            <span className="text-[10px] font-bold text-school-primary uppercase tracking-wider">
                              #{idx + 1} Student
                            </span>
                            <h4 className="text-sm font-bold text-gray-900 leading-snug">{entry.fullName}</h4>
                          </div>
                          <span className="px-2.5 py-1 text-xs font-black bg-school-primary/10 text-school-primary rounded-lg border border-school-primary/20">
                            Total: {total}/100
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div>
                            <label className="block text-[10px] text-gray-500 font-semibold mb-1">Test (/15)</label>
                            <input
                              type="number"
                              inputMode="decimal"
                              min={0}
                              max={15}
                              placeholder="0"
                              value={entry.test}
                              onChange={(e) => handleEntryChange(entry.studentId, 'test', e.target.value)}
                              disabled={isSaving}
                              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-center font-semibold focus:ring-2 focus:ring-school-primary/20 focus:border-school-primary"
                            />
                          </div>

                          <div>
                            <label className="block text-[10px] text-gray-500 font-semibold mb-1">Note (/15)</label>
                            <input
                              type="number"
                              inputMode="decimal"
                              min={0}
                              max={15}
                              placeholder="0"
                              value={entry.note}
                              onChange={(e) => handleEntryChange(entry.studentId, 'note', e.target.value)}
                              disabled={isSaving}
                              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-center font-semibold focus:ring-2 focus:ring-school-primary/20 focus:border-school-primary"
                            />
                          </div>

                          <div>
                            <label className="block text-[10px] text-gray-500 font-semibold mb-1">Asgn (/10)</label>
                            <input
                              type="number"
                              inputMode="decimal"
                              min={0}
                              max={10}
                              placeholder="0"
                              value={entry.assignment}
                              onChange={(e) => handleEntryChange(entry.studentId, 'assignment', e.target.value)}
                              disabled={isSaving}
                              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-center font-semibold focus:ring-2 focus:ring-school-primary/20 focus:border-school-primary"
                            />
                          </div>

                          <div>
                            <label className="block text-[10px] text-gray-500 font-semibold mb-1">Exam (/60)</label>
                            <input
                              type="number"
                              inputMode="decimal"
                              min={0}
                              max={60}
                              placeholder="0"
                              value={entry.exam}
                              onChange={(e) => handleEntryChange(entry.studentId, 'exam', e.target.value)}
                              disabled={isSaving}
                              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-center font-bold focus:ring-2 focus:ring-school-primary/20 focus:border-school-primary text-gray-900"
                            />
                          </div>
                        </div>

                        <div className="flex justify-between items-center pt-1 text-xs text-gray-500 bg-gray-50 p-2 rounded-xl border border-gray-100">
                          <span>CA Score: <strong className="text-gray-800">{caTotal}/40</strong></span>
                          <span>Exam Score: <strong className="text-gray-800">{examNum}/60</strong></span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Signature Upload */}
                <div className="border-t border-gray-100 pt-6 mt-6">
                  <SignatureUpload
                    value={signature}
                    onChange={setSignature}
                    disabled={isSaving}
                  />
                </div>

                {/* Submit button (Desktop view) */}
                <div className="hidden sm:flex justify-end pt-4">
                  <Button
                    type="submit"
                    variant="primary"
                    className="px-8 py-3 text-base font-bold shadow-lg shadow-school-primary/20"
                    isLoading={isSaving}
                  >
                    Save {selectedSubject} Marks ({entries.length} Students)
                  </Button>
                </div>
              </div>
            )}
          </Card>

          {/* Sticky Mobile Action Bar at bottom */}
          {entries.length > 0 && (
            <div className="sm:hidden fixed bottom-0 left-0 right-0 p-4 bg-white/95 backdrop-blur-md border-t border-gray-200 shadow-2xl z-40 flex items-center justify-between">
              <div>
                <p className="text-[10px] uppercase font-bold text-gray-500">{selectedSubject}</p>
                <p className="text-xs font-black text-gray-900">{entries.length} Students</p>
              </div>
              <Button
                type="submit"
                variant="primary"
                className="py-2.5 px-5 text-sm font-bold"
                isLoading={isSaving}
              >
                Save Marks
              </Button>
            </div>
          )}
        </form>
      )}
    </div>
  );
}
