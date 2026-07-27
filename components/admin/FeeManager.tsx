'use client';

import React, { useEffect, useState } from 'react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import TermSelector from '../staff/TermSelector';
import Select from '../ui/Select';

interface FeeItem {
  name: string;
  amount: number | string;
  active: boolean;
}

const CLASS_OPTIONS = [
  { value: 'All Classes', label: 'All Classes (Default)' },
  { value: 'JSS 1', label: 'JSS 1' },
  { value: 'JSS 2', label: 'JSS 2' },
  { value: 'JSS 3', label: 'JSS 3' },
];

export default function FeeManager() {
  const [term, setTerm] = useState<number>(1);
  const [selectedClass, setSelectedClass] = useState<string>('All Classes');
  const [items, setItems] = useState<FeeItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const loadFeeItems = async (selectedTerm: number, targetClass: string) => {
    try {
      setIsLoading(true);
      const res = await fetch(`/api/sheets?action=getFeeItems&term=${selectedTerm}&className=${encodeURIComponent(targetClass)}`);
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

  const handleAddItem = () => {
    setItems([...items, { name: '', amount: '', active: true }]);
  };

  const handleRemoveItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const handleChangeItem = (index: number, field: keyof FeeItem, value: any) => {
    const updated = [...items];
    updated[index] = { ...updated[index], [field]: value };
    setItems(updated);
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
        showToast(`Fees for Term ${term} (${selectedClass}) saved successfully.`, 'success');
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

  return (
    <div className="space-y-6">
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 rounded-xl p-4 shadow-lg text-sm font-semibold transition-all duration-300 ${
            toast.type === 'success' ? 'bg-green-600 text-white' : 'bg-red-600 text-white'
          }`}
        >
          {toast.message}
        </div>
      )}

      <Card title="Fees Manager for Next Term" subtitle="Configure class-specific or school-wide fee items to render on student report cards">
        <form onSubmit={handleSave} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <TermSelector value={term} onChange={setTerm} disabled={isLoading || isSaving} />
            </div>
            <div>
              <Select
                label="Target Class"
                options={CLASS_OPTIONS}
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                disabled={isLoading || isSaving}
              />
            </div>
          </div>

          <div className="border-t border-gray-100 pt-6">
            <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
              <h4 className="text-sm font-bold text-gray-900">
                Term {term} Fee Schedule ({selectedClass})
              </h4>
              <span className="text-sm font-semibold text-school-primary bg-green-50 px-3 py-1 rounded-full border border-green-200">
                Preview Total: ₦{calculateTotal().toLocaleString()}
              </span>
            </div>

            {isLoading ? (
              <div className="py-8 text-center text-sm text-gray-500 font-medium">Loading fee items...</div>
            ) : (
              <div className="space-y-3">
                {items.length === 0 ? (
                  <div className="p-6 border border-dashed border-gray-200 rounded-xl text-center text-sm text-gray-400">
                    No fee items configured for Term {term} ({selectedClass}). Click &quot;Add Fee Item&quot; to configure.
                  </div>
                ) : (
                  items.map((item, index) => (
                    <div key={index} className="flex items-center gap-3 bg-gray-50/70 p-3 rounded-xl border border-gray-200">
                      <div className="flex-1">
                        <input
                          type="text"
                          placeholder="Fee Item Name (e.g. Tuition Fee, Exam Fee)"
                          value={item.name}
                          onChange={(e) => handleChangeItem(index, 'name', e.target.value)}
                          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-900 focus:border-school-primary focus:outline-none"
                          disabled={isSaving}
                        />
                      </div>
                      <div className="w-36">
                        <div className="relative">
                          <span className="absolute left-3 top-2.5 text-gray-400 text-sm font-bold">₦</span>
                          <input
                            type="number"
                            min="0"
                            placeholder="0"
                            value={item.amount}
                            onChange={(e) => handleChangeItem(index, 'amount', e.target.value)}
                            className="w-full rounded-lg border border-gray-300 pl-7 pr-3 py-2 text-sm font-semibold text-gray-900 focus:border-school-primary focus:outline-none"
                            disabled={isSaving}
                          />
                        </div>
                      </div>
                      <div className="flex items-center gap-2 px-2">
                        <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-700 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={item.active}
                            onChange={(e) => handleChangeItem(index, 'active', e.target.checked)}
                            className="h-4 w-4 rounded border-gray-300 text-school-primary focus:ring-school-primary"
                            disabled={isSaving}
                          />
                          Active
                        </label>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveItem(index)}
                        disabled={isSaving}
                        className="p-2 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors"
                        title="Delete item"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  ))
                )}

                <div className="pt-2 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={handleAddItem}
                    disabled={isSaving}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-xs font-bold transition-all"
                  >
                    + Add Fee Item
                  </button>

                  <Button type="submit" variant="primary" className="px-8" isLoading={isSaving}>
                    Save Fees
                  </Button>
                </div>
              </div>
            )}
          </div>
        </form>
      </Card>
    </div>
  );
}
