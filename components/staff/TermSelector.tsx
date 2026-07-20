import React from 'react';
import Select from '../ui/Select';

interface TermSelectorProps {
  value: number;
  onChange: (term: number) => void;
  disabled?: boolean;
}

export default function TermSelector({
  value,
  onChange,
  disabled = false,
}: TermSelectorProps) {
  const options = [
    { value: 1, label: 'First Term' },
    { value: 2, label: 'Second Term' },
    { value: 3, label: 'Third Term' },
  ];

  return (
    <Select
      id="term-select"
      label="Select Term"
      options={options}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      disabled={disabled}
    />
  );
}
