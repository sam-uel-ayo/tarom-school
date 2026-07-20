import React from 'react';
import Select from '../ui/Select';

interface Student {
  studentId: string;
  fullName: string;
  className: string;
}

interface StudentSelectorProps {
  students: Student[];
  value: string;
  onChange: (studentId: string) => void;
  disabled?: boolean;
}

export default function StudentSelector({
  students,
  value,
  onChange,
  disabled = false,
}: StudentSelectorProps) {
  const options = students.map((s) => ({
    value: s.studentId,
    label: `${s.fullName} (${s.studentId}) — ${s.className}`,
  }));

  return (
    <Select
      id="student-select"
      label="Select Student"
      placeholder="-- Choose a Student --"
      options={options}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
    />
  );
}
