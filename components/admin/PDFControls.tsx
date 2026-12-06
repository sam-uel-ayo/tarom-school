'use client';

import React, { useState } from 'react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import TermSelector from '../staff/TermSelector';

interface PDFControlsProps {
  onRefreshTrigger: () => void;
}

export default function PDFControls({ onRefreshTrigger }: PDFControlsProps) {
  const [term, setTerm] = useState<number>(1);
  
  const [isComputing, setIsComputing] = useState<boolean>(false);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [isArchiving, setIsArchiving] = useState<boolean>(false);
  const [archiveBackup, setArchiveBackup] = useState<{ name: string; url: string; promotedCount: number } | null>(null);

  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const showMessage = (text: string, type: 'success' | 'error') => {
    setMessage({ text, type });
    setTimeout(() => setMessage(null), 8000);
  };

  const handleCompute = async () => {
    const confirmCompute = window.confirm(
      'Are you sure you want to compute grades, subject positions, and averages for all 3 terms? This will update academic scores.'
    );
    if (!confirmCompute) return;

    try {
      setIsComputing(true);
      const res = await fetch('/api/sheets?action=compute');
      const data = await res.json();
      
      if (data.success) {
        showMessage('All results have been computed. Grades and ranks updated in spreadsheet.', 'success');
        onRefreshTrigger();
      } else {
        showMessage(data.error || 'Computation failed.', 'error');
      }
    } catch (err) {
      showMessage('Network error during result computation.', 'error');
    } finally {
      setIsComputing(false);
    }
  };

  const handleGeneratePDFs = async () => {
    const confirmGenerate = window.confirm(
      `Are you sure you want to generate branded academic PDFs for all students for Term ${term}? This may take a moment.`
    );
    if (!confirmGenerate) return;

    try {
      setIsGenerating(true);
      const res = await fetch(`/api/sheets?action=generateAllPDFs&term=${term}`);
      const data = await res.json();

      if (data.success) {
        const count = data.generated ? data.generated.length : 0;
        showMessage(`Successfully generated and stored ${count} PDFs in Google Drive.`, 'success');
        onRefreshTrigger();
      } else {
        showMessage(data.error || 'PDF generation failed.', 'error');
      }
    } catch (err) {
      showMessage('Network error during PDF generation.', 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRefreshPublished = async () => {
    try {
      setIsRefreshing(true);
      const res = await fetch('/api/sheets?action=refreshPublished');
      const data = await res.json();

      if (data.success) {
        showMessage(`Public results data updated. ${data.rowsWritten} rows written to PublishedData tab.`, 'success');
        onRefreshTrigger();
      } else {
        showMessage(data.error || 'Failed to update public data.', 'error');
      }
    } catch (err) {
      showMessage('Network error while updating public lookup data.', 'error');
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleArchiveAndRollover = async () => {
    const confirmArchive = window.confirm(
      'ARCHIVE & START NEW SESSION (2026/2027):\n\n' +
      'This will:\n' +
      '1. Save a full backup copy of the current Google Sheet to "Tarom Archives" in Google Drive.\n' +
      '2. Clear Term1_Results, Term2_Results, Term3_Results, Term_Summaries, and PublishedData.\n' +
      '3. Promote all students in the Students tab to their next class.\n\n' +
      'Are you sure you want to proceed?'
    );
    if (!confirmArchive) return;

    try {
      setIsArchiving(true);
      setArchiveBackup(null);
      const res = await fetch('/api/sheets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'archiveAndRollover',
          archivedSessionLabel: '2025-2026',
          promoteStudents: true,
        }),
      });
      const data = await res.json();

      if (data.success) {
        setArchiveBackup({
          name: data.backupName || 'Session Archive',
          url: data.backupUrl || '',
          promotedCount: Number(data.promotedCount) || 0,
        });
        showMessage(
          `Session archived! ${data.promotedCount || 0} students promoted and term sheets cleared for 2026/2027.`,
          'success'
        );
        onRefreshTrigger();
      } else {
        showMessage(data.error || 'Archive and session rollover failed.', 'error');
      }
    } catch (err) {
      showMessage('Network error during session archive and rollover.', 'error');
    } finally {
      setIsArchiving(false);
    }
  };

  return (
    <div className="space-y-6">
      {message && (
        <div className={`p-4 rounded-xl text-sm font-semibold border ${
          message.type === 'success' ? 'bg-green-50 border-green-200 text-green-700' : 'bg-red-50 border-red-200 text-red-700'
        }`}>
          {message.text}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Card 1: Compute */}
        <Card title="1. Compute Ranks" subtitle="Calculate student totals, class averages, and ranking positions across all terms">
          <div className="flex flex-col h-full justify-between gap-4">
            <p className="text-xs text-gray-500 leading-relaxed">
              Updates columns for CA totals, overall totals, letter grades, class remarks, and position ranks in the term sheets. Run this after entering or correcting scores.
            </p>
            <Button
              type="button"
              variant="secondary"
              className="w-full mt-2"
              onClick={handleCompute}
              isLoading={isComputing}
              disabled={isGenerating || isRefreshing || isArchiving}
            >
              Compute All Results
            </Button>
          </div>
        </Card>

        {/* Card 2: PDF compile */}
        <Card title="2. Compile PDFs" subtitle="Generate branded PDF report cards">
          <div className="space-y-4">
            <div className="text-xs text-gray-500 leading-relaxed">
              Compiles Student Academic Report Cards for a selected term. Renders school styling, signatures, and grade tables.
            </div>
            
            <TermSelector value={term} onChange={setTerm} disabled={isGenerating} />
            
            <Button
              type="button"
              variant="primary"
              className="w-full"
              onClick={handleGeneratePDFs}
              isLoading={isGenerating}
              disabled={isComputing || isRefreshing || isArchiving}
            >
              Generate Term {term} PDFs
            </Button>
          </div>
        </Card>

        {/* Card 3: Publish data */}
        <Card title="3. Sync Lookup" subtitle="Refresh the flat database published to the web for parent query search">
          <div className="flex flex-col h-full justify-between gap-4">
            <p className="text-xs text-gray-500 leading-relaxed">
              Consolidates bio information, results, and administrative comments into a flat view. **Parents will not see newly entered grades or comments until this is synced.**
            </p>
            <Button
              type="button"
              variant="primary"
              className="w-full mt-2"
              onClick={handleRefreshPublished}
              isLoading={isRefreshing}
              disabled={isComputing || isGenerating || isArchiving}
            >
              Sync Public Database
            </Button>
          </div>
        </Card>
      </div>

      {/* Session Archive & Rollover Section */}
      <Card
        title="4. Archive & Start New Session (2026/2027)"
        subtitle="Backup the 2025/2026 Google Sheet to Drive, clear term scores/summaries, and promote students to their next class"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5 text-xs text-gray-600 leading-relaxed max-w-2xl">
            <p>
              Run this once at the start of a new academic session. It creates a full copy of the spreadsheet inside{' '}
              <span className="font-bold text-gray-800">Tarom Archives</span> on Google Drive, clears{' '}
              <span className="font-mono text-[11px] bg-gray-100 px-1.5 py-0.5 rounded">Term1_Results</span>,{' '}
              <span className="font-mono text-[11px] bg-gray-100 px-1.5 py-0.5 rounded">Term2_Results</span>,{' '}
              <span className="font-mono text-[11px] bg-gray-100 px-1.5 py-0.5 rounded">Term3_Results</span>,{' '}
              <span className="font-mono text-[11px] bg-gray-100 px-1.5 py-0.5 rounded">Term_Summaries</span>, and{' '}
              <span className="font-mono text-[11px] bg-gray-100 px-1.5 py-0.5 rounded">PublishedData</span>, and promotes students to their next class.
            </p>
            {archiveBackup && (
              <p className="text-green-700 font-semibold pt-1">
                Backup created: {archiveBackup.name} ({archiveBackup.promotedCount} students promoted)
                {archiveBackup.url && (
                  <>
                    {' '}—{' '}
                    <a
                      href={archiveBackup.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline font-bold hover:text-green-900"
                    >
                      Open Archive in Drive
                    </a>
                  </>
                )}
              </p>
            )}
          </div>
          <Button
            type="button"
            variant="danger"
            className="shrink-0"
            onClick={handleArchiveAndRollover}
            isLoading={isArchiving}
            disabled={isComputing || isGenerating || isRefreshing}
          >
            Archive &amp; Start New Session
          </Button>
        </div>
      </Card>
    </div>
  );
}
