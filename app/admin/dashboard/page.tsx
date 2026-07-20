'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import AdminGuard from '@/components/auth/AdminGuard';
import StudentList from '@/components/admin/StudentList';
import ResultReviewer from '@/components/admin/ResultReviewer';
import CommentsForm from '@/components/admin/CommentsForm';
import PDFControls from '@/components/admin/PDFControls';
import PDFLinksList from '@/components/admin/PDFLinksList';
import StudentBioForm from '@/components/admin/StudentBioForm';
import Button from '@/components/ui/Button';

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

interface Summary {
  studentId: string;
  term: number;
  totalScore: number;
  numberOfSubjects: number;
  averageScore: number;
  overallPosition: string;
  timesPresent: number;
  timesOpened: number;
  teacherComment: string;
  principalComment: string;
  pdfUrl: string;
  pdfGeneratedAt: string;
}

type TabType = 'students' | 'reviewer' | 'comments' | 'actions' | 'pdfs';

export default function AdminDashboardPage() {
  const router = useRouter();
  
  const [activeTab, setActiveTab] = useState<TabType>('students');
  const [students, setStudents] = useState<Student[]>([]);
  const [summaries, setSummaries] = useState<Summary[]>([]);
  
  const [isLoadingStudents, setIsLoadingStudents] = useState<boolean>(true);
  const [isLoadingSummaries, setIsLoadingSummaries] = useState<boolean>(true);
  
  const [isBioFormOpen, setIsBioFormOpen] = useState<boolean>(false);
  const [selectedStudentForEdit, setSelectedStudentForEdit] = useState<Student | null>(null);

  const fetchStudents = async () => {
    try {
      setIsLoadingStudents(true);
      const res = await fetch('/api/sheets?action=getStudents');
      const data = await res.json();
      if (Array.isArray(data)) {
        setStudents(data);
      }
    } catch (err) {
      console.error('Error loading students', err);
    } finally {
      setIsLoadingStudents(false);
    }
  };

  const fetchSummaries = async () => {
    try {
      setIsLoadingSummaries(true);
      const res = await fetch('/api/sheets?action=getSummaries');
      const data = await res.json();
      if (Array.isArray(data)) {
        setSummaries(data);
      }
    } catch (err) {
      console.error('Error loading summaries', err);
    } finally {
      setIsLoadingSummaries(false);
    }
  };

  const handleRefresh = () => {
    fetchStudents();
    fetchSummaries();
  };

  useEffect(() => {
    fetchStudents();
    fetchSummaries();
  }, []);

  const handleLogout = () => {
    sessionStorage.removeItem('admin_auth');
    router.push('/admin');
  };

  const handleEditStudent = (student: Student) => {
    setSelectedStudentForEdit(student);
    setIsBioFormOpen(true);
  };

  const handleAddNewStudent = () => {
    setSelectedStudentForEdit(null);
    setIsBioFormOpen(true);
  };

  // Compute next Student ID in TPS-XXX sequence
  const getNextStudentId = () => {
    if (students.length === 0) return 'TPS-001';
    
    const numericIds = students
      .map((s) => {
        const match = s.studentId.match(/TPS-(\d+)/i);
        return match ? parseInt(match[1], 10) : 0;
      })
      .filter((id) => id > 0);

    if (numericIds.length === 0) return 'TPS-001';
    
    const maxId = Math.max(...numericIds);
    const nextId = maxId + 1;
    return `TPS-${nextId.toString().padStart(3, '0')}`;
  };

  const schoolName = process.env.NEXT_PUBLIC_SCHOOL_NAME || 'Tarom Private School';
  const logoUrl = '/logo.png';

  const menuItems = [
    { id: 'students', label: 'Student Directory', icon: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z' },
    { id: 'reviewer', label: 'Review Results', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01' },
    { id: 'comments', label: 'Comments & Attendance', icon: 'M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z' },
    { id: 'actions', label: 'Result Actions', icon: 'M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z' },
    { id: 'pdfs', label: 'Report Cards', icon: 'M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z' },
  ];

  return (
    <AdminGuard>
      <div className="bg-gray-50/50 min-h-screen">
        
        {/* Top Header Bar */}
        <header className="bg-white border-b border-gray-100 sticky top-0 z-30 shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img
                src={logoUrl}
                alt="Tarom Logo"
                className="h-10 w-10 object-contain"
              />
              <div>
                <h1 className="text-lg font-black text-gray-900 leading-tight">
                  {schoolName.toUpperCase()}
                </h1>
                <p className="text-[10px] uppercase font-extrabold tracking-widest text-school-primary mt-0.5">
                  School Manager Admin Portal
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <button
                onClick={handleRefresh}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 hover:bg-gray-100 border border-gray-200 text-gray-700 rounded-lg text-xs font-bold transition-all active:scale-95 shadow-sm"
                title="Synchronize database values"
              >
                <svg className="w-3.5 h-3.5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 1121.21 7.89M9 11l3-3 3 3" />
                </svg>
                Sync Data
              </button>
              
              <Button type="button" variant="outline" className="py-2 text-xs" onClick={handleLogout}>
                Sign Out
              </Button>
            </div>
          </div>
        </header>

        {/* Dashboard Workspace */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Sidebar Navigation */}
            <aside className="lg:col-span-3 bg-white border border-gray-100 rounded-2xl p-4 shadow-sm space-y-1.5">
              <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider px-3 mb-2 block">Manager Menu</span>
              {menuItems.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id as TabType)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                      isActive
                        ? 'bg-school-primary text-white shadow-md shadow-school-primary/10'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                  >
                    <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={item.icon} />
                    </svg>
                    {item.label}
                  </button>
                );
              })}
            </aside>

            {/* Main Subview Workspace */}
            <main className="lg:col-span-9 space-y-6">
              
              {activeTab === 'students' && (
                <StudentList
                  students={students}
                  onEdit={handleEditStudent}
                  onAddNew={handleAddNewStudent}
                  isLoading={isLoadingStudents}
                />
              )}

              {activeTab === 'reviewer' && (
                <ResultReviewer students={students} />
              )}

              {activeTab === 'comments' && (
                <CommentsForm students={students} />
              )}

              {activeTab === 'actions' && (
                <PDFControls onRefreshTrigger={handleRefresh} />
              )}

              {activeTab === 'pdfs' && (
                <PDFLinksList
                  summaries={summaries}
                  students={students}
                  isLoading={isLoadingSummaries}
                />
              )}

            </main>
          </div>
        </div>

        {/* Student Bio Add/Edit Modal */}
        <StudentBioForm
          isOpen={isBioFormOpen}
          onClose={() => setIsBioFormOpen(false)}
          student={selectedStudentForEdit}
          nextStudentId={getNextStudentId()}
          onSaveSuccess={handleRefresh}
        />

      </div>
    </AdminGuard>
  );
}
