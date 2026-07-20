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
              disabled={isGenerating || isRefreshing}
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
              disabled={isComputing || isRefreshing}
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
              disabled={isComputing || isGenerating}
            >
              Sync Public Database
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
