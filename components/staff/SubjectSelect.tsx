'use client';

import React from 'react';
import Select from '../ui/Select';

export const DEFAULT_SUBJECTS = [
  'Mathematics',
  'Physical & Health Education (PHE)',
  'History',
  'Basic Science & Technology',
  'Trade',
  'Business Studies',
  'Social Studies',
  'Digital Technology',
  'Cultural & Creative Arts (CCA)',
  'English Language',
  'Christian Religious Studies',
  'Nigerian Language (yoruba)',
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
  // Combine and deduplicate subjects
  const allSubjectsSet = new Set<string>();
  DEFAULT_SUBJECTS.forEach((s) => allSubjectsSet.add(s));
  fetchedSubjects.forEach((s) => s && allSubjectsSet.add(s));
  if (value && !allSubjectsSet.has(value)) {
    allSubjectsSet.add(value);
  }

  const sortedSubjects = Array.from(allSubjectsSet).sort((a, b) => a.localeCompare(b));
  const options = sortedSubjects.map((s) => ({ value: s, label: s }));

  return (
    <div className="w-full relative">
      {label && (
        <label htmlFor={id} className="block text-sm font-semibold text-gray-700 mb-1">
          {label}
        </label>
      )}

      <Select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        options={options}
        placeholder="-- Choose a Subject --"
        disabled={disabled}
      />
    </div>
  );
}
