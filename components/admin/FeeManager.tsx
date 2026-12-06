'use client';

import React, { useEffect, useState } from 'react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import TermSelector from '../staff/TermSelector';
import Select from '../ui/Select';
import { SCHOOL_CLASSES } from '../staff/ClassSelector';

interface FeeItem {
  name: string;
  amount: number | string;
  active: boolean;
}

export const EXPANDED_CLASS_OPTIONS = [
  { value: 'All Classes', label: 'All Classes (School-wide Default)' },
  ...SCHOOL_CLASSES.map((c) => ({ value: c, label: c })),
];

export default function FeeManager() {
  const [term, setTerm] = useState<number>(1);
  const [selectedClass, setSelectedClass] = useState<string>('All Classes');
  const [items, setItems] = useState<FeeItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState<boolean>(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const loadFeeItems = async (selectedTerm: number, targetClass: string) => {
    try {
      setIsLoading(true);
      setHasUnsavedChanges(false);
      const res = await fetch(`/api/sheets?action=getFeeItems&term=${selectedTerm}&className=${encodeURIComponent(targetClass)}&includeInactive=true&exactClass=true`);
      const data = await res.json();
      if (Array.isArray(data)) {
        setItems(
          data.map((item: any) => ({
            name: item.name || '',
            amount: item.amount !== undefined ? item.amount : '',
            active: item.active !== false,
          }))
        );
      } else {
        setItems([]);
      }
    } catch (err) {
      showToast('Failed to load fee items.', 'error');
      setItems([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadFeeItems(term, selectedClass);
  }, [term, selectedClass]);

  const handleAddItem = (presetName: string = '', presetAmount: string | number = '') => {
    setItems([...items, { name: presetName, amount: presetAmount, active: true }]);
    setHasUnsavedChanges(true);
  };

  const handleRemoveItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
    setHasUnsavedChanges(true);
  };

  const handleChangeItem = (index: number, field: keyof FeeItem, value: any) => {
    const updated = [...items];
    updated[index] = { ...updated[index], [field]: value };
    setItems(updated);
    setHasUnsavedChanges(true);
  };

  const calculateTotal = () => {
    return items.reduce((sum, item) => {
      if (!item.active) return sum;
      const amt = Number(item.amount) || 0;
      return sum + amt;
    }, 0);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSaving(true);
      const validItems = items
        .filter((i) => i.name.trim() !== '')
        .map((i) => ({
          name: i.name.trim(),
          amount: Number(i.amount) || 0,
          active: i.active,
        }));

      const res = await fetch('/api/sheets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'saveFeeItems',
          term,
          className: selectedClass,
          items: validItems,
        }),
      });

      const data = await res.json();
      if (data.success) {
        showToast(`Fee schedule for Term ${term} (${selectedClass}) saved successfully!`, 'success');
        loadFeeItems(term, selectedClass);
      } else {
        showToast(data.error || 'Failed to save fee items.', 'error');
      }
    } catch (err) {
      showToast('Network error while saving fee items.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const isAllClasses = selectedClass === 'All Classes';

  return (
    <div className="space-y-6">
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 rounded-xl p-4 shadow-xl text-sm font-bold transition-all duration-300 ${
            toast.type === 'success' ? 'bg-green-600 text-white' : 'bg-red-600 text-white'
          }`}
        >
          {toast.message}
        </div>
      )}

      {/* Explanatory Banner Card (No Gradient) */}
      <div className="bg-slate-50 border border-slate-200 text-slate-800 rounded-2xl p-6 shadow-xs space-y-3">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-slate-200/70 rounded-xl text-slate-700">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div>
            <h3 className="text-base font-black text-slate-900 tracking-tight">Report Card Fee Schedule Manager</h3>
            <p className="text-xs text-slate-500">
              Configure fee breakdowns that automatically render on student result sheets & PDFs for upcoming terms.
            </p>
          </div>
        </div>

        <div className="bg-white rounded-xl p-3.5 text-xs text-slate-600 space-y-1.5 border border-slate-200/80">
          <p className="font-bold text-slate-900 flex items-center gap-1.5">
            <span>📌 How Fee Visibility Works:</span>
          </p>
          <ul className="list-disc list-inside space-y-1 text-slate-600">
            <li>
              <strong>School-wide Fees ("All Classes"):</strong> Applies to <em>every student in the school</em> for the selected term unless overridden by a class fee.
            </li>
            <li>
              <strong>Class-Specific Fees (e.g., "Primary 5" or "JSS 3"):</strong> Applies <em>only to students in that specific class</em> (great for graduation, lab, or class-level levies).
            </li>
          </ul>
        </div>
      </div>

      <Card title="Fee Items Configuration" subtitle="Select term & target class to define Next Term's fee schedule">
        <form onSubmit={handleSave} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <TermSelector value={term} onChange={setTerm} disabled={isLoading || isSaving} />
            </div>
            <div>
              <Select
                label="Target Class Scope"
                options={EXPANDED_CLASS_OPTIONS}
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                disabled={isLoading || isSaving}
              />
            </div>
          </div>

          {/* Live Scope Indicator Badge */}
          <div className={`p-4 rounded-xl text-xs font-semibold border flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 ${
            isAllClasses 
              ? 'bg-blue-50 border-blue-200 text-blue-900' 
              : 'bg-purple-50 border-purple-200 text-purple-900'
          }`}>
            <div className="flex items-center gap-2">
              <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${isAllClasses ? 'bg-blue-500' : 'bg-purple-500'}`}></span>
              <span>
                Report Card Target: <strong className="underline">{isAllClasses ? 'ALL Students School-wide' : `Students in ${selectedClass} Only`}</strong> (Term {term})
              </span>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-black bg-white border shadow-xs text-gray-800">
              Total Fee: ₦{calculateTotal().toLocaleString()}
            </span>
          </div>

          <div className="border-t border-gray-100 pt-6">
            <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
              <h4 className="text-sm font-bold text-gray-900">
                Term {term} Fee Items ({selectedClass})
              </h4>
              <span className="text-xs text-gray-500">
                Check "Active" to include an item on student report sheets.
              </span>
            </div>

            {isLoading ? (
              <div className="py-8 text-center text-sm text-gray-500 font-medium flex justify-center items-center gap-2">
                <div className="w-5 h-5 border-2 border-school-primary border-t-transparent rounded-full animate-spin"></div>
                <span>Loading fee items from server...</span>
              </div>
            ) : (
              <div className="space-y-3">
                {items.length === 0 ? (
                  <div className="p-8 border border-dashed border-gray-200 rounded-2xl text-center text-sm text-gray-500 space-y-2">
                    <p className="font-bold text-gray-700">No fee items added yet for Term {term} ({selectedClass})</p>
                    <p className="text-xs text-gray-400">Click &quot;+ Add Fee Item&quot; to configure fees.</p>
                  </div>
                ) : (
                  items.map((item, index) => (
                    <div
                      key={index}
                      className={`flex flex-col sm:flex-row items-stretch sm:items-center gap-3 p-3.5 rounded-xl border transition-all ${
                        item.active
                          ? 'bg-white border-gray-200 shadow-sm'
                          : 'bg-gray-50/70 border-gray-200/60 opacity-60'
                      }`}
                    >
                      <div className="flex-1">
                        <input
                          type="text"
                          placeholder="Fee Item Name (e.g. Tuition Fee, Exam Fee, Bus Fee)"
                          value={item.name}
                          onChange={(e) => handleChangeItem(index, 'name', e.target.value)}
                          className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm font-semibold text-gray-900 focus:border-school-primary focus:ring-2 focus:ring-school-primary/20 focus:outline-none"
                          disabled={isSaving}
                        />
                      </div>

                      <div className="w-full sm:w-44">
                        <div className="relative">
                          <span className="absolute left-3.5 top-2.5 text-gray-400 text-sm font-black">₦</span>
                          <input
                            type="number"
                            min="0"
                            placeholder="0"
                            value={item.amount}
                            onChange={(e) => handleChangeItem(index, 'amount', e.target.value)}
                            className="w-full rounded-xl border border-gray-200 pl-8 pr-3.5 py-2.5 text-sm font-extrabold text-gray-900 focus:border-school-primary focus:ring-2 focus:ring-school-primary/20 focus:outline-none"
                            disabled={isSaving}
                          />
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-start gap-4 pt-1 sm:pt-0">
                        <label className="flex items-center gap-2 text-xs font-bold text-gray-700 cursor-pointer bg-gray-50 sm:bg-transparent px-3 py-1.5 rounded-lg">
                          <input
                            type="checkbox"
                            checked={item.active}
                            onChange={(e) => handleChangeItem(index, 'active', e.target.checked)}
                            className="h-4 w-4 rounded border-gray-300 text-school-primary focus:ring-school-primary"
                            disabled={isSaving}
                          />
                          Active
                        </label>

                        <button
                          type="button"
                          onClick={() => handleRemoveItem(index)}
                          disabled={isSaving}
                          className="p-2 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors border border-transparent hover:border-red-200"
                          title="Delete item"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  ))
                )}

                <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => handleAddItem()}
                    disabled={isSaving}
                    className="w-full sm:w-auto inline-flex justify-center items-center gap-1.5 px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-xl text-xs font-bold transition-all border border-gray-200"
                  >
                    + Add Fee Item
                  </button>

                  <Button type="submit" variant="primary" className="w-full sm:w-auto px-8 py-3 text-sm font-bold shadow-lg shadow-school-primary/20" isLoading={isSaving}>
                    {hasUnsavedChanges ? `Save Changes (${selectedClass})` : `Save Fee Schedule (${selectedClass})`}
                  </Button>
                </div>
                {hasUnsavedChanges && (
                  <p className="text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2.5 text-center sm:text-right">
                    You have unsaved changes. Click &quot;Save Changes&quot; to update the Google Sheet.
                  </p>
                )}
              </div>
            )}
          </div>
        </form>
      </Card>
    </div>
  );
}
