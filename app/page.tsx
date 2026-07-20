import React from 'react';
import Link from 'next/link';
import Hero from '@/components/Hero';

export default function Home() {
  const schoolAddress = process.env.NEXT_PUBLIC_SCHOOL_ADDRESS || 'Zone 6, Agodongbo Area, Araromi, Oyo';
  const schoolPhone = process.env.NEXT_PUBLIC_SCHOOL_PHONE || '+2348000000000';
  const schoolEmail = process.env.NEXT_PUBLIC_SCHOOL_EMAIL || 'info@tarom.school';

  const values = [
    {
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
        </svg>
      ),
      title: 'Academic Excellence',
      text: 'Our curriculum is structured to challenge minds, foster critical thinking, and prepare students for outstanding global success.',
    },
    {
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
        </svg>
      ),
      title: 'Nurturing Environment',
      text: 'We provide a safe, secure, and encouraging environment where students feel valued, loved, and inspired to reach their full potential.',
    },
    {
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
        </svg>
      ),
      title: 'Holistic Development',
      text: 'Beyond the classroom, we focus on character building, spiritual growth, creative arts, physical sports, and leadership skills.',
    },
  ];

  const sections = [
    {
      title: 'Nursery Section',
      desc: 'Early childhood foundation focusing on play-based cognitive development, motor skills, social interaction, and introductory learning.',
    },
    {
      title: 'Primary Section',
      desc: 'Primary schooling centered on numeracy, literacy, basic sciences, and artistic appreciation, building strong foundations for secondary levels.',
    },
    {
      title: 'Secondary Section',
      desc: 'Comprehensive junior and senior secondary education preparing students for state and national examinations (WAEC, NECO, UTME).',
    },
  ];

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <Hero />

      {/* About snippet Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <span className="text-xs uppercase font-extrabold tracking-widest text-school-primary bg-school-primary/10 px-3.5 py-1.5 rounded-full">
                Welcome to Tarom
              </span>
              <h2 className="text-3xl md:text-4xl font-black text-gray-900 leading-tight">
                Nurturing Minds, Building Characters, Inspiring Excellence
              </h2>
              <p className="text-gray-600 text-base leading-relaxed">
                At Tarom Private School, we believe that education is the key to unlocking a child&apos;s true potential. We combine classic discipline with modern pedagogical tools to offer a robust curriculum that challenges, encourages, and develops the intellect of our pupils.
              </p>
              <p className="text-gray-600 text-base leading-relaxed">
                Our faculty members are dedicated educators who pay close, individual attention to each child. We work hand-in-hand with parents to monitor growth, build high ethical standards, and lay down solid academic tracks.
              </p>
              <div className="pt-2">
                <Link
                  href="/about"
                  className="inline-flex items-center text-sm font-extrabold text-school-primary hover:text-opacity-80 transition-colors gap-1 group"
                >
                  Learn more about our school
                  <svg
                    className="w-4 h-4 transform group-hover:translate-x-1 transition-transform"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" />
                  </svg>
                </Link>
              </div>
            </div>
            
            <div className="lg:col-span-5 bg-school-cream/35 rounded-3xl p-8 border border-school-primary/10 shadow-sm relative overflow-hidden flex flex-col justify-center min-h-[300px]">
              <div className="space-y-4">
                <h4 className="text-xl font-bold text-school-primary">Admissions Open</h4>
                <p className="text-sm text-gray-600 leading-relaxed">
                  We are currently enrolling students for the 2025/2026 academic calendar. Start your child&apos;s journey of excellence today.
                </p>
                <div className="pt-2">
                  <Link
                    href="/admissions"
                    className="bg-school-primary text-white hover:bg-opacity-95 px-5 py-2.5 rounded-lg text-sm font-bold shadow-md inline-block"
                  >
                    Admission Guidelines
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why Tarom Section */}
      <section className="py-20 bg-gray-50/50 border-t border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
            <span className="text-xs uppercase font-extrabold tracking-widest text-school-primary">Our Core Pillars</span>
            <h2 className="text-3xl font-black text-gray-900 leading-tight">Why Choose Tarom?</h2>
            <p className="text-gray-500 text-sm">We provide an all-round development framework focused on three primary areas.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {values.map((v, i) => (
              <div key={i} className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm space-y-4 hover:shadow-md transition-shadow">
                <div className="h-12 w-12 rounded-xl bg-school-primary/10 text-school-primary flex items-center justify-center">
                  {v.icon}
                </div>
                <h3 className="text-xl font-bold text-gray-900">{v.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{v.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Sections Offered */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
            <span className="text-xs uppercase font-extrabold tracking-widest text-school-primary">Our Curriculums</span>
            <h2 className="text-3xl font-black text-gray-900 leading-tight">Academic Sections Offered</h2>
            <p className="text-gray-500 text-sm">Structured programs catering to students from infancy to advanced secondary heights.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {sections.map((s, i) => (
              <div key={i} className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm relative overflow-hidden group hover:border-school-primary/25 hover:shadow-md transition-all duration-300">
                <div className="absolute top-0 left-0 w-2.5 h-full bg-school-primary/10 group-hover:bg-school-primary transition-colors" />
                <div className="pl-2 space-y-4">
                  <h3 className="text-xl font-black text-gray-900">{s.title}</h3>
                  <p className="text-sm text-gray-500 leading-relaxed">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Horizontal Contact strip */}
      <section className="bg-school-primary text-white py-6 border-b border-school-secondary/30 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-6 text-sm">
          <div className="flex items-center gap-2">
            <svg className="w-5 h-5 text-school-secondary shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span className="font-semibold text-white/90">{schoolAddress}</span>
          </div>

          {schoolPhone && (
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 text-school-secondary shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.94.725l.548 2.2a1 1 0 01-.321.988l-1.305.98a10.582 10.582 0 004.872 4.872l.98-1.305a1 1 0 01.988-.321l2.2.548a1 1 0 01.725.94V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
              </svg>
              <a href={`tel:${schoolPhone}`} className="font-bold hover:underline">{schoolPhone}</a>
            </div>
          )}

          {schoolEmail && (
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 text-school-secondary shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              <a href={`mailto:${schoolEmail}`} className="font-semibold hover:underline text-white/90">{schoolEmail}</a>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
