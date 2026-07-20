import React from 'react';

interface ResultRow {
  subject: string;
  test: string | number;
  note: string | number;
  assignment: string | number;
  caTotal: string | number;
  exam: string | number;
  total: string | number;
  grade: string;
  remark: string;
  subjectPosition: string;
}

interface SubjectTableProps {
  results: ResultRow[];
}

export default function SubjectTable({ results }: SubjectTableProps) {
  if (results.length === 0) {
    return (
      <div className="text-center py-10 border border-dashed border-gray-200 bg-gray-50/50 rounded-2xl text-gray-500">
        <p className="font-semibold text-gray-600">Results not available</p>
        <p className="text-xs text-gray-400 mt-1">Academic records for this term have not been published by the administration.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-school-primary text-white font-bold text-xs uppercase tracking-wider text-center">
              <th className="px-6 py-4 text-left">Subject</th>
              <th className="px-4 py-4">Test<br/><span className="text-[9px] font-normal text-white/80">(/15)</span></th>
              <th className="px-4 py-4">Note<br/><span className="text-[9px] font-normal text-white/80">(/15)</span></th>
              <th className="px-4 py-4">Asgn<br/><span className="text-[9px] font-normal text-white/80">(/10)</span></th>
              <th className="px-4 py-4 bg-black/10">CA<br/><span className="text-[9px] font-normal text-white/80">(/40)</span></th>
              <th className="px-4 py-4">Exam<br/><span className="text-[9px] font-normal text-white/80">(/60)</span></th>
              <th className="px-4 py-4 bg-school-secondary/20 text-gray-900">Total<br/><span className="text-[9px] font-normal text-gray-700">(/100)</span></th>
              <th className="px-4 py-4">Grade</th>
              <th className="px-6 py-4">Remark</th>
              <th className="px-4 py-4 text-right">Pos.</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-gray-700 text-center font-medium">
            {results.map((r, index) => {
              const totalNum = Number(r.total) || 0;
              const isFail = totalNum < 40;
              return (
                <tr key={index} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-6 py-4 text-left font-bold text-gray-900">{r.subject}</td>
                  <td className="px-4 py-4">{r.test}</td>
                  <td className="px-4 py-4">{r.note}</td>
                  <td className="px-4 py-4">{r.assignment}</td>
                  <td className="px-4 py-4 bg-gray-50/50 text-gray-600 font-bold">{r.caTotal}</td>
                  <td className="px-4 py-4">{r.exam}</td>
                  <td className={`px-4 py-4 font-black ${isFail ? 'text-red-600 bg-red-50/50' : 'text-school-primary bg-school-primary/5'}`}>
                    {r.total}
                  </td>
                  <td className={`px-4 py-4 font-extrabold ${isFail ? 'text-red-600' : 'text-gray-800'}`}>{r.grade}</td>
                  <td className={`px-6 py-4 text-xs font-semibold ${isFail ? 'text-red-500' : 'text-gray-500'}`}>{r.remark}</td>
                  <td className="px-4 py-4 text-right font-bold text-gray-900">{r.subjectPosition}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
