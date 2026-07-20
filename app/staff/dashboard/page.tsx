'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import StaffGuard from '@/components/auth/StaffGuard';
import ResultsForm from '@/components/staff/ResultsForm';
import Button from '@/components/ui/Button';

export default function StaffDashboardPage() {
  const router = useRouter();

  const handleLogout = () => {
    sessionStorage.removeItem('staff_auth');
    router.push('/staff');
  };

  const schoolName = process.env.NEXT_PUBLIC_SCHOOL_NAME || 'Tarom Private School';
  const logoUrl = '/logo.png';

  return (
    <StaffGuard>
      <div className="bg-gray-50/50 min-h-screen py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          
          {/* Dashboard Header Bar */}
          <div className="flex flex-col sm:flex-row justify-between sm:items-center bg-white border border-gray-100 p-4 sm:px-6 sm:py-4 rounded-2xl shadow-sm gap-4">
            <div className="flex items-center gap-3">
              <img
                src={logoUrl}
                alt="Tarom Logo"
                className="h-10 w-10 shrink-0 object-contain"
              />
              <div>
                <h1 className="text-base sm:text-lg font-black text-gray-900 tracking-tight leading-tight">
                  {schoolName.toUpperCase()}
                </h1>
                <p className="text-[9px] sm:text-[10px] uppercase font-extrabold tracking-widest text-school-primary mt-0.5">
                  Teacher Results Entry Portal
                </p>
              </div>
            </div>
            
            <Button type="button" variant="outline" className="py-2 text-xs w-full sm:w-auto" onClick={handleLogout}>
              Logout
            </Button>
          </div>

          {/* Core Results form interface */}
          <ResultsForm />

        </div>
      </div>
    </StaffGuard>
  );
}
