'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [isAuthed, setIsAuthed] = useState<boolean | null>(null);

  useEffect(() => {
    const auth = sessionStorage.getItem('admin_auth');
    if (auth === 'true') {
      setIsAuthed(true);
    } else {
      setIsAuthed(false);
      router.push('/admin');
    }
  }, [router]);

  if (isAuthed === null) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-school-primary border-t-transparent"></div>
          <p className="text-sm font-semibold text-gray-500">Authorizing admin access...</p>
        </div>
      </div>
    );
  }

  if (isAuthed === false) {
    return null; // Will redirect shortly
  }

  return <>{children}</>;
}
