'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  // Hide Navbar on administrative portal routes
  if (pathname.startsWith('/staff') || pathname.startsWith('/admin')) {
    return null;
  }

  const schoolName = process.env.NEXT_PUBLIC_SCHOOL_NAME || 'Tarom Private School';
  const logoUrl = '/logo.png';

  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/about', label: 'About Us' },
    { href: '/admissions', label: 'Admissions' },
    { href: '/contact', label: 'Contact' },
  ];

  const isActive = (path: string) => pathname === path;

  return (
    <nav className="bg-white border-b border-gray-100 sticky top-0 z-40 shadow-sm backdrop-blur-md bg-white/95">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-18">
          {/* Logo & School Name */}
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-3 active:scale-98 transition-transform">
              <img
                src={logoUrl}
                alt="Tarom Logo"
                className="h-11 w-11 object-contain"
              />
              <span className="font-black text-base md:text-lg text-school-primary tracking-wide">
                {schoolName.toUpperCase()}
              </span>
            </Link>
          </div>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-semibold transition-all relative py-1 ${
                  isActive(link.href)
                    ? 'text-school-primary font-black'
                    : 'text-gray-600 hover:text-school-primary'
                }`}
              >
                {link.label}
                {isActive(link.href) && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-school-secondary rounded-full" />
                )}
              </Link>
            ))}
            <Link
              href="/results"
              className="bg-school-primary hover:bg-opacity-95 text-white px-5 py-2.5 rounded-lg text-sm font-bold shadow-md hover:shadow-lg transition-all active:scale-95 border-b-2 border-b-school-secondary"
            >
              Check Results
            </Link>
          </div>

          {/* Mobile menu button */}
          <div className="flex items-center md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="text-gray-600 hover:text-school-primary p-2 rounded-lg hover:bg-gray-50 focus:outline-none"
              aria-label="Toggle navigation menu"
            >
              {isOpen ? (
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Panel */}
      {isOpen && (
        <div className="md:hidden border-b border-gray-100 bg-white px-4 pt-2 pb-6 space-y-2 shadow-inner">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setIsOpen(false)}
              className={`block px-3 py-2.5 rounded-lg text-base font-semibold ${
                isActive(link.href)
                  ? 'bg-school-primary/5 text-school-primary font-bold'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-school-primary'
              }`}
            >
              {link.label}
            </Link>
          ))}
          <div className="pt-4 px-3">
            <Link
              href="/results"
              onClick={() => setIsOpen(false)}
              className="block text-center bg-school-primary hover:bg-opacity-95 text-white px-4 py-3 rounded-lg text-base font-bold shadow-md active:scale-98"
            >
              Check Results
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
}
