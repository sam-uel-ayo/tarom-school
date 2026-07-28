'use client';

import React, { useState, useEffect } from 'react';
import Select from '../ui/Select';

export const DEFAULT_SUBJECTS = [
  'Mathematics',
  'English Language',
  'Basic Science & Technology',
  'Social Studies',
  'Digital Technology',
  'Physical & Health Education (PHE)',
  'Cultural & Creative Arts (CCA)',
  'Business Studies'
];

interface SubjectSelectProps {
  value: string;
  onChange: (subject: string) => void;
  disabled?: boolean;
  label?: string;
  id?: string;
  fetchedSubjects?: string[];
}

export default function SubjectSelect({
  value,
  onChange,
  disabled = false,
  label = 'Select Subject',
  id = 'subject-select',
  fetchedSubjects = [],
}: SubjectSelectProps) {
  const [customSubjects, setCustomSubjects] = useState<string[]>([]);
  const [isAddingNew, setIsAddingNew] = useState<boolean>(false);
  const [newSubjectInput, setNewSubjectInput] = useState<string>('');
  const [error, setError] = useState<string>('');

  // Load stored custom subjects from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem('tarom_custom_subjects');
      if (stored) {
        setCustomSubjects(JSON.parse(stored));
      }
    } catch (e) {
      // ignore
    }
  }, []);

  // Combine and deduplicate subjects
  const allSubjectsSet = new Set<string>();
  DEFAULT_SUBJECTS.forEach((s) => allSubjectsSet.add(s));
  fetchedSubjects.forEach((s) => s && allSubjectsSet.add(s));
  customSubjects.forEach((s) => s && allSubjectsSet.add(s));
  if (value && !allSubjectsSet.has(value)) {
    allSubjectsSet.add(value);
  }

  const sortedSubjects = Array.from(allSubjectsSet).sort((a, b) => a.localeCompare(b));

  const options = [
    ...sortedSubjects.map((s) => ({ value: s, label: s })),
    { value: '__ADD_NEW__', label: '➕ Add New / Custom Subject...' },
  ];

  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    if (val === '__ADD_NEW__') {
      setIsAddingNew(true);
    } else {
      onChange(val);
    }
  };

  const handleCreateCustomSubject = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = newSubjectInput.trim();
    if (!trimmed) {
      setError('Subject name cannot be empty');
      return;
    }

    // Capitalize each word nicely
    const formatted = trimmed
      .split(' ')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');

    if (!customSubjects.includes(formatted)) {
      const updated = [...customSubjects, formatted];
      setCustomSubjects(updated);
      try {
        localStorage.setItem('tarom_custom_subjects', JSON.stringify(updated));
      } catch (err) {
        // ignore
      }
    }

    onChange(formatted);
    setNewSubjectInput('');
    setIsAddingNew(false);
    setError('');
  };

  return (
    <div className="w-full relative">
      <div className="flex justify-between items-center mb-1">
        {label && <label htmlFor={id} className="block text-sm font-semibold text-gray-700">{label}</label>}
        <button
          type="button"
          onClick={() => setIsAddingNew(true)}
          disabled={disabled}
          className="text-xs font-bold text-school-primary hover:text-green-800 transition-colors flex items-center gap-1"
        >
          <span>+ Add Subject</span>
        </button>
      </div>

      <Select
        id={id}
        value={value}
        onChange={handleSelectChange}
        options={options}
        placeholder="-- Choose a Subject --"
        disabled={disabled}
      />

      {/* Modal / Popover to Add Custom Subject */}
      {isAddingNew && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl border border-gray-100 animate-in fade-in zoom-in duration-200">
            <h3 className="text-lg font-black text-gray-900 mb-1">Add Custom Subject</h3>
            <p className="text-xs text-gray-500 mb-4">
              Enter a subject name that is not currently in the dropdown list.
            </p>

            <div
              className="space-y-4"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleCreateCustomSubject();
                }
              }}
            >
              <div>
                <input
                  type="text"
                  placeholder="e.g. Mathematics"
                  value={newSubjectInput}
                  onChange={(e) => {
                    setNewSubjectInput(e.target.value);
                    setError('');
                  }}
                  autoFocus
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-school-primary/20 focus:border-school-primary text-sm"
                />
                {error && <p className="text-xs text-red-600 font-semibold mt-1">{error}</p>}
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsAddingNew(false);
                    setError('');
                    setNewSubjectInput('');
                  }}
                  className="px-4 py-2 text-xs font-semibold text-gray-600 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => handleCreateCustomSubject()}
                  className="px-5 py-2 text-xs font-bold text-white bg-school-primary rounded-xl hover:bg-green-800 transition-colors shadow-sm"
                >
                  Add & Select Subject
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
