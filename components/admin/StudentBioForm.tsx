'use client';

import React, { useEffect, useState } from 'react';
import Input from '../ui/Input';
import Select from '../ui/Select';
import Button from '../ui/Button';

interface Student {
  studentId: string;
  fullName: string;
  className: string;
  gender: string;
  dob: string;
  guardianName: string;
  guardianPhone: string;
  guardianEmail: string;
  homeAddress: string;
  pin: string;
  admissionNumber: string;
  dateOfAdmission: string;
  photoUrl?: string;
}

interface StudentBioFormProps {
  isOpen: boolean;
  onClose: () => void;
  student: Student | null; // Null means adding new student
  nextStudentId: string; // E.g., "TPS-006"
  onSaveSuccess: () => void;
}

export default function StudentBioForm({
  isOpen,
  onClose,
  student,
  nextStudentId,
  onSaveSuccess,
}: StudentBioFormProps) {
  const [formData, setFormData] = useState<Partial<Student>>({});
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (student) {
      setFormData(student);
    } else {
      setFormData({
        studentId: nextStudentId,
        fullName: '',
        className: '',
        gender: '',
        dob: '',
        guardianName: '',
        guardianPhone: '',
        guardianEmail: '',
        homeAddress: '',
        pin: Math.floor(1000 + Math.random() * 9000).toString(), // Generate random 4 digit PIN
        admissionNumber: '',
        dateOfAdmission: new Date().toISOString().split('T')[0],
        photoUrl: '',
      });
    }
    setError('');
  }, [student, nextStudentId, isOpen]);

  if (!isOpen) return null;

  const handleChange = (field: keyof Student, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.studentId || !formData.fullName || !formData.className || !formData.pin) {
      setError('Student ID, Full Name, Class, and Result PIN are required.');
      return;
    }

    if (!/^\d{4}$/.test(formData.pin)) {
      setError('Result PIN must be exactly 4 digits.');
      return;
    }

    try {
      setIsSaving(true);
      const response = await fetch('/api/sheets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'saveStudent',
          student: formData,
        }),
      });

      const data = await response.json();
      if (data.success) {
        onSaveSuccess();
        onClose();
      } else {
        setError(data.error || 'Failed to save student record.');
      }
    } catch (err) {
      setError('Connection error while saving student.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 max-w-2xl w-full max-h-[90vh] flex flex-col">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50 rounded-t-2xl">
          <h3 className="text-lg font-bold text-gray-900">
            {student ? 'Edit Student Details' : 'Add New Student'}
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          {error && (
            <div className="bg-red-50 text-red-700 p-3 rounded-lg text-xs font-semibold border border-red-200">
              {error}
            </div>
          )}

          {/* Section 1: Academic Bio */}
          <div className="space-y-4">
            <h4 className="text-xs uppercase font-extrabold tracking-wider text-school-primary border-b border-gray-100 pb-1">
              Academic Information
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Student ID"
                value={formData.studentId || ''}
                onChange={(e) => handleChange('studentId', e.target.value)}
                disabled={!!student || isSaving} // Cannot edit ID after creation
                required
              />
              <Input
                label="Full Name"
                value={formData.fullName || ''}
                onChange={(e) => handleChange('fullName', e.target.value)}
                disabled={isSaving}
                required
              />
              <Select
                label="Class"
                options={[
                  { value: 'JSS 1', label: 'JSS 1' },
                  { value: 'JSS 2', label: 'JSS 2' },
                  { value: 'JSS 3', label: 'JSS 3' },
                  { value: 'SSS 1', label: 'SSS 1' },
                  { value: 'SSS 2', label: 'SSS 2' },
                  { value: 'SSS 3', label: 'SSS 3' },
                ]}
                placeholder="-- Select Class --"
                value={formData.className || ''}
                onChange={(e) => handleChange('className', e.target.value)}
                disabled={isSaving}
                required
              />
              <Select
                label="Gender"
                options={[
                  { value: 'Male', label: 'Male' },
                  { value: 'Female', label: 'Female' },
                ]}
                placeholder="-- Select Gender --"
                value={formData.gender || ''}
                onChange={(e) => handleChange('gender', e.target.value)}
                disabled={isSaving}
              />
              <Input
                label="Date of Birth"
                type="date"
                value={formData.dob || ''}
                onChange={(e) => handleChange('dob', e.target.value)}
                disabled={isSaving}
              />
              <Input
                label="Admission Number"
                value={formData.admissionNumber || ''}
                onChange={(e) => handleChange('admissionNumber', e.target.value)}
                disabled={isSaving}
              />
              <Input
                label="Date of Admission"
                type="date"
                value={formData.dateOfAdmission || ''}
                onChange={(e) => handleChange('dateOfAdmission', e.target.value)}
                disabled={isSaving}
              />
              <Input
                label="Result Search PIN"
                maxLength={4}
                helperText="4-digit lookup code for parents"
                value={formData.pin || ''}
                onChange={(e) => handleChange('pin', e.target.value)}
                disabled={isSaving}
                required
              />
            </div>
          </div>

          {/* Section 2: Guardian Info */}
          <div className="space-y-4 pt-4">
            <h4 className="text-xs uppercase font-extrabold tracking-wider text-school-primary border-b border-gray-100 pb-1">
              Guardian Details & Contact
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Guardian Name"
                value={formData.guardianName || ''}
                onChange={(e) => handleChange('guardianName', e.target.value)}
                disabled={isSaving}
              />
              <Input
                label="Guardian Phone (WhatsApp format)"
                placeholder="e.g. 2348012345678"
                helperText="Must include country code, no space or '+'"
                value={formData.guardianPhone || ''}
                onChange={(e) => handleChange('guardianPhone', e.target.value)}
                disabled={isSaving}
              />
              <Input
                label="Guardian Email"
                type="email"
                value={formData.guardianEmail || ''}
                onChange={(e) => handleChange('guardianEmail', e.target.value)}
                disabled={isSaving}
              />
              <Input
                label="Student Photo Drive Link (Optional)"
                value={formData.photoUrl || ''}
                onChange={(e) => handleChange('photoUrl', e.target.value)}
                disabled={isSaving}
              />
            </div>
            <div className="w-full">
              <Input
                label="Home Address"
                value={formData.homeAddress || ''}
                onChange={(e) => handleChange('homeAddress', e.target.value)}
                disabled={isSaving}
              />
            </div>
          </div>

          {/* Modal Actions */}
          <div className="border-t border-gray-100 pt-4 flex justify-end gap-3 bg-gray-50/20 -mx-6 -mb-6 p-6 rounded-b-2xl">
            <Button type="button" variant="outline" onClick={onClose} disabled={isSaving}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isSaving}>
              {student ? 'Update Student' : 'Add Student'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
