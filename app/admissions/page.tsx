import React from 'react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Admissions',
  description: 'Learn how to apply, enrollment entry requirements, and fee enquiries at Tarom Private School.',
};

export default function AdmissionsPage() {
  const steps = [
    {
      step: '1',
      title: 'Contact the School Office',
      desc: 'Visit our school site in Agodongbo, Oyo, or give us a call to enquire about vacancy spaces in your desired class levels.',
    },
    {
      step: '2',
      title: 'Purchase & Complete Application Forms',
      desc: 'Collect registration forms from the administrative desk, complete all profile sections, and attach the required bio documents.',
    },
    {
      step: '3',
      title: 'Schedule Student Assessment',
      desc: 'Prospective students will sit for a standard entry assessment test in English, Mathematics, and General Studies to determine placement levels.',
    },
    {
      step: '4',
      title: 'Admission Offer & Fee Payment',
      desc: 'Successful candidates will receive an admission letter. Secure the classroom slot by paying tuition fees and purchasing textbooks and uniforms.',
    },
  ];

  const requirements = [
    'Fully completed registration application form',
    'Clear photocopy of child’s Birth Certificate or Sworn Declaration of Age',
    'Four (4) recent passport-sized photographs of the child',
    'Official academic report sheets or transcript cards from the previous school (if transferring)',
    'Medical clearance report (immunization card, blood group, genotype test)',
    'Photocopy of parent/guardian valid identification card (driver license, voters card, etc.)',
  ];

  const schoolPhone = process.env.NEXT_PUBLIC_SCHOOL_PHONE || '+2348000000000';
  const schoolEmail = process.env.NEXT_PUBLIC_SCHOOL_EMAIL || 'info@tarom.school';

  return (
    <div className="bg-white py-16 md:py-24">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        
        {/* Page title */}
        <div className="text-center space-y-3">
          <span className="text-xs uppercase font-extrabold tracking-widest text-school-primary bg-school-primary/10 px-3.5 py-1.5 rounded-full">
            Join Tarom
          </span>
          <h1 className="text-4xl font-black text-gray-900 leading-tight">Admissions Guidelines</h1>
          <p className="text-gray-500 max-w-xl mx-auto text-sm">Follow our simple enrollment process to secure an academic placement for your child.</p>
        </div>

        {/* Note banner */}
        <div className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded-r-xl">
          <div className="flex gap-3">
            <svg className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <div>
              <p className="text-sm font-bold text-amber-800">Online Applications Coming Soon</p>
              <p className="text-xs text-amber-700 mt-1">We are working on launching an online application form. Currently, registration forms are processed offline at the school administrative office.</p>
            </div>
          </div>
        </div>

        {/* Numbered Steps */}
        <div className="space-y-6">
          <h3 className="text-2xl font-black text-gray-900 border-b border-gray-100 pb-2">How to Apply</h3>
          <div className="grid grid-cols-1 gap-6">
            {steps.map((s, index) => (
              <div key={index} className="flex gap-4 items-start p-5 rounded-2xl border border-gray-100 bg-gray-50/30 hover:bg-white hover:shadow-sm transition-all duration-300">
                <div className="h-10 w-10 shrink-0 rounded-full bg-school-primary text-white font-extrabold text-sm flex items-center justify-center border-2 border-school-secondary shadow-sm">
                  {s.step}
                </div>
                <div className="space-y-1">
                  <h4 className="font-bold text-gray-900 text-base">{s.title}</h4>
                  <p className="text-gray-500 text-xs leading-relaxed">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Requirements */}
        <div className="space-y-6">
          <h3 className="text-2xl font-black text-gray-900 border-b border-gray-100 pb-2">Requirements for Registration</h3>
          <ul className="space-y-3">
            {requirements.map((req, index) => (
              <li key={index} className="flex gap-3 text-sm text-gray-600 leading-relaxed items-start">
                <svg className="w-5 h-5 text-school-primary shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {req}
              </li>
            ))}
          </ul>
        </div>

        {/* Admissions contact strip */}
        <div className="bg-school-primary/5 rounded-2xl p-8 border border-school-primary/10 text-center space-y-4">
          <h4 className="text-lg font-bold text-gray-900">Have Questions? Reach Out to Us</h4>
          <p className="text-xs text-gray-500 max-w-md mx-auto">Our admission officers are ready to guide you. Reach out through our telephone lines or send a direct mail enquiry.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-2">
            {schoolPhone && (
              <a
                href={`tel:${schoolPhone}`}
                className="bg-school-primary text-white font-bold px-6 py-2.5 rounded-lg text-sm shadow-sm active:scale-95 transition-transform"
              >
                Call: {schoolPhone}
              </a>
            )}
            {schoolEmail && (
              <a
                href={`mailto:${schoolEmail}`}
                className="border border-gray-300 text-gray-700 bg-white font-bold px-6 py-2.5 rounded-lg text-sm shadow-sm active:scale-95 transition-transform"
              >
                Email: {schoolEmail}
              </a>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
