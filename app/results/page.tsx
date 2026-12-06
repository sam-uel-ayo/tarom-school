'use client';

import React, { useState, useEffect } from 'react';
import ResultLookupForm from '@/components/results/ResultLookupForm';
import TermTabs from '@/components/results/TermTabs';
import SubjectTable from '@/components/results/SubjectTable';
import StudentSummary from '@/components/results/StudentSummary';
import NextTermFees from '@/components/results/NextTermFees';
import Button from '@/components/ui/Button';
import { fetchAllResults, fetchNextTermFees, getNextClass, PublishedResult, FeeItem } from '@/lib/results';

export default function ResultsPage() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [studentId, setStudentId] = useState<string>('');
  
  const [studentResults, setStudentResults] = useState<PublishedResult[]>([]);
  const [activeTerm, setActiveTerm] = useState<number>(1);
  
  const [feeItems, setFeeItems] = useState<FeeItem[]>([]);
  const [isFeeLoading, setIsFeeLoading] = useState<boolean>(false);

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
        // Default to First Term (1) for the new session
        const hasFirstTerm = matched.some((r) => Number(r.term) === 1);
        setActiveTerm(hasFirstTerm ? 1 : Number(matched[matched.length - 1].term) || 1);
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
  const baseProfile = studentResults[0] || ({} as Partial<PublishedResult>);
  const termProfile = hasTermResults ? termResults[0] : baseProfile;

  // Target term and class calculation for next term fees (matching PDFGenerator.gs)
  const termNames: Record<number, string> = {
    1: 'Second Term',
    2: 'Third Term',
    3: 'First Term (Next Session)'
  };
  const targetTerm = activeTerm === 3 ? 1 : activeTerm + 1;
  const isPromoted = activeTerm === 3;
  const studentClassName = termProfile.className || baseProfile.className || '';
  const targetClass = isPromoted ? getNextClass(studentClassName) : studentClassName;
  const targetTermTitle = termNames[activeTerm] || `Term ${targetTerm}`;
  const nextTermBeginsDate = termProfile.nextTermBegins || baseProfile.nextTermBegins || 'To be announced';

  // Load fee items for target term and class
  useEffect(() => {
    if (!isAuthenticated) return;
    let isMounted = true;
    const loadFees = async () => {
      setIsFeeLoading(true);
      try {
        const fees = await fetchNextTermFees(targetTerm, targetClass);
        if (isMounted) {
          setFeeItems(fees);
        }
      } catch (err) {
        if (isMounted) {
          setFeeItems([]);
        }
      } finally {
        if (isMounted) {
          setIsFeeLoading(false);
        }
      }
    };
    loadFees();
    return () => {
      isMounted = false;
    };
  }, [isAuthenticated, activeTerm, targetTerm, targetClass]);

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
                <h4 className="text-lg font-black text-school-primary mt-0.5">
                  {termProfile.fullName ? `${termProfile.fullName} (${studentId})` : studentId}
                </h4>
              </div>
              <Button type="button" variant="outline" onClick={handleLogout}>
                Search Another Student
              </Button>
            </div>

            {/* Term Tabs Switcher */}
            <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden p-6">
              <TermTabs activeTerm={activeTerm} onChange={setActiveTerm} />

              {hasTermResults ? (
                <div className="space-y-10">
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
                    nextTermBegins={nextTermBeginsDate}
                  />

                  {/* Grades sheet table */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <h3 className="text-lg font-bold text-gray-900">Academic Score Details</h3>
                      {termProfile.pdfUrl && (
                        <a
                          href={termProfile.pdfUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-school-primary hover:underline bg-school-primary/5 px-3 py-1.5 rounded-lg border border-school-primary/10"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                          View Official PDF Report Card
                        </a>
                      )}
                    </div>
                    <SubjectTable results={termResults} />
                  </div>

                  {/* Next Term Fees Schedule - Only displayed for Third Term (Term 3) */}
                  {activeTerm === 3 && (
                    <div className="space-y-4 pt-2">
                      <h3 className="text-lg font-bold text-gray-900">Next Term Financial & Resumption Information</h3>
                      <NextTermFees
                        feeItems={feeItems}
                        targetTerm={targetTerm}
                        targetTermTitle={targetTermTitle}
                        targetClass={targetClass}
                        isPromoted={isPromoted}
                        nextTermBegins={nextTermBeginsDate}
                        isLoading={isFeeLoading}
                        pdfUrl={termProfile.pdfUrl}
                        studentName={termProfile.fullName}
                        studentId={studentId}
                      />
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-10">
                  <div className="text-center py-16 text-gray-500">
                    <svg className="w-16 h-16 mx-auto text-gray-300 mb-4 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                    <p className="font-extrabold text-lg text-gray-700">Results Not Available</p>
                    <p className="text-sm text-gray-400 mt-2 max-w-sm mx-auto">
                      The report card details for this term are not yet published. Please check back later or contact the administration office.
                    </p>
                  </div>

                  {/* If Third Term scores are pending, provide Next Term Fees schedule for guidance */}
                  {activeTerm === 3 && (
                    <div className="space-y-4 pt-2 border-t border-gray-100">
                      <h3 className="text-lg font-bold text-gray-900">Next Term Fees Schedule</h3>
                      <NextTermFees
                        feeItems={feeItems}
                        targetTerm={targetTerm}
                        targetTermTitle={targetTermTitle}
                        targetClass={targetClass}
                        isPromoted={isPromoted}
                        nextTermBegins={nextTermBeginsDate}
                        isLoading={isFeeLoading}
                        studentName={baseProfile.fullName}
                        studentId={studentId}
                      />
                    </div>
                  )}
                </div>
              )}
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
