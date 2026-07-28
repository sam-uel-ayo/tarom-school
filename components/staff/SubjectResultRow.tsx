'use client';

import React from 'react';
import Input from '../ui/Input';
import SubjectSelect from './SubjectSelect';

export interface SubjectScore {
  subject: string;
  test: string | number;
  note: string | number;
  assignment: string | number;
  exam: string | number;
}

interface SubjectResultRowProps {
  index: number;
  score: SubjectScore;
  onChange: (index: number, field: keyof SubjectScore, value: any) => void;
  onRemove: (index: number) => void;
  disabled?: boolean;
  fetchedSubjects?: string[];
}

export default function SubjectResultRow({
  index,
  score,
  onChange,
  onRemove,
  disabled = false,
  fetchedSubjects = [],
}: SubjectResultRowProps) {
  const testNum = Number(score.test) || 0;
  const noteNum = Number(score.note) || 0;
  const assignmentNum = Number(score.assignment) || 0;
  const examNum = Number(score.exam) || 0;

  const caTotal = Math.min(40, testNum + noteNum + assignmentNum);
  const total = Math.min(100, caTotal + examNum);

  const testError = testNum > 15 ? 'Max 15' : '';
  const noteError = noteNum > 15 ? 'Max 15' : '';
  const assignmentError = assignmentNum > 10 ? 'Max 10' : '';
  const examError = examNum > 60 ? 'Max 60' : '';

  return (
    <div className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm hover:shadow-md transition-all space-y-3">
      {/* Top Header: Subject Selection & Remove Button */}
      <div className="flex justify-between items-start gap-2">
        <div className="flex-1">
          <SubjectSelect
            value={score.subject}
            onChange={(val) => onChange(index, 'subject', val)}
            disabled={disabled}
            fetchedSubjects={fetchedSubjects}
            label={`Subject #${index + 1}`}
            id={`subject-select-${index}`}
          />
        </div>
        
        <button
          type="button"
          onClick={() => onRemove(index)}
          disabled={disabled}
          className="mt-6 text-red-500 hover:text-red-700 p-2 hover:bg-red-50 rounded-xl transition-colors border border-gray-100 hover:border-red-200 shrink-0"
          title="Remove subject"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>

      {/* Marks Grid: Optimized for both mobile phone touch and desktop */}
      <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 sm:gap-3 items-end pt-1">
        <div>
          <Input
            label="Test /15"
            type="number"
            inputMode="decimal"
            min={0}
            max={15}
            step="0.5"
            placeholder="0"
            value={score.test}
            onChange={(e) => onChange(index, 'test', e.target.value)}
            disabled={disabled}
            error={testError}
          />
        </div>

        <div>
          <Input
            label="Note /15"
            type="number"
            inputMode="decimal"
            min={0}
            max={15}
            step="0.5"
            placeholder="0"
            value={score.note}
            onChange={(e) => onChange(index, 'note', e.target.value)}
            disabled={disabled}
            error={noteError}
          />
        </div>

        <div>
          <Input
            label="Asgn /10"
            type="number"
            inputMode="decimal"
            min={0}
            max={10}
            step="0.5"
            placeholder="0"
            value={score.assignment}
            onChange={(e) => onChange(index, 'assignment', e.target.value)}
            disabled={disabled}
            error={assignmentError}
          />
        </div>

        {/* CA Total Badge */}
        <div className="flex flex-col justify-center items-center h-[52px] bg-slate-50 rounded-xl border border-slate-200/60 p-1">
          <span className="text-[9px] uppercase font-extrabold text-slate-500 tracking-wider">CA /40</span>
          <span className="text-sm font-black text-slate-800">{caTotal}</span>
        </div>

        <div>
          <Input
            label="Exam /60"
            type="number"
            inputMode="decimal"
            min={0}
            max={60}
            step="0.5"
            placeholder="0"
            value={score.exam}
            onChange={(e) => onChange(index, 'exam', e.target.value)}
            disabled={disabled}
            error={examError}
          />
        </div>

        {/* Final Total Badge */}
        <div className="flex flex-col justify-center items-center h-[52px] bg-school-primary/10 rounded-xl border border-school-primary/30 p-1">
          <span className="text-[9px] uppercase font-extrabold text-school-primary tracking-wider">Total /100</span>
          <span className="text-base font-black text-school-primary">{total}</span>
        </div>
      </div>
    </div>
  );
}
