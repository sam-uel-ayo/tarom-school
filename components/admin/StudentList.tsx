import React from 'react';
import Button from '../ui/Button';

interface Student {
  studentId: string;
  fullName: string;
  className: string;
  gender: string;
  dob: string;
  guardianName: string;
  guardianPhone: string;
  guardianEmail: string;
  homeAddress: string;
  pin: string;
  admissionNumber: string;
  dateOfAdmission: string;
  photoUrl?: string;
}

interface StudentListProps {
  students: Student[];
  onEdit: (student: Student) => void;
  onAddNew: () => void;
  isLoading: boolean;
}

export default function StudentList({
  students,
  onEdit,
  onAddNew,
  isLoading,
}: StudentListProps) {
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div>
          <h3 className="text-lg font-bold text-gray-900">Student Directory</h3>
          <p className="text-xs text-gray-500 mt-0.5">Manage student details, admission profiles, and portal access PINs</p>
        </div>
        <Button type="button" variant="primary" onClick={onAddNew} disabled={isLoading}>
          + Add New Student
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center py-12 border border-gray-100 bg-white rounded-2xl">
          <div className="h-8 w-8 animate-spin rounded-full border-3 border-school-primary border-t-transparent"></div>
          <span className="ml-3 text-sm text-gray-500 font-semibold">Loading student profiles...</span>
        </div>
      ) : students.length === 0 ? (
        <div className="text-center py-12 border border-dashed border-gray-200 bg-gray-50/50 rounded-2xl text-gray-500">
          <svg className="w-12 h-12 mx-auto text-gray-300 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
          <p className="font-semibold text-gray-600">No students found</p>
          <p className="text-xs text-gray-400 mt-1">Initialize the directory by adding your first student record.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100 text-gray-600 font-semibold text-xs uppercase tracking-wider">
                  <th className="px-6 py-4">ID</th>
                  <th className="px-6 py-4">Full Name</th>
                  <th className="px-6 py-4">Class</th>
                  <th className="px-6 py-4">Guardian Name</th>
                  <th className="px-6 py-4">Phone / WhatsApp</th>
                  <th className="px-6 py-4 text-center">Result PIN</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-gray-700">
                {students.map((student) => (
                  <tr key={student.studentId} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4 font-bold text-school-primary">{student.studentId}</td>
                    <td className="px-6 py-4 font-semibold text-gray-900">{student.fullName}</td>
                    <td className="px-6 py-4">{student.className}</td>
                    <td className="px-6 py-4">{student.guardianName || '-'}</td>
                    <td className="px-6 py-4">
                      {student.guardianPhone ? (
                        <a
                          href={`https://wa.me/${student.guardianPhone}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-school-primary hover:underline font-semibold"
                          title="Open WhatsApp chat"
                        >
                          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.455L0 24zm6.59-4.846c1.62.962 3.21 1.6 5.33 1.6 5.4 0 9.79-4.387 9.79-9.774 0-5.388-4.39-9.776-9.79-9.776-5.402 0-9.792 4.388-9.792 9.776 0 2.03.527 3.5 1.488 5.095L1.83 22.18l6.042-1.587-.225-.138z" />
                          </svg>
                          {student.guardianPhone}
                        </a>
                      ) : (
                        '-'
                      )}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="bg-gray-100 text-gray-800 font-mono text-xs px-2.5 py-1 rounded-md border border-gray-200/50 font-bold">
                        {student.pin}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Button
                        type="button"
                        variant="outline"
                        className="py-1 px-3 text-xs"
                        onClick={() => onEdit(student)}
                      >
                        Edit
                      </Button>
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
