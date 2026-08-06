import React from 'react';
import Card from '../ui/Card';

interface StudentSummaryProps {
  fullName: string;
  className: string;
  guardianName: string;
  overallAverage: string | number;
  overallPosition: string;
  timesPresent: string | number;
  timesOpened: string | number;
  teacherComment: string;
  principalComment: string;
  nextTermBegins?: string;
}

export default function StudentSummary({
  fullName,
  className,
  guardianName,
  overallAverage,
  overallPosition,
  timesPresent,
  timesOpened,
  teacherComment,
  principalComment,
  nextTermBegins,
}: StudentSummaryProps) {
  return (
    <div className="space-y-6">
      {/* Student Meta Profile header card */}
      <div className="bg-school-primary text-white rounded-2xl p-6 shadow-sm border border-school-secondary/25">
        <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
          <div>
            <span className="text-xs uppercase font-extrabold tracking-wider text-school-secondary">Student Report Profile</span>
            <h2 className="text-2xl font-black mt-1 leading-tight">{fullName}</h2>
            <p className="text-sm font-semibold text-white/80 mt-1">Class: {className} &nbsp;&bull;&nbsp; Guardian: {guardianName}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <div className="bg-white/10 backdrop-blur-md rounded-xl p-3 border border-white/10 self-start md:self-auto">
              <span className="text-[10px] uppercase font-bold text-white/70">Next Term Begins</span>
              <p className="text-sm font-bold text-school-secondary">{nextTermBegins || '14th September 2026'}</p>
            </div>
            <div className="bg-white/10 backdrop-blur-md rounded-xl p-3 border border-white/10 self-start md:self-auto">
              <span className="text-[10px] uppercase font-bold text-white/70">Session Academic</span>
              <p className="text-sm font-bold text-school-secondary">2025/2026 Academic Year</p>
            </div>
          </div>
        </div>
      </div>

      {/* Numerical Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Average */}
        <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] font-extrabold uppercase text-gray-400 tracking-wider">Term Average</span>
            <h4 className="text-2xl font-black text-school-primary mt-1">{overallAverage}%</h4>
          </div>
          <div className="h-11 w-11 rounded-lg bg-school-primary/10 flex items-center justify-center text-school-primary">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 002 2h2a2 2 0 002-2z" />
            </svg>
          </div>
        </div>

        {/* Position */}
        <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] font-extrabold uppercase text-gray-400 tracking-wider">Class Rank</span>
            <h4 className="text-2xl font-black text-school-primary mt-1">{overallPosition || 'N/A'}</h4>
          </div>
          <div className="h-11 w-11 rounded-lg bg-school-primary/10 flex items-center justify-center text-school-primary">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 11c0 3.517-1.009 6.799-2.753 9.571m-3.44-2.04l.054-.09A13.916 13.916 0 008 11a4 4 0 118 0c0 1.017-.07 2.019-.203 3m-2.118 6.844A21.88 21.88 0 0015.171 17m3.839 1.132c.645-2.266.99-4.659.99-7.132A8 8 0 008 4.07M3 15.364c.64-1.319 1-2.8 1-4.364 0-1.457.39-2.823 1.07-4" />
            </svg>
          </div>
        </div>

        {/* Attendance */}
        <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] font-extrabold uppercase text-gray-400 tracking-wider">Attendance rate</span>
            <h4 className="text-2xl font-black text-school-primary mt-1">
              {timesPresent} / {timesOpened} <span className="text-xs text-gray-400 font-medium">days</span>
            </h4>
          </div>
          <div className="h-11 w-11 rounded-lg bg-school-primary/10 flex items-center justify-center text-school-primary">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
        </div>
      </div>

      {/* Comments section card */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card title="Class Teacher Remarks">
          <blockquote className="border-l-4 border-school-primary pl-4 py-1 italic text-gray-600 text-sm leading-relaxed">
            &ldquo;{teacherComment || 'Remarks from the class teacher will appear here after the term ends.'}&rdquo;
          </blockquote>
        </Card>

        <Card title="Principal Endorsement">
          <div className="space-y-4">
            <blockquote className="border-l-4 border-school-primary pl-4 py-1 italic text-gray-600 text-sm leading-relaxed">
              &ldquo;{principalComment || 'Administrative endorsement will appear here after final verification.'}&rdquo;
            </blockquote>

            <div className="pt-8 border-t border-gray-100 flex items-end justify-around gap-8 flex-wrap">
              <div className="flex flex-col items-center relative">
                <div className="-mb-5 relative z-10">
                  <img
                    src="/school-stamp.png"
                    alt="Official School Stamp"
                    className="h-28 sm:h-36 w-auto object-contain"
                  />
                </div>
                <span className="text-[10px] font-bold text-school-primary uppercase tracking-wider border-t border-dashed border-gray-400 pt-1.5 px-8 relative z-0">
                  Official School Seal
                </span>
              </div>

              <div className="flex flex-col items-center relative">
                <div className="-mb-7 relative z-10">
                  <img
                    src="/principal-signature.png"
                    alt="Principal Signature"
                    className="h-36 sm:h-48 w-auto object-contain scale-110"
                  />
                </div>
                <span className="text-[10px] font-bold text-gray-700 uppercase tracking-wider border-t-2 border-gray-800 pt-1.5 px-10 relative z-0">
                  Principal's Signature
                </span>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
