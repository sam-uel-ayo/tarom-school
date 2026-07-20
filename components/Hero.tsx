import React from 'react';
import Link from 'next/link';

export default function Hero() {
  const schoolName = process.env.NEXT_PUBLIC_SCHOOL_NAME || 'Tarom Private School';
  const logoUrl = '/logo.png';

  return (
    <div className="relative overflow-hidden bg-[#093509] text-white border-b-2 border-school-secondary/70 py-24 md:py-32 shadow-sm">
      {/* Decorative background grid pattern */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff03_1px,transparent_1px),linear-gradient(to_bottom,#ffffff03_1px,transparent_1px)] bg-[size:32px_32px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center text-center space-y-8">
        
        {/* Animated Logo wrapper */}
        <div className="relative group bg-white/10 p-4 rounded-3xl backdrop-blur-md border border-white/20 shadow-xl transition-all duration-500 hover:scale-105 hover:bg-white/15">
          <img
            src={logoUrl}
            alt="Tarom School Seal Logo"
            className="h-24 w-24 md:h-28 md:w-28 object-contain"
          />
        </div>

        {/* School Name & Branding */}
        <div className="space-y-4 max-w-3xl">
          <h1 className="text-4xl md:text-6xl font-black tracking-tight leading-tight drop-shadow-md">
            {schoolName.toUpperCase()}
          </h1>
          <p className="text-school-secondary font-black text-sm uppercase tracking-widest leading-wide drop-shadow-sm">
            Knowledge &bull; Integrity &bull; Excellence
          </p>
          <p className="text-white/80 text-base md:text-xl font-medium max-w-2xl mx-auto leading-relaxed">
            Welcome to the official portal of Tarom Private School. We nurture future leaders through academic dedication, strong ethical values, and holistic training.
          </p>
        </div>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 pt-4 w-full sm:w-auto">
          <Link
            href="/results"
            className="bg-school-secondary text-gray-900 hover:bg-opacity-95 px-8 py-3.5 rounded-xl text-base font-extrabold shadow-md hover:shadow-lg transition-all active:scale-98 text-center"
          >
            Check Term Results
          </Link>
          <Link
            href="/admissions"
            className="bg-white/10 hover:bg-white/20 border border-white/30 backdrop-blur-md px-8 py-3.5 rounded-xl text-base font-extrabold transition-all active:scale-98 text-center"
          >
            Admissions Enquiry
          </Link>
        </div>

      </div>
    </div>
  );
}
