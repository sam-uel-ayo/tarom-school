'use client';

import React, { useState } from 'react';
import StudentSelector from '../staff/StudentSelector';
import TermSelector from '../staff/TermSelector';
import Card from '../ui/Card';
import Button from '../ui/Button';

interface Student {
  studentId: string;
  fullName: string;
  className: string;
}

interface ResultRow {
  studentId: string;
  subject: string;
  test: number;
  note: number;
  assignment: number;
  caTotal: number;
  exam: number;
  total: number;
  grade: string;
  remark: string;
  subjectPosition: string;
}

interface ResultReviewerProps {
  students: Student[];
}

export default function ResultReviewer({ students }: ResultReviewerProps) {
  const [selectedStudent, setSelectedStudent] = useState<string>('');
  const [selectedTerm, setSelectedTerm] = useState<number>(1);

  const [results, setResults] = useState<ResultRow[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [hasLoaded, setHasLoaded] = useState<boolean>(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const handleFetchResults = async () => {
    if (!selectedStudent) {
      showToast('Please select a student first.', 'error');
      return;
    }

    try {
      setIsLoading(true);
      setHasLoaded(false);
      const res = await fetch(`/api/sheets?action=getResults&term=${selectedTerm}`);
      const data = await res.json();

      if (Array.isArray(data)) {
        // Filter rows for the selected student
        const filtered = data.filter((r: any) => r.studentId === selectedStudent);
        setResults(filtered);
        setHasLoaded(true);
        showToast('Student grades loaded successfully.', 'success');
      } else {
        showToast('Failed to load grades from spreadsheet.', 'error');
      }
    } catch (err) {
      showToast('Connection error while fetching grades.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const selectedStudentInfo = students.find((s) => s.studentId === selectedStudent);

  return (
    <div className="space-y-6">
      {toast && (
        <div className={`fixed bottom-5 right-5 z-50 rounded-xl p-4 shadow-lg text-sm font-semibold transition-all duration-300 ${
          toast.type === 'success' ? 'bg-green-600 text-white' : 'bg-red-600 text-white'
        }`}>
          {toast.message}
        </div>
      )}

      {/* Select Panel */}
      <Card title="Grades & Scores Reviewer" subtitle="Inspect entered subject marks before running the computation engine">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
          <div className="md:col-span-1">
            <StudentSelector
              students={students}
              value={selectedStudent}
              onChange={setSelectedStudent}
              disabled={isLoading}
            />
          </div>
          <div className="md:col-span-1">
            <TermSelector
              value={selectedTerm}
              onChange={setSelectedTerm}
              disabled={isLoading}
            />
          </div>
          <div className="md:col-span-1">
            <Button
              type="button"
              variant="primary"
              className="w-full"
              onClick={handleFetchResults}
              isLoading={isLoading}
              disabled={!selectedStudent}
            >
              Review Scores
            </Button>
          </div>
        </div>
      </Card>

      {/* Table Results */}
      {hasLoaded && (
        <Card
          title={`Scores Sheet — ${selectedStudentInfo?.fullName || selectedStudent}`}
          subtitle={`${selectedStudentInfo?.className || ''} | Term ${selectedTerm} Draft Results`}
        >
          {results.length === 0 ? (
            <div className="text-center py-10 text-gray-500 border border-dashed border-gray-100 rounded-xl">
              <p className="font-semibold text-gray-600">No grades entered yet</p>
              <p className="text-xs text-gray-400 mt-1">Teachers have not saved any scores for this student for this term.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100 text-gray-600 font-semibold text-xs uppercase tracking-wider text-center">
                    <th className="px-6 py-4 text-left">Subject</th>
                    <th className="px-4 py-4">Test (/15)</th>
                    <th className="px-4 py-4">Note (/15)</th>
                    <th className="px-4 py-4">Asgn (/10)</th>
                    <th className="px-4 py-4 bg-gray-100/50">CA (/40)</th>
                    <th className="px-4 py-4">Exam (/60)</th>
                    <th className="px-4 py-4 bg-school-primary/5 text-school-primary">Total (/100)</th>
                    <th className="px-4 py-4">Grade</th>
                    <th className="px-4 py-4">Position</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-gray-700 text-center font-medium">
                  {results.map((r, index) => (
                    <tr key={index} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-6 py-4 text-left font-bold text-gray-900">{r.subject}</td>
                      <td className="px-4 py-4">{r.test}</td>
                      <td className="px-4 py-4">{r.note}</td>
                      <td className="px-4 py-4">{r.assignment}</td>
                      <td className="px-4 py-4 bg-gray-50/50 text-gray-500">{r.caTotal}</td>
                      <td className="px-4 py-4">{r.exam}</td>
                      <td className="px-4 py-4 bg-school-primary/5 text-school-primary font-black">
                        {r.total}
                      </td>
                      <td className="px-4 py-4 font-bold text-gray-800">
                        {r.grade || (
                          <span className="text-[10px] text-gray-400 font-normal italic">
                            Uncomputed
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-4 text-gray-800 font-bold">
                        {r.subjectPosition || (
                          <span className="text-[10px] text-gray-400 font-normal italic">
                            Uncomputed
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="mt-4 p-3 bg-amber-50 border border-amber-200 text-amber-800 rounded-xl text-xs flex gap-2 items-center">
                <svg className="w-4 h-4 text-amber-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>
                  Letter grades and subject rankings will show as **Uncomputed** until you run the **Compute Ranks** engine in the Result Actions tab.
                </span>
              </div>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
