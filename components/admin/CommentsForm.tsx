'use client';

import React, { useEffect, useState } from 'react';
import StudentSelector from '../staff/StudentSelector';
import TermSelector from '../staff/TermSelector';
import Card from '../ui/Card';
import Input from '../ui/Input';
import Button from '../ui/Button';

interface Student {
  studentId: string;
  fullName: string;
  className: string;
}

interface Summary {
  studentId: string;
  term: number;
  timesPresent: number;
  timesOpened: number;
  teacherComment: string;
  principalComment: string;
}

interface CommentsFormProps {
  students: Student[];
}

export default function CommentsForm({ students }: CommentsFormProps) {
  const [selectedStudent, setSelectedStudent] = useState<string>('');
  const [selectedTerm, setSelectedTerm] = useState<number>(1);

  const [timesPresent, setTimesPresent] = useState<string>('0');
  const [timesOpened, setTimesOpened] = useState<string>('0');
  const [teacherComment, setTeacherComment] = useState<string>('');
  const [principalComment, setPrincipalComment] = useState<string>('');
  const [nextTermBegins, setNextTermBegins] = useState<string>('');

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  // Fetch summaries and pre-fill form
  const handleLoadDetails = async () => {
    if (!selectedStudent) {
      showToast('Please select a student first.', 'error');
      return;
    }

    try {
      setIsLoading(true);
      const res = await fetch('/api/sheets?action=getSummaries');
      const data = await res.json();

      if (Array.isArray(data)) {
        const record = data.find(
          (s: any) => s.studentId === selectedStudent && Number(s.term) === selectedTerm
        );

        if (record) {
          setTimesPresent(String(record.timesPresent || 0));
          setTimesOpened(String(record.timesOpened || 0));
          setTeacherComment(record.teacherComment || '');
          setPrincipalComment(record.principalComment || '');
          setNextTermBegins(record.nextTermBegins || '');
          showToast('Loaded details from database.', 'success');
        } else {
          // Defaults if no summary row exists
          setTimesPresent('0');
          setTimesOpened('0');
          setTeacherComment('');
          setPrincipalComment('');
          setNextTermBegins('');
          showToast('No record found. Ready to enter new details.', 'success');
        }
      } else {
        showToast('Failed to parse summary details.', 'error');
      }
    } catch (err) {
      showToast('Connection error while fetching comments.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudent) {
      showToast('Please select a student.', 'error');
      return;
    }

    const presentNum = Number(timesPresent) || 0;
    const openedNum = Number(timesOpened) || 0;

    if (presentNum > openedNum) {
      showToast('Times present cannot exceed times school opened.', 'error');
      return;
    }

    try {
      setIsSaving(true);
      const res = await fetch('/api/sheets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'saveComments',
          studentId: selectedStudent,
          term: selectedTerm,
          timesPresent: presentNum,
          timesOpened: openedNum,
          teacherComment: teacherComment.trim(),
          principalComment: principalComment.trim(),
          nextTermBegins: nextTermBegins.trim(),
        }),
      });

      const data = await res.json();
      if (data.success) {
        showToast('Comments and attendance saved successfully.', 'success');
      } else {
        showToast(data.error || 'Failed to save comments.', 'error');
      }
    } catch (err) {
      showToast('Network error while saving.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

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
      <Card title="Comments & Attendance Editor" subtitle="Select student and term to view or edit comments">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
          <div className="md:col-span-1">
            <StudentSelector
              students={students}
              value={selectedStudent}
              onChange={setSelectedStudent}
              disabled={isLoading || isSaving}
            />
          </div>
          <div className="md:col-span-1">
            <TermSelector
              value={selectedTerm}
              onChange={setSelectedTerm}
              disabled={isLoading || isSaving}
            />
          </div>
          <div className="md:col-span-1">
            <Button
              type="button"
              variant="primary"
              className="w-full"
              onClick={handleLoadDetails}
              isLoading={isLoading}
              disabled={!selectedStudent || isSaving}
            >
              Load Comments
            </Button>
          </div>
        </div>
      </Card>

      {/* Inputs Form */}
      {selectedStudent && !isLoading && (
        <form onSubmit={handleSave}>
          <Card title="Attendance & Administrative Remarks" subtitle="Add termly evaluations and attendance counts">
            <div className="space-y-6">
              {/* Attendance metrics */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Days Present"
                  type="number"
                  min={0}
                  value={timesPresent}
                  onChange={(e) => setTimesPresent(e.target.value)}
                  disabled={isSaving}
                  required
                />
                <Input
                  label="Total School Days Opened"
                  type="number"
                  min={0}
                  value={timesOpened}
                  onChange={(e) => setTimesOpened(e.target.value)}
                  disabled={isSaving}
                  required
                />
              </div>

              {/* Next Term Begins */}
              <div>
                <Input
                  label="Next Term Begins Date"
                  type="text"
                  placeholder="e.g. 9th September, 2025"
                  value={nextTermBegins}
                  onChange={(e) => setNextTermBegins(e.target.value)}
                  disabled={isSaving}
                />
              </div>

              {/* Comments Textareas */}
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-semibold text-gray-700">Class Teacher&apos;s Remarks</label>
                <textarea
                  className="w-full rounded-lg border border-gray-300 px-3.5 py-2 text-sm text-gray-900 shadow-sm transition-colors focus:border-school-primary focus:outline-none focus:ring-1 focus:ring-school-primary min-h-[80px]"
                  placeholder="Enter evaluation by the class teacher..."
                  value={teacherComment}
                  onChange={(e) => setTeacherComment(e.target.value)}
                  disabled={isSaving}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-semibold text-gray-700">Principal&apos;s Remarks</label>
                <textarea
                  className="w-full rounded-lg border border-gray-300 px-3.5 py-2 text-sm text-gray-900 shadow-sm transition-colors focus:border-school-primary focus:outline-none focus:ring-1 focus:ring-school-primary min-h-[80px]"
                  placeholder="Enter administrative endorsement by the Principal..."
                  value={principalComment}
                  onChange={(e) => setPrincipalComment(e.target.value)}
                  disabled={isSaving}
                />
              </div>

              {/* Save Button */}
              <div className="border-t border-gray-100 pt-6 flex justify-end">
                <Button type="submit" variant="primary" className="px-8" isLoading={isSaving}>
                  Save Comments
                </Button>
              </div>
            </div>
          </Card>
        </form>
      )}
    </div>
  );
}
