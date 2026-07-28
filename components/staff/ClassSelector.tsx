'use client';

import React from 'react';
import Select from '../ui/Select';

export const SCHOOL_CLASSES = [
  'JSS 1',
  'JSS 2',
  'JSS 3'
];

interface ClassSelectorProps {
  value: string;
  onChange: (className: string) => void;
  disabled?: boolean;
  availableClasses?: string[];
  allowAll?: boolean;
  label?: string;
}

export default function ClassSelector({
  value,
  onChange,
  disabled = false,
  availableClasses = [],
  allowAll = true,
  label = 'Select Class',
}: ClassSelectorProps) {
  // Use available classes from students list if provided, combined with standard classes
  const classSet = new Set<string>();
  if (availableClasses.length > 0) {
    availableClasses.forEach((c) => c && classSet.add(c));
  } else {
    SCHOOL_CLASSES.forEach((c) => classSet.add(c));
  }

  const options = [
    ...(allowAll ? [{ value: 'ALL', label: 'All Classes' }] : []),
    ...Array.from(classSet).map((c) => ({ value: c, label: c })),
  ];

  return (
    <Select
      id="class-selector"
      label={label}
      placeholder="-- Choose Class --"
      options={options}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
    />
  );
}
