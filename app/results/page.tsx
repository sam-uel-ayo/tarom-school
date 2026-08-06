'use client';

import React, { useState } from 'react';
import ResultLookupForm from '@/components/results/ResultLookupForm';
import TermTabs from '@/components/results/TermTabs';
import SubjectTable from '@/components/results/SubjectTable';
import StudentSummary from '@/components/results/StudentSummary';
import Button from '@/components/ui/Button';
import { fetchAllResults, PublishedResult } from '@/lib/results';

export default function ResultsPage() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [studentId, setStudentId] = useState<string>('');
  
  const [studentResults, setStudentResults] = useState<PublishedResult[]>([]);
  const [activeTerm, setActiveTerm] = useState<number>(1);
  
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  const handleLookup = async (id: string, pinCode: string) => {
    setError('');
    setIsLoading(true);

    try {
      const allData = await fetchAllResults();
      
      const matched = allData.filter(
        (r) =>
          r.studentId.toLowerCase() === id.toLowerCase().trim() &&
          r.pin.trim() === pinCode.trim()
      );

      if (matched.length > 0) {
        setStudentId(matched[0].studentId);
        setStudentResults(matched);
        setIsAuthenticated(true);
        // Default to first term or highest term available
        setActiveTerm(1);
      } else {
        setError('Student ID or PIN not found. Please check and try again.');
      }
    } catch (err: any) {
      setError(err.message || 'Error connecting to database. Please try again later.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setStudentId('');
    setStudentResults([]);
    setActiveTerm(1);
    setError('');
  };

  // Filter results for the currently selected term
  const termResults = studentResults.filter((r) => Number(r.term) === activeTerm);
  const hasTermResults = termResults.length > 0;

  // Extract meta student info from the first matching row of the term (or any row if term results empty)
  const baseProfile = studentResults[0] || {};
  const termProfile = hasTermResults ? termResults[0] : baseProfile;

  return (
    <div className="bg-gray-50/50 py-16 md:py-24 min-h-screen">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {!isAuthenticated ? (
          <div className="space-y-6">
            {/* Header */}
            <div className="text-center space-y-3 max-w-md mx-auto">
              <span className="text-xs uppercase font-extrabold tracking-widest text-school-primary bg-school-primary/10 px-3.5 py-1.5 rounded-full">
                Parent Access
              </span>
              <h1 className="text-3xl font-black text-gray-900 leading-tight">Student Results Lookup</h1>
            </div>
            
            <ResultLookupForm
              onSubmit={handleLookup}
              isLoading={isLoading}
              error={error}
            />
          </div>
        ) : (
          <div className="space-y-8 animate-fadeIn">
            {/* Top Toolbar */}
            <div className="flex justify-between items-center bg-white border border-gray-100 p-4 rounded-2xl shadow-sm flex-wrap gap-4">
              <div>
                <p className="text-xs text-gray-500 font-bold uppercase tracking-wider">Accessing Results for</p>
                <h4 className="text-lg font-black text-school-primary mt-0.5">{studentId}</h4>
              </div>
              <Button type="button" variant="outline" onClick={handleLogout}>
                Search Another Student
              </Button>
            </div>

            {/* Term Tabs Switcher */}
            <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden p-6">
              <TermTabs activeTerm={activeTerm} onChange={setActiveTerm} />

              {hasTermResults ? (
                <div className="space-y-8">
                  {/* Summary card metrics */}
                  <StudentSummary
                    fullName={termProfile.fullName}
                    className={termProfile.className}
                    guardianName={termProfile.guardianName}
                    overallAverage={termProfile.overallAverage}
                    overallPosition={termProfile.overallPosition}
                    timesPresent={termProfile.timesPresent}
                    timesOpened={termProfile.timesOpened}
                    teacherComment={termProfile.teacherComment}
                    principalComment={termProfile.principalComment}
                    nextTermBegins={termProfile.nextTermBegins}
                  />

                  {/* Grades sheet table */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-bold text-gray-900">Academic Score Details</h3>
                    <SubjectTable results={termResults} />
                  </div>
                </div>
              ) : (
                <div className="text-center py-20 text-gray-500">
                  <svg className="w-16 h-16 mx-auto text-gray-300 mb-4 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                  <p className="font-extrabold text-lg text-gray-700">Results Not Available</p>
                  <p className="text-sm text-gray-400 mt-2 max-w-sm mx-auto">
                    The report card details for this term are not yet published. Please check back later or contact the administration office.
                  </p>
                </div>
              )}
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
