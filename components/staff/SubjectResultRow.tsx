import React from 'react';
import Input from '../ui/Input';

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
}

export default function SubjectResultRow({
  index,
  score,
  onChange,
  onRemove,
  disabled = false,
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
    <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end p-4 border border-gray-100 rounded-xl hover:bg-gray-50/50 transition-colors">
      <div className="md:col-span-3">
        <Input
          label={index === 0 ? 'Subject' : undefined}
          placeholder="e.g. Mathematics"
          value={score.subject}
          onChange={(e) => onChange(index, 'subject', e.target.value)}
          disabled={disabled}
          required
        />
      </div>
      <div className="md:col-span-1.5 col-span-3">
        <Input
          label={index === 0 ? 'Test /15' : undefined}
          type="number"
          min={0}
          max={15}
          placeholder="0"
          value={score.test}
          onChange={(e) => onChange(index, 'test', e.target.value)}
          disabled={disabled}
          error={testError}
        />
      </div>
      <div className="md:col-span-1.5 col-span-3">
        <Input
          label={index === 0 ? 'Note /15' : undefined}
          type="number"
          min={0}
          max={15}
          placeholder="0"
          value={score.note}
          onChange={(e) => onChange(index, 'note', e.target.value)}
          disabled={disabled}
          error={noteError}
        />
      </div>
      <div className="md:col-span-1.5 col-span-3">
        <Input
          label={index === 0 ? 'Asgn /10' : undefined}
          type="number"
          min={0}
          max={10}
          placeholder="0"
          value={score.assignment}
          onChange={(e) => onChange(index, 'assignment', e.target.value)}
          disabled={disabled}
          error={assignmentError}
        />
      </div>
      <div className="md:col-span-1 col-span-3 flex flex-col justify-end h-full pb-2 text-center bg-gray-50 rounded-lg py-1 px-2 border border-gray-200/50">
        {index === 0 && <span className="text-[10px] uppercase font-bold text-gray-500 mb-1">CA Total</span>}
        <span className="text-sm font-bold text-gray-700">{caTotal}</span>
      </div>
      <div className="md:col-span-1.5 col-span-3">
        <Input
          label={index === 0 ? 'Exam /60' : undefined}
          type="number"
          min={0}
          max={60}
          placeholder="0"
          value={score.exam}
          onChange={(e) => onChange(index, 'exam', e.target.value)}
          disabled={disabled}
          error={examError}
        />
      </div>
      <div className="md:col-span-1 col-span-3 flex flex-col justify-end h-full pb-2 text-center bg-school-primary/10 rounded-lg py-1 px-2 border border-school-primary/20">
        {index === 0 && <span className="text-[10px] uppercase font-bold text-school-primary mb-1">Total</span>}
        <span className="text-sm font-black text-school-primary">{total}</span>
      </div>
      <div className="md:col-span-1 col-span-3 flex justify-center pb-1">
        <button
          type="button"
          onClick={() => onRemove(index)}
          disabled={disabled}
          className="text-red-500 hover:text-red-700 p-2 hover:bg-red-50 rounded-lg transition-colors border border-transparent hover:border-red-200"
          title="Remove subject"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>
    </div>
  );
}
