import React from 'react';
import type { Metadata } from 'next';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';

export const metadata: Metadata = {
  title: 'Contact Us',
  description: 'Get in touch with Tarom Private School. Locate our campus in Agodongbo, Oyo, and send us enquiries.',
};

export default function ContactPage() {
  const schoolAddress = process.env.NEXT_PUBLIC_SCHOOL_ADDRESS || 'Zone 6, Agodongbo Area, Araromi, Oyo';
  const schoolPhone = process.env.NEXT_PUBLIC_SCHOOL_PHONE || '+2348000000000';
  const schoolEmail = process.env.NEXT_PUBLIC_SCHOOL_EMAIL || 'info@tarom.school';
  const formspreeId = process.env.NEXT_PUBLIC_FORMSPREE_ID || 'placeholder';

  // Embeddable Google Maps source targeting Zone 6, Agodongbo, Araromi, Oyo
  const mapSrc = "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3949.6976694851214!2d3.9213567759881855!3d7.1953245154378125!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x103a45373a0c5c37%3A0xe541e247ee064292!2sAgodongbo%20Oyo!5e0!3m2!1sen!2sng!4v1700000000000!5m2!1sen!2sng";

  return (
    <div className="bg-white py-16 md:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        
        {/* Page title */}
        <div className="text-center space-y-3">
          <span className="text-xs uppercase font-extrabold tracking-widest text-school-primary bg-school-primary/10 px-3.5 py-1.5 rounded-full">
            Get In Touch
          </span>
          <h1 className="text-4xl font-black text-gray-900 leading-tight">Contact & Enquiries</h1>
          <p className="text-gray-500 max-w-xl mx-auto text-sm">Have a question or want to visit? Reach out through any of our channels below.</p>
        </div>

        {/* Info Grid & Formspree Form */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          
          {/* Left panel: Info cards & maps */}
          <div className="lg:col-span-5 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-6">
              
              {/* Address card */}
              <div className="border border-gray-100 rounded-2xl p-6 shadow-sm flex items-start gap-4">
                <div className="h-10 w-10 shrink-0 bg-school-primary/10 text-school-primary rounded-xl flex items-center justify-center">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                <div className="space-y-1">
                  <h4 className="font-bold text-gray-900 text-sm">School Location</h4>
                  <p className="text-gray-500 text-xs leading-relaxed">{schoolAddress}</p>
                </div>
              </div>

              {/* Phone card */}
              {schoolPhone && (
                <div className="border border-gray-100 rounded-2xl p-6 shadow-sm flex items-start gap-4">
                  <div className="h-10 w-10 shrink-0 bg-school-primary/10 text-school-primary rounded-xl flex items-center justify-center">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.94.725l.548 2.2a1 1 0 01-.321.988l-1.305.98a10.582 10.582 0 004.872 4.872l.98-1.305a1 1 0 01.988-.321l2.2.548a1 1 0 01.725.94V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                    </svg>
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-bold text-gray-900 text-sm">Telephone Enquiries</h4>
                    <p className="text-gray-500 text-xs leading-relaxed">
                      <a href={`tel:${schoolPhone}`} className="hover:underline font-semibold text-school-primary">{schoolPhone}</a>
                    </p>
                  </div>
                </div>
              )}

              {/* Email card */}
              {schoolEmail && (
                <div className="border border-gray-100 rounded-2xl p-6 shadow-sm flex items-start gap-4">
                  <div className="h-10 w-10 shrink-0 bg-school-primary/10 text-school-primary rounded-xl flex items-center justify-center">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-bold text-gray-900 text-sm">Official Email</h4>
                    <p className="text-gray-500 text-xs leading-relaxed">
                      <a href={`mailto:${schoolEmail}`} className="hover:underline font-semibold text-school-primary">{schoolEmail}</a>
                    </p>
                  </div>
                </div>
              )}

              {/* Working hours card */}
              <div className="border border-gray-100 rounded-2xl p-6 shadow-sm flex items-start gap-4 bg-gray-50/20">
                <div className="h-10 w-10 shrink-0 bg-school-primary/10 text-school-primary rounded-xl flex items-center justify-center">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div className="space-y-1 w-full text-xs">
                  <h4 className="font-bold text-gray-900 text-sm">Office Opening Hours</h4>
                  <div className="flex justify-between border-b border-gray-100 py-1 mt-2 text-gray-500">
                    <span>Monday - Friday</span>
                    <span className="font-semibold text-gray-700">7:30 AM - 4:00 PM</span>
                  </div>
                  <div className="flex justify-between py-1 text-gray-500">
                    <span>Weekends & Holidays</span>
                    <span className="font-semibold text-gray-700">CLOSED</span>
                  </div>
                </div>
              </div>

            </div>
          </div>

          {/* Right panel: Contact Form */}
          <div className="lg:col-span-7">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 space-y-6">
              <div>
                <h3 className="text-xl font-bold text-gray-900">Send an Enquiry</h3>
                <p className="text-xs text-gray-500 mt-1">Fill in the form below and our admin team will reply to you as soon as possible.</p>
              </div>

              <form action={`https://formspree.io/f/${formspreeId}`} method="POST" className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Parent / Guardian Name"
                    name="name"
                    placeholder="John Doe"
                    required
                  />
                  <Input
                    label="Email Address"
                    type="email"
                    name="_replyto"
                    placeholder="john@example.com"
                    required
                  />
                </div>
                
                <Input
                  label="Contact Phone Number"
                  type="tel"
                  name="phone"
                  placeholder="e.g. +234..."
                />

                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-semibold text-gray-700">Your Message</label>
                  <textarea
                    name="message"
                    required
                    rows={4}
                    className="w-full rounded-lg border border-gray-300 px-3.5 py-2 text-sm text-gray-900 shadow-sm transition-colors focus:border-school-primary focus:outline-none focus:ring-1 focus:ring-school-primary min-h-[100px]"
                    placeholder="Type your questions or enquiries here..."
                  />
                </div>

                {/* Formspree redirect target */}
                <input type="hidden" name="_next" value="/contact?success=true" />

                <div className="pt-2">
                  <Button type="submit" variant="primary" className="w-full sm:w-auto px-8 py-2.5">
                    Send Message
                  </Button>
                </div>
              </form>
            </div>
          </div>

        </div>

        {/* Embedded map */}
        <div className="bg-white border border-gray-100 shadow-sm rounded-2xl overflow-hidden h-[350px] w-full">
          <iframe
            src={mapSrc}
            width="100%"
            height="100%"
            style={{ border: 0 }}
            allowFullScreen={true}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            title="School Location Map"
          />
        </div>

      </div>
    </div>
  );
}
