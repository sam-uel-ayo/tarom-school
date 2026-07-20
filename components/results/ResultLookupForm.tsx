'use client';

import React, { useState } from 'react';
import Card from '../ui/Card';
import Input from '../ui/Input';
import Button from '../ui/Button';

interface ResultLookupFormProps {
  onSubmit: (studentId: string, pin: string) => void;
  isLoading: boolean;
  error: string;
}

export default function ResultLookupForm({
  onSubmit,
  isLoading,
  error,
}: ResultLookupFormProps) {
  const [studentId, setStudentId] = useState<string>('');
  const [pin, setPin] = useState<string>('');
  const [validationError, setValidationError] = useState<string>('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError('');

    const formattedId = studentId.trim();
    const formattedPin = pin.trim();

    if (!formattedId) {
      setValidationError('Student ID is required.');
      return;
    }
    if (!formattedPin) {
      setValidationError('PIN is required.');
      return;
    }
    if (!/^\d{4}$/.test(formattedPin)) {
      setValidationError('PIN must be exactly 4 digits.');
      return;
    }

    onSubmit(formattedId, formattedPin);
  };

  return (
    <Card 
      title="Check Academic Report Card" 
      subtitle="Enter your child's credentials to check term results online"
      className="max-w-md w-full mx-auto border-t-4 border-t-school-primary shadow-xl"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {validationError && (
          <div className="bg-red-50 text-red-700 p-3 rounded-lg text-xs font-semibold border border-red-200">
            {validationError}
          </div>
        )}
        {error && (
          <div className="bg-red-50 text-red-700 p-3 rounded-lg text-xs font-semibold border border-red-200">
            {error}
          </div>
        )}

        <Input
          label="Student ID"
          id="student-id"
          placeholder="e.g. TPS-001"
          value={studentId}
          onChange={(e) => setStudentId(e.target.value)}
          disabled={isLoading}
          required
        />

        <Input
          label="Result PIN"
          id="result-pin"
          type="password"
          maxLength={4}
          placeholder="Enter 4-digit PIN"
          helperText="Ask the school administrator for your child's 4-digit code"
          value={pin}
          onChange={(e) => setPin(e.target.value)}
          disabled={isLoading}
          required
        />

        <Button
          type="submit"
          variant="primary"
          className="w-full py-2.5 text-base shadow-md mt-2"
          isLoading={isLoading}
        >
          Check Results
        </Button>
      </form>
    </Card>
  );
}
