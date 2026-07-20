import React from 'react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'About Us',
  description: 'Learn about Tarom Private School mission, vision, values, and our history of academic excellence.',
};

export default function AboutPage() {
  const values = [
    {
      title: 'Integrity',
      desc: 'We promote honesty, moral principles, and transparency in all relationships and academic pursuits.',
    },
    {
      title: 'Dedication',
      desc: 'Our teachers and staff are deeply committed to ensuring that every student attains their highest academic milestones.',
    },
    {
      title: 'Discipline',
      desc: 'We cultivate self-control, respect for authority, and adherence to orderliness as vital pillars of character development.',
    },
    {
      title: 'Respect',
      desc: 'We celebrate individuality and teach our pupils to respect diversity, their peers, and elders within the community.',
    },
  ];

  return (
    <div className="bg-white py-16 md:py-24">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        
        {/* Page title */}
        <div className="text-center space-y-3">
          <span className="text-xs uppercase font-extrabold tracking-widest text-school-primary bg-school-primary/10 px-3.5 py-1.5 rounded-full">
            Our Identity
          </span>
          <h1 className="text-4xl font-black text-gray-900 leading-tight">About Tarom Private School</h1>
          <p className="text-gray-500 max-w-xl mx-auto text-sm">Founded on academic dedication, ethical discipline, and global leadership readiness.</p>
        </div>

        {/* Mission & Vision grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-gray-50 p-8 rounded-2xl border border-gray-100 shadow-inner space-y-3.5">
            <h3 className="text-xl font-bold text-school-primary flex items-center gap-2">
              <svg className="w-5 h-5 text-school-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              Our Mission
            </h3>
            <p className="text-gray-600 text-sm leading-relaxed">
              To provide a comprehensive educational environment that stimulates academic curiosity, builds moral character, and equips students with the skills required to become highly successful and responsible global citizens.
            </p>
          </div>
          <div className="bg-gray-50 p-8 rounded-2xl border border-gray-100 shadow-inner space-y-3.5">
            <h3 className="text-xl font-bold text-school-primary flex items-center gap-2">
              <svg className="w-5 h-5 text-school-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
              Our Vision
            </h3>
            <p className="text-gray-600 text-sm leading-relaxed">
              To be recognized as a leading center of academic excellence and character formation in Oyo State, raising generations of scholars who lead with knowledge, ethics, and innovation.
            </p>
          </div>
        </div>

        {/* History Block */}
        <div className="space-y-4">
          <h3 className="text-2xl font-black text-gray-900 border-b border-gray-100 pb-2">Our History</h3>
          <p className="text-gray-600 text-sm leading-relaxed">
            Tarom Private School was established in Oyo to meet the growing need for high-quality, structured, and affordable private education. Since our inception, we have dedicated ourselves to academic rigour, discipline, and fostering a strong sense of community.
          </p>
          <p className="text-gray-600 text-sm leading-relaxed">
            Over the years, the school has grown from a small cohort of primary pupils to a complete nursery, primary, and secondary institution. Our alumni have gone on to represent the school in national competitions, achieving excellent results in WAEC and NECO, and gaining entry into top-tier universities.
          </p>
        </div>

        {/* Core Values grid */}
        <div className="space-y-6">
          <h3 className="text-2xl font-black text-gray-900 border-b border-gray-100 pb-2">Our Core Values</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {values.map((v, index) => (
              <div key={index} className="border border-gray-100 p-6 rounded-xl hover:shadow-sm transition-shadow">
                <h4 className="font-bold text-gray-900 text-base">{v.title}</h4>
                <p className="text-gray-500 text-xs mt-2 leading-relaxed">{v.desc}</p>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
