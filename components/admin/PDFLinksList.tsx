import React from 'react';
import Button from '../ui/Button';

interface Student {
  studentId: string;
  fullName: string;
}

interface Summary {
  studentId: string;
  term: number;
  pdfUrl: string;
  pdfGeneratedAt: string;
}

interface PDFLinksListProps {
  summaries: Summary[];
  students: Student[];
  isLoading: boolean;
}

// Converts a Google Drive view link into a direct download link
function getDownloadUrl(driveUrl: string): string {
  if (!driveUrl) return '';
  const fileDMatch = driveUrl.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (fileDMatch && fileDMatch[1]) {
    return `https://drive.google.com/uc?export=download&id=${fileDMatch[1]}`;
  }
  const idMatch = driveUrl.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (idMatch && idMatch[1]) {
    return `https://drive.google.com/uc?export=download&id=${idMatch[1]}`;
  }
  return driveUrl; // Fallback
}

export default function PDFLinksList({
  summaries,
  students,
  isLoading,
}: PDFLinksListProps) {
  // Filter summaries that have PDF links
  const pdfRecords = summaries
    .filter((s) => s.pdfUrl && s.pdfUrl.trim() !== '')
    .map((s) => {
      const student = students.find((std) => std.studentId === s.studentId);
      return {
        ...s,
        studentName: student ? student.fullName : s.studentId,
      };
    });

  const getTermName = (t: number) => {
    if (t === 1) return 'First Term';
    if (t === 2) return 'Second Term';
    if (t === 3) return 'Third Term';
    return `Term ${t}`;
  };

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-lg font-bold text-gray-900">Generated Report Cards</h3>
        <p className="text-xs text-gray-500 mt-0.5">Access compiled report cards. You can download and send them manually via WhatsApp.</p>
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center py-12 border border-gray-100 bg-white rounded-2xl">
          <div className="h-8 w-8 animate-spin rounded-full border-3 border-school-primary border-t-transparent"></div>
          <span className="ml-3 text-sm text-gray-500 font-semibold">Loading compiled PDF records...</span>
        </div>
      ) : pdfRecords.length === 0 ? (
        <div className="text-center py-12 border border-dashed border-gray-200 bg-gray-50/50 rounded-2xl text-gray-500">
          <svg className="w-12 h-12 mx-auto text-gray-300 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <p className="font-semibold text-gray-600">No PDFs compiled yet</p>
          <p className="text-xs text-gray-400 mt-1">Select &quot;Compile PDFs&quot; above to compile report cards for a term.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100 text-gray-600 font-semibold text-xs uppercase tracking-wider">
                  <th className="px-6 py-4">Student ID</th>
                  <th className="px-6 py-4">Student Name</th>
                  <th className="px-6 py-4">Term</th>
                  <th className="px-6 py-4">Compiled At</th>
                  <th className="px-6 py-4 text-right">Report Card</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-gray-700">
                {pdfRecords.map((record, index) => (
                  <tr key={index} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4 font-semibold text-school-primary">{record.studentId}</td>
                    <td className="px-6 py-4 font-bold text-gray-900">{record.studentName}</td>
                    <td className="px-6 py-4">
                      <span className="bg-school-primary/10 text-school-primary text-xs px-2 py-0.5 rounded-full font-semibold">
                        {getTermName(record.term)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-500 text-xs">
                      {record.pdfGeneratedAt || 'Just now'}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <a
                        href={getDownloadUrl(record.pdfUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 bg-red-50 border border-red-200 text-red-600 hover:bg-red-100 hover:text-red-700 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all active:scale-95 shadow-sm"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        Download PDF
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
