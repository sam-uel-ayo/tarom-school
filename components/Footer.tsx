'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Footer() {
  const pathname = usePathname();

  // Hide Footer on administrative portal routes
  if (pathname.startsWith('/staff') || pathname.startsWith('/admin')) {
    return null;
  }

  const schoolName = process.env.NEXT_PUBLIC_SCHOOL_NAME || 'Tarom Private School';
  const schoolAddress = process.env.NEXT_PUBLIC_SCHOOL_ADDRESS || 'Zone 6, Agodongbo Area, Araromi, Oyo';
  const schoolPhone = process.env.NEXT_PUBLIC_SCHOOL_PHONE || '';
  const schoolEmail = process.env.NEXT_PUBLIC_SCHOOL_EMAIL || '';

  return (
    <footer className="bg-gray-900 text-gray-400 border-t border-gray-800 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-10 mb-12">
        
        {/* Col 1: Contact Details */}
        <div className="space-y-4">
          <h4 className="text-white font-extrabold text-sm uppercase tracking-wider">{schoolName}</h4>
          <p className="text-sm leading-relaxed text-gray-400">
            {schoolAddress}
          </p>
          <div className="text-sm space-y-1.5">
            {schoolPhone && (
              <p>
                <span className="font-semibold text-gray-300">Tel:</span>{' '}
                <a href={`tel:${schoolPhone}`} className="hover:text-white transition-colors">
                  {schoolPhone}
                </a>
              </p>
            )}
            {schoolEmail && (
              <p>
                <span className="font-semibold text-gray-300">Email:</span>{' '}
                <a href={`mailto:${schoolEmail}`} className="hover:text-white transition-colors">
                  {schoolEmail}
                </a>
              </p>
            )}
          </div>
        </div>

        {/* Col 2: Quick Links */}
        <div className="space-y-4">
          <h4 className="text-white font-extrabold text-sm uppercase tracking-wider">Quick Navigation</h4>
          <ul className="space-y-2.5 text-sm">
            <li>
              <Link href="/" className="hover:text-white transition-colors">
                Home
              </Link>
            </li>
            <li>
              <Link href="/about" className="hover:text-white transition-colors">
                About Us
              </Link>
            </li>
            <li>
              <Link href="/admissions" className="hover:text-white transition-colors">
                Admissions
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-white transition-colors">
                Contact & Enquiries
              </Link>
            </li>
          </ul>
        </div>

        {/* Col 3: Portal Logins */}
        <div className="space-y-4">
          <h4 className="text-white font-extrabold text-sm uppercase tracking-wider">Administrative Access</h4>
          <ul className="space-y-2.5 text-sm">
            <li>
              <Link href="/results" className="hover:text-white transition-colors font-semibold text-school-secondary">
                Parent Results Checker
              </Link>
            </li>
            <li>
              <Link href="/staff" className="hover:text-white transition-colors">
                Staff Portal Login
              </Link>
            </li>
            <li>
              <Link href="/admin" className="hover:text-white transition-colors">
                School Manager Portal
              </Link>
            </li>
          </ul>
        </div>

      </div>

      {/* Footer Bottom copyright stripe */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-gray-800 pt-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs">
        <p>Copyright &copy; {new Date().getFullYear()} {schoolName}. All rights reserved.</p>
        <p className="text-gray-600">Portal powered by </p>
      </div>
    </footer>
  );
}
