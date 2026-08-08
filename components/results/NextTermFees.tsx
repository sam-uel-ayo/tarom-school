'use client';

import React, { useState } from 'react';
import { FeeItem } from '@/lib/results';

interface NextTermFeesProps {
  feeItems: FeeItem[];
  targetTerm: number;
  targetTermTitle: string;
  targetClass: string;
  isPromoted: boolean;
  nextTermBegins: string;
  isLoading?: boolean;
  pdfUrl?: string;
  studentName?: string;
  studentId?: string;
}

export default function NextTermFees({
  feeItems,
  targetTerm,
  targetTermTitle,
  targetClass,
  isPromoted,
  nextTermBegins,
  isLoading = false,
  pdfUrl,
  studentName,
  studentId,
}: NextTermFeesProps) {
  const [copied, setCopied] = useState(false);

  const totalFee = feeItems.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);

  const handleCopy = () => {
    const lines = [
      `TAROM PRIVATE SCHOOL - NEXT TERM FEE SCHEDULE`,
      `Student: ${studentName || studentId || 'Student'}`,
      `Target Term: ${targetTermTitle}`,
      `Target Class: ${targetClass}${isPromoted ? ' (Promoted Class)' : ''}`,
      `Resumption Date: ${nextTermBegins || '14th September 2026'}`,
      `-----------------------------------------`,
      ...feeItems.map((item) => `${item.name}: ₦${Number(item.amount).toLocaleString()}`),
      `-----------------------------------------`,
      `TOTAL FEE: ₦${totalFee.toLocaleString()}`,
    ];
    navigator.clipboard.writeText(lines.join('\n'));
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden transition-all duration-300">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-school-primary to-[#004d00] text-white p-6 relative overflow-hidden">
        {/* Background decorative patterns */}
        <div className="absolute right-0 top-0 translate-x-1/4 -translate-y-1/4 w-64 h-64 rounded-full bg-white/5 pointer-events-none" />
        <div className="absolute right-32 bottom-0 translate-y-1/2 w-48 h-48 rounded-full bg-school-secondary/10 pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row justify-between md:items-center gap-4">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs uppercase font-extrabold tracking-wider text-school-secondary bg-black/20 px-3 py-1 rounded-full border border-school-secondary/30">
                Official Fee Schedule
              </span>
              {isPromoted && (
                <span className="text-xs font-bold bg-amber-400 text-gray-900 px-3 py-1 rounded-full flex items-center gap-1 shadow-sm">
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 10l7-7m0 0l7 7m-7-7v18" />
                  </svg>
                  Promoted to {targetClass}
                </span>
              )}
            </div>

            <h3 className="text-xl md:text-2xl font-black mt-2 leading-snug">
              Fees for Next Term ({targetTermTitle} - {targetClass})
            </h3>
            <p className="text-xs md:text-sm text-white/85 mt-1 font-medium">
              Applicable breakdown for the upcoming academic session at Tarom Private School.
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/15 self-start md:self-auto min-w-[200px]">
            <span className="text-[10px] uppercase font-bold text-white/70 tracking-wider block">
              Next Term Resumption
            </span>
            <p className="text-sm md:text-base font-extrabold text-school-secondary mt-0.5">
              {nextTermBegins || '14th September 2026'}
            </p>
          </div>
        </div>
      </div>

      {/* Main Fee Content */}
      <div className="p-6 space-y-6">
        {isLoading ? (
          <div className="py-12 text-center text-gray-400 space-y-3">
            <div className="w-8 h-8 border-3 border-school-primary border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-xs font-bold uppercase tracking-wider text-gray-500">Loading fee schedule...</p>
          </div>
        ) : feeItems.length === 0 ? (
          <div className="text-center py-10 border border-dashed border-gray-200 bg-gray-50/50 rounded-xl text-gray-500">
            <p className="font-bold text-gray-700">Fee schedule details being finalized</p>
            <p className="text-xs text-gray-400 mt-1">Please contact the school administrative bursary for inquiries.</p>
          </div>
        ) : (
          <>
            {/* Breakdown Table */}
            <div className="overflow-x-auto border border-gray-100 rounded-xl">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-gray-50 text-gray-700 font-bold text-xs uppercase tracking-wider border-b border-gray-100">
                    <th className="px-5 py-3.5">Fee Item Description</th>
                    <th className="px-5 py-3.5 text-center">Class Scope</th>
                    <th className="px-5 py-3.5 text-right">Amount (NGN)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 font-medium text-gray-800">
                  {feeItems.map((item, idx) => (
                    <tr key={idx} className="hover:bg-gray-50/60 transition-colors">
                      <td className="px-5 py-3.5 font-bold text-gray-900 flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-school-primary shrink-0" />
                        {item.name}
                      </td>
                      <td className="px-5 py-3.5 text-center text-xs text-gray-500 font-semibold">
                        {item.className || targetClass || 'All Classes'}
                      </td>
                      <td className="px-5 py-3.5 text-right font-extrabold text-gray-900">
                        ₦{Number(item.amount).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="bg-school-primary/5 border-t-2 border-school-primary/20 text-school-primary">
                    <td colSpan={2} className="px-5 py-4 font-black text-sm uppercase tracking-wide">
                      Total Next Term Payable
                    </td>
                    <td className="px-5 py-4 text-right font-black text-lg md:text-xl text-school-primary">
                      ₦{totalFee.toLocaleString()}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>

            {/* Quick Actions & Notes */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 pt-2">
              {/* Payment & Bank Advisory */}
              <div className="lg:col-span-2 bg-gray-50/80 rounded-xl p-4 border border-gray-200/70 text-xs text-gray-600 space-y-2">
                <div className="flex items-center gap-2 font-bold text-gray-900">
                  <svg className="w-4 h-4 text-school-primary shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>Payment Information & Bursary Guidelines</span>
                </div>
                <p className="leading-relaxed">
                  All fees are payable before or on resumption date. Evidence of payment (teller/transfer receipt) should be submitted to the school accounts department or forwarded to our official email: <strong className="text-gray-800">taromprivateschool@gmail.com</strong>.
                </p>
                <div className="pt-1 flex flex-wrap items-center gap-3 text-[11px] font-semibold text-gray-700">
                  <span>📞 Enquiries: <strong>+234 803 379 8232</strong></span>
                  <span>&bull;</span>
                  <span>📍 Zone 6, Agodongbo Area, Oyo</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col justify-center gap-2.5 bg-white border border-gray-100 rounded-xl p-4 shadow-xs">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="w-full py-2.5 px-4 rounded-xl text-xs font-extrabold transition-all border border-gray-200 hover:bg-gray-50 active:scale-98 flex items-center justify-center gap-2 text-gray-800"
                >
                  <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                  </svg>
                  {copied ? '✓ Fee Slip Copied!' : 'Copy Fee Summary'}
                </button>

                <button
                  type="button"
                  onClick={handlePrint}
                  className="w-full py-2.5 px-4 rounded-xl text-xs font-extrabold transition-all bg-gray-100 hover:bg-gray-200 active:scale-98 flex items-center justify-center gap-2 text-gray-900 border border-gray-200/80"
                >
                  <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                  </svg>
                  Print Fee Slip
                </button>

                {pdfUrl && (
                  <a
                    href={pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2.5 px-4 rounded-xl text-xs font-black transition-all bg-school-primary hover:bg-[#004d00] text-white shadow-md shadow-school-primary/20 flex items-center justify-center gap-2"
                  >
                    <svg className="w-4 h-4 text-school-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    Download Official PDF Report
                  </a>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
