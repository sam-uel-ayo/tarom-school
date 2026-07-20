'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Card from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';

export default function AdminLoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // If already authenticated, redirect straight to dashboard
  useEffect(() => {
    const isAuthed = sessionStorage.getItem('admin_auth');
    if (isAuthed === 'true') {
      router.push('/admin/dashboard');
    }
  }, [router]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    const correctPassword = process.env.NEXT_PUBLIC_ADMIN_PASSWORD || 'adminpass456';

    if (password === correctPassword) {
      sessionStorage.setItem('admin_auth', 'true');
      router.push('/admin/dashboard');
    } else {
      setError('Incorrect password. Please try again.');
      setIsLoading(false);
    }
  };

  const schoolName = process.env.NEXT_PUBLIC_SCHOOL_NAME || 'Tarom Private School';
  const logoUrl = '/logo.png';

  return (
    <div className="flex-grow flex items-center justify-center bg-gray-50/50 py-16 px-4">
      <div className="max-w-md w-full space-y-6">
        
        {/* Branding header */}
        <div className="flex flex-col items-center text-center space-y-2">
          <img
            src={logoUrl}
            alt="Tarom Seal Logo"
            className="h-16 w-16 object-contain"
          />
          <h2 className="text-xl font-black text-gray-900 tracking-tight">{schoolName.toUpperCase()}</h2>
          <p className="text-xs uppercase font-extrabold tracking-widest text-school-primary">School Manager Portal Access</p>
        </div>

        {/* Password Card */}
        <Card 
          title="Admin Portal Login" 
          subtitle="Please enter the school manager credential to continue"
          className="border-t-4 border-t-school-primary shadow-lg bg-white"
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="bg-red-50 text-red-700 p-3 rounded-lg text-xs font-semibold border border-red-200">
                {error}
              </div>
            )}

            <Input
              label="Manager Password"
              id="admin-password"
              type="password"
              placeholder="••••••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={isLoading}
              required
            />

            <Button
              type="submit"
              variant="primary"
              className="w-full mt-2"
              isLoading={isLoading}
            >
              Sign In to Dashboard
            </Button>
          </form>
        </Card>

      </div>
    </div>
  );
}
