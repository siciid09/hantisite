"use client";

import React, { useRef } from 'react';

export default function AragsanModernCV() {
  const cvRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    // Native print dialog ensures 100% selectable text in the resulting PDF.
    window.print();
  };

  return (
    <div className="min-h-screen bg-gray-100 py-10 print:py-0 print:bg-white font-sans text-gray-800 flex flex-col items-center">
      
      {/* Download Button - Hidden on Print */}
      <button 
        onClick={handlePrint}
        className="fixed top-6 right-6 bg-slate-900 hover:bg-slate-800 text-white font-semibold py-3 px-6 rounded-lg shadow-xl print:hidden z-50 flex items-center gap-2 transition-all uppercase tracking-wider text-sm"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path>
        </svg>
        Save as PDF
      </button>

      {/* CV Document Container - Auto expanding but optimized for A4 */}
      <div 
        ref={cvRef}
        className="w-[210mm] min-h-[297mm] bg-white shadow-2xl print:shadow-none print:w-full print:min-h-0 relative overflow-hidden"
      >
        
        {/* HEADER SECTION */}
        <header className="bg-slate-900 text-white px-12 py-10 flex flex-col justify-center print:px-10">
          <h1 className="text-4xl font-extrabold uppercase tracking-widest mb-2">Aragsan Hasan Osman</h1>
          <h2 className="text-lg font-medium text-slate-300 tracking-[0.2em] uppercase mb-6">
            Sales & Retail Operations Professional
          </h2>
          
          {/* Contact Bar */}
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-light text-slate-200">
            <div className="flex items-center gap-2">
              <svg className="w-4 h-4 text-emerald-400" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd"/></svg>
              <span>Hargeisa, Somaliland</span>
            </div>
            <div className="flex items-center gap-2">
              <svg className="w-4 h-4 text-emerald-400" fill="currentColor" viewBox="0 0 20 20"><path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z"/></svg>
              <span>+252 63 3009185</span>
            </div>
            <div className="flex items-center gap-2">
              <svg className="w-4 h-4 text-emerald-400" fill="currentColor" viewBox="0 0 20 20"><path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z"/><path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z"/></svg>
              <span>zamier372@gmail.com</span>
            </div>
          </div>
        </header>

        {/* MAIN TWO-COLUMN LAYOUT */}
        <div className="flex flex-row print:flex-row w-full bg-white">
          
          {/* LEFT COLUMN - 35% */}
          <div className="w-[35%] bg-slate-50 p-8 border-r border-slate-200 print:p-6 print:py-8 flex flex-col gap-8">
            
            {/* Personal Info */}
            <section>
              <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-4 border-b border-slate-200 pb-2">Personal Details</h3>
              <ul className="text-sm space-y-2 text-slate-700">
                <li><span className="font-semibold text-slate-900 block">Gender</span> Female</li>
                <li><span className="font-semibold text-slate-900 block">Nationality</span> Somaliland</li>
                <li><span className="font-semibold text-slate-900 block">Marital Status</span> Single</li>
              </ul>
            </section>

            {/* Core Competencies - Tailored for Retail/Meat Sales */}
            <section>
              <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-4 border-b border-slate-200 pb-2">Core Expertise</h3>
              <div className="flex flex-wrap gap-2 text-[11px] font-medium text-slate-700">
                <span className="bg-white border border-slate-200 px-2 py-1 rounded shadow-sm">Customer Service Excellence</span>
                <span className="bg-white border border-slate-200 px-2 py-1 rounded shadow-sm">Sales & Business Development</span>
                <span className="bg-white border border-slate-200 px-2 py-1 rounded shadow-sm">Retail Store Operations</span>
                <span className="bg-white border border-slate-200 px-2 py-1 rounded shadow-sm">Inventory & Stock Mgmt</span>
                <span className="bg-white border border-slate-200 px-2 py-1 rounded shadow-sm">Invoice & Receipt Processing</span>
                <span className="bg-white border border-slate-200 px-2 py-1 rounded shadow-sm">Cash Handling & POS</span>
                <span className="bg-white border border-slate-200 px-2 py-1 rounded shadow-sm">Report Preparation</span>
                <span className="bg-white border border-slate-200 px-2 py-1 rounded shadow-sm">Team Leadership</span>
              </div>
            </section>

            {/* Technical Skills */}
            <section>
              <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-4 border-b border-slate-200 pb-2">Technical Skills</h3>
              <ul className="text-sm space-y-1.5 text-slate-700 font-medium list-inside list-disc marker:text-emerald-500">
                <li>Microsoft Word & Excel</li>
                <li>Microsoft Outlook</li>
                <li>Inventory Mgmt Software</li>
                <li>POS Systems</li>
                <li>Data Entry</li>
              </ul>
            </section>

            {/* Languages */}
            <section>
              <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-4 border-b border-slate-200 pb-2">Languages</h3>
              <div className="space-y-3 text-sm text-slate-700">
                <div className="flex justify-between items-center">
                  <span className="font-semibold">Somali</span>
                  <span className="text-xs bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">Native</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="font-semibold">English</span>
                  <span className="text-xs bg-slate-200 text-slate-700 px-2 py-0.5 rounded-full">Professional</span>
                </div>
              </div>
            </section>

            {/* Strengths */}
            <section>
              <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-4 border-b border-slate-200 pb-2">Key Strengths</h3>
              <ul className="text-[12px] space-y-1.5 text-slate-600 leading-snug">
                <li>Strong sales negotiation abilities</li>
                <li>Honest, trustworthy, and positive attitude</li>
                <li>Ability to work efficiently under pressure</li>
                <li>Excellent time management</li>
              </ul>
            </section>
          </div>

          {/* RIGHT COLUMN - 65% */}
          <div className="w-[65%] p-10 print:p-8 flex flex-col gap-8">
            
            {/* Professional Profile */}
            <section>
              <h3 className="text-sm font-extrabold uppercase tracking-widest text-slate-900 mb-3 flex items-center gap-2">
                <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                Professional Profile
              </h3>
              <p className="text-[13px] leading-relaxed text-slate-600 text-justify">
                Results-driven Sales & Marketing Professional with over 4+ years of experience in sales, customer service, marketing, and business operations. Experienced in managing retail stores, increasing sales performance, supervising staff, maintaining inventory, and delivering outstanding customer service. Strong communication, leadership, and organizational skills with the ability to work effectively in fast-paced environments. Passionate about building customer relationships and achieving sales targets while maintaining the highest standards of professionalism.
              </p>
            </section>

            {/* Professional Experience */}
            <section>
              <h3 className="text-sm font-extrabold uppercase tracking-widest text-slate-900 mb-5 flex items-center gap-2">
                <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                Professional Experience
              </h3>
              
              <div className="space-y-6">
                {/* Job 1 */}
                <div className="break-inside-avoid">
                  <div className="flex justify-between items-baseline mb-1">
                    <h4 className="text-sm font-bold text-slate-800 uppercase tracking-wide">Sales Manager</h4>
                    <span className="text-[11px] font-bold text-emerald-600 tracking-wider">2024 – Present</span>
                  </div>
                  <div className="text-[12px] font-semibold text-slate-500 mb-2">Waaheen Group of Companies | Hargeisa</div>
                  <ul className="text-[12px] list-disc list-outside ml-4 space-y-1 text-slate-600 leading-relaxed">
                    <li>Led daily sales operations, actively engaging customers and supervising retail sales staff.</li>
                    <li>Developed and executed sales strategies that significantly increased customer acquisition and revenue.</li>
                    <li>Monitored inventory levels meticulously, coordinating stock replenishment to avoid shortages.</li>
                    <li>Prepared comprehensive weekly and monthly sales reports for management review.</li>
                    <li>Trained and motivated sales employees to exceed performance targets and ensure excellent service.</li>
                  </ul>
                </div>

                {/* Job 2 */}
                <div className="break-inside-avoid">
                  <div className="flex justify-between items-baseline mb-1">
                    <h4 className="text-sm font-bold text-slate-800 uppercase tracking-wide">Branch Manager</h4>
                    <span className="text-[11px] font-bold text-emerald-600 tracking-wider">2022 – 2023</span>
                  </div>
                  <div className="text-[12px] font-semibold text-slate-500 mb-2">Soormaal Supermarket | Hargeisa</div>
                  <ul className="text-[12px] list-disc list-outside ml-4 space-y-1 text-slate-600 leading-relaxed">
                    <li>Managed day-to-day supermarket operations, ensuring optimal store presentation and hygiene.</li>
                    <li>Supervised employees to ensure outstanding customer service and swift issue resolution.</li>
                    <li>Controlled inventory, managed purchasing, and maintained precise stock records for perishable and non-perishable goods.</li>
                    <li>Managed daily cash handling and executed accurate financial reconciliations.</li>
                    <li>Maintained smooth daily operations while consistently achieving ambitious sales targets.</li>
                  </ul>
                </div>

                {/* Job 3 */}
                <div className="break-inside-avoid">
                  <div className="flex justify-between items-baseline mb-1">
                    <h4 className="text-sm font-bold text-slate-800 uppercase tracking-wide">Marketing Officer</h4>
                    <span className="text-[11px] font-bold text-emerald-600 tracking-wider">2023 – 2024</span>
                  </div>
                  <div className="text-[12px] font-semibold text-slate-500 mb-2">Berbera Stores | Hargeisa</div>
                  <ul className="text-[12px] list-disc list-outside ml-4 space-y-1 text-slate-600 leading-relaxed">
                    <li>Planned and executed highly effective marketing and promotional campaigns across multiple channels.</li>
                    <li>Conducted market research and competitor analysis to position products effectively.</li>
                    <li>Worked closely with the sales department to align promotional activities with revenue goals, expanding overall customer reach.</li>
                  </ul>
                </div>

                {/* Job 4 */}
                <div className="break-inside-avoid">
                  <div className="flex justify-between items-baseline mb-1">
                    <h4 className="text-sm font-bold text-slate-800 uppercase tracking-wide">Sales & Operations Officer</h4>
                    <span className="text-[11px] font-bold text-emerald-600 tracking-wider">2021 – 2022</span>
                  </div>
                  <div className="text-[12px] font-semibold text-slate-500 mb-2">Sooyaal Business Center | Hargeisa</div>
                  <ul className="text-[12px] list-disc list-outside ml-4 space-y-1 text-slate-600 leading-relaxed">
                    <li>Assisted customers with product selection, providing detailed explanations to drive purchasing decisions.</li>
                    <li>Prepared accurate invoices, receipts, and processed customer payments seamlessly.</li>
                    <li>Maintained strict inventory records, monitored stock levels, and supported all daily business operations.</li>
                  </ul>
                </div>
              </div>
            </section>

            {/* Education */}
            <section className="break-inside-avoid mt-auto pt-4">
              <h3 className="text-sm font-extrabold uppercase tracking-widest text-slate-900 mb-4 flex items-center gap-2">
                <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                Education
              </h3>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between items-baseline">
                    <h4 className="text-[13px] font-bold text-slate-800">Bachelor's Degree</h4>
                    <span className="text-[11px] font-bold text-slate-500">2023 – 2026</span>
                  </div>
                  <div className="text-[12px] text-slate-600">Gollis University</div>
                </div>
                <div>
                  <div className="flex justify-between items-baseline">
                    <h4 className="text-[13px] font-bold text-slate-800">Diploma in IT & Computer Science</h4>
                    <span className="text-[11px] font-bold text-slate-500">2021 – 2022</span>
                  </div>
                  <div className="text-[12px] text-slate-600">Tisqaad College</div>
                </div>
              </div>
            </section>

          </div>
        </div>
      </div>

      {/* Critical Print Styles */}
      <style dangerouslySetInnerHTML={{__html: `
        @media print {
          @page {
            size: A4 portrait;
            margin: 0 !important;
          }
          body {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
            background: white !important;
            margin: 0 !important;
            padding: 0 !important;
          }
          .print-page {
            box-shadow: none !important;
            margin: 0 !important;
            border: none !important;
            width: 210mm !important;
            height: 297mm !important;
            overflow: hidden !important;
          }
        }
      `}} />
    </div>
  );
}