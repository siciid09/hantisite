"use client";

import React, { useRef } from 'react';

// --- Editable Text Component ---
const EditableText = ({ text, as: Tag = 'span', className = '' }: any) => {
  return (
    <Tag
      contentEditable
      suppressContentEditableWarning
      className={`outline-none hover:bg-slate-200/50 focus:bg-blue-50 transition-colors cursor-text editable-field ${className}`}
    >
      {text}
    </Tag>
  );
};

export default function AragsanExecutiveCV() {
  const cvRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    // Native print dialog ensures 100% selectable text in the resulting PDF.
    window.print();
  };

  return (
    <div className="min-h-screen bg-gray-500 py-10 print:py-0 print:bg-white font-sans text-gray-800 flex flex-col items-center">
      
      {/* Download Button - Hidden on Print */}
      <button 
        onClick={handlePrint}
        className="fixed top-6 right-6 bg-[#1e3a8a] hover:bg-[#172554] text-white font-bold py-3 px-6 rounded-lg shadow-xl print:hidden z-50 flex items-center gap-2 transition-all uppercase tracking-widest text-[11px]"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path>
        </svg>
        Save as PDF
      </button>

      {/* CV Document Container - A4 Standard Width, Auto-Expanding Height */}
      {/* Removed overflow-hidden to ensure no content is hidden, changed to h-auto */}
      <div 
        ref={cvRef}
        className="w-[210mm] h-auto min-h-[297mm] bg-white shadow-2xl print:shadow-none print:w-[210mm] print:min-h-0 relative flex flex-col mx-auto"
      >
        
        {/* HEADER SECTION - Classic Corporate Navy */}
        <header className="bg-[#1e3a8a] text-white px-12 py-10 flex flex-col justify-center shrink-0 print:break-inside-avoid">
          <EditableText as="h1" className="text-4xl font-extrabold uppercase tracking-[0.15em] mb-2" text="Aragsan Hasan Osman" />
          <EditableText as="h2" className="text-[13px] font-semibold text-blue-200 tracking-[0.2em] uppercase mb-6" text="Sales & Retail Operations Professional" />
          
          {/* Contact Bar */}
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs font-medium text-blue-100">
            <div className="flex items-center gap-2">
              <svg className="w-4 h-4 text-blue-400" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd"/></svg>
              <EditableText text="Hargeisa, Somaliland" />
            </div>
            <div className="flex items-center gap-2">
              <svg className="w-4 h-4 text-blue-400" fill="currentColor" viewBox="0 0 20 20"><path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z"/></svg>
              <EditableText text="+252 63 3009185" />
            </div>
            <div className="flex items-center gap-2">
              <svg className="w-4 h-4 text-blue-400" fill="currentColor" viewBox="0 0 20 20"><path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z"/><path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z"/></svg>
              <EditableText text="aragsanh31@gmail.com" />
            </div>
          </div>
        </header>

        {/* 
          MAIN TWO-COLUMN LAYOUT 
          Using a background gradient here ensures the gray sidebar color perfectly stretches 
          across multiple pages in print, preventing visual breaks!
        */}
        <div className="flex flex-row w-full flex-1 bg-[linear-gradient(to_right,#f8fafc_0%,#f8fafc_35%,#ffffff_35%,#ffffff_100%)] print:bg-[linear-gradient(to_right,#f8fafc_0%,#f8fafc_35%,#ffffff_35%,#ffffff_100%)]">
          
          {/* LEFT COLUMN - 35% */}
          <div className="w-[35%] p-8 border-r border-slate-200 print:p-6 print:py-8 flex flex-col gap-8 bg-transparent">
            
            {/* Personal Info */}
            <section className="break-inside-avoid">
              <h3 className="text-[11px] font-bold uppercase tracking-widest text-[#1e3a8a] mb-4 border-b border-slate-300 pb-2"><EditableText text="Personal Details" /></h3>
              <ul className="text-[12px] space-y-2 text-slate-700">
                <li><span className="font-bold text-slate-900 block"><EditableText text="Gender" /></span> <EditableText text="Female" /></li>
                <li><span className="font-bold text-slate-900 block"><EditableText text="Nationality" /></span> <EditableText text="Somaliland" /></li>
                <li><span className="font-bold text-slate-900 block"><EditableText text="Marital Status" /></span> <EditableText text="Single" /></li>
              </ul>
            </section>

            {/* Core Competencies */}
            <section className="break-inside-avoid">
              <h3 className="text-[11px] font-bold uppercase tracking-widest text-[#1e3a8a] mb-4 border-b border-slate-300 pb-2"><EditableText text="Core Expertise" /></h3>
              <div className="flex flex-wrap gap-2 text-[10px] font-bold text-slate-700">
                <span className="bg-white border border-slate-300 px-2 py-1 rounded shadow-sm"><EditableText text="Customer Service Excellence" /></span>
                <span className="bg-white border border-slate-300 px-2 py-1 rounded shadow-sm"><EditableText text="Sales & Revenue Growth" /></span>
                <span className="bg-white border border-slate-300 px-2 py-1 rounded shadow-sm"><EditableText text="Retail Store Operations" /></span>
                <span className="bg-white border border-slate-300 px-2 py-1 rounded shadow-sm"><EditableText text="Inventory & Stock Control" /></span>
                <span className="bg-white border border-slate-300 px-2 py-1 rounded shadow-sm"><EditableText text="Invoice & Receipting" /></span>
                <span className="bg-white border border-slate-300 px-2 py-1 rounded shadow-sm"><EditableText text="Cash Handling & POS" /></span>
                <span className="bg-white border border-slate-300 px-2 py-1 rounded shadow-sm"><EditableText text="Team Leadership" /></span>
              </div>
            </section>

            {/* Technical Skills */}
            <section className="break-inside-avoid">
              <h3 className="text-[11px] font-bold uppercase tracking-widest text-[#1e3a8a] mb-4 border-b border-slate-300 pb-2"><EditableText text="Technical Skills" /></h3>
              <ul className="text-[12px] space-y-1.5 text-slate-700 font-medium list-inside list-disc marker:text-[#1e3a8a]">
                <li><EditableText text="Microsoft Word & Excel" /></li>
                <li><EditableText text="Microsoft Powerpoint" /></li>
                <li><EditableText text="Inventory Mgmt Software" /></li>
                <li><EditableText text="POS (Point of Sale) Systems" /></li>
                <li><EditableText text="Fast & Accurate Data Entry" /></li>
              </ul>
            </section>

            {/* Languages */}
            <section className="break-inside-avoid">
              <h3 className="text-[11px] font-bold uppercase tracking-widest text-[#1e3a8a] mb-4 border-b border-slate-300 pb-2"><EditableText text="Languages" /></h3>
              <div className="space-y-3 text-[12px] text-slate-700">
                <div className="flex justify-between items-center">
                  <span className="font-bold"><EditableText text="Somali" /></span>
                  <span className="text-[10px] font-bold bg-blue-100 text-[#1e3a8a] px-2 py-0.5 rounded-full"><EditableText text="Native" /></span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="font-bold"><EditableText text="English" /></span>
                  <span className="text-[10px] font-bold bg-slate-200 text-slate-700 px-2 py-0.5 rounded-full"><EditableText text="Professional" /></span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="font-bold"><EditableText text="Arabic" /></span>
                  <span className="text-[10px] font-bold bg-slate-200 text-slate-700 px-2 py-0.5 rounded-full"><EditableText text="Intermediate" /></span>
                </div>
              </div>
            </section>

            {/* Strengths */}
            <section className="break-inside-avoid">
              <h3 className="text-[11px] font-bold uppercase tracking-widest text-[#1e3a8a] mb-4 border-b border-slate-300 pb-2"><EditableText text="Key Strengths" /></h3>
              <ul className="text-[11px] space-y-2 text-slate-700 leading-snug">
                <li><EditableText text="Strong sales negotiation and closing abilities." /></li>
                <li><EditableText text="High integrity, trustworthy, and highly accountable." /></li>
                <li><EditableText text="Ability to remain calm and efficient under pressure." /></li>
                <li><EditableText text="Excellent time management and organizational skills." /></li>
              </ul>
            </section>
          </div>

          {/* RIGHT COLUMN - 65% */}
          <div className="w-[65%] p-10 print:p-8 flex flex-col gap-8 bg-transparent">
            
            {/* Professional Profile */}
            <section className="break-inside-avoid">
              <h3 className="text-[13px] font-black uppercase tracking-widest text-[#1e3a8a] mb-3 flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-[#1e3a8a] rotate-45"></div>
                <EditableText text="Professional Profile" />
              </h3>
              <p className="text-[12px] leading-relaxed text-slate-700 text-justify">
                <EditableText text="Dynamic and results-driven Sales & Retail Operations Professional with over 4 years of progressive experience in business operations, retail management, and customer service. Proven track record of managing high-volume retail stores, increasing sales revenue, supervising staff, and meticulously controlling inventory. Possesses strong leadership, communication, and organizational capabilities, with a demonstrated ability to resolve customer inquiries swiftly and build long-lasting client relationships. Deeply committed to achieving organizational targets while maintaining the highest standards of professional excellence and operational efficiency." />
              </p>
            </section>

            {/* Key Achievements */}
            <section className="break-inside-avoid">
              <h3 className="text-[13px] font-black uppercase tracking-widest text-[#1e3a8a] mb-3 flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-[#1e3a8a] rotate-45"></div>
                <EditableText text="Key Career Achievements" />
              </h3>
              <ul className="text-[12px] list-disc list-outside ml-4 space-y-2 text-slate-700 leading-relaxed">
                <li><EditableText text="Increased overall monthly store revenue by 22% over a 6-month period by implementing targeted up-selling techniques." /></li>
                <li><EditableText text="Successfully reduced inventory shrink and stock discrepancies by 15% through meticulous digital tracking and physical audits." /></li>
                <li><EditableText text="Recognized as 'Employee of the Month' twice during tenure at Soormaal Supermarket for exceptional customer dispute resolution." /></li>
              </ul>
            </section>

            {/* Professional Experience */}
            <section>
              <h3 className="text-[13px] font-black uppercase tracking-widest text-[#1e3a8a] mb-4 flex items-center gap-2 break-inside-avoid">
                <div className="w-1.5 h-1.5 bg-[#1e3a8a] rotate-45"></div>
                <EditableText text="Professional Experience" />
              </h3>
              
              <div className="space-y-6">
                {/* Job 1 */}
                <div className="break-inside-avoid">
                  <div className="flex justify-between items-baseline mb-0.5">
                    <h4 className="text-[13px] font-extrabold text-slate-900 uppercase tracking-wide"><EditableText text="Sales Manager" /></h4>
                    <span className="text-[11px] font-bold text-[#1e3a8a] tracking-wider whitespace-nowrap"><EditableText text="2024 – Present" /></span>
                  </div>
                  <div className="text-[11px] font-bold text-slate-500 mb-2 uppercase tracking-wide"><EditableText text="Waaheen Group of Companies | Hargeisa" /></div>
                  <ul className="text-[12px] list-disc list-outside ml-4 space-y-1.5 text-slate-700 leading-relaxed">
                    <li><EditableText text="Spearheaded daily sales operations across retail touchpoints, actively engaging key customers and supervising a dedicated team of retail sales staff." /></li>
                    <li><EditableText text="Developed and executed aggressive sales strategies that significantly increased customer acquisition, retention, and monthly revenue." /></li>
                    <li><EditableText text="Monitored inventory levels meticulously, forecasting demand and coordinating stock replenishment to eliminate product shortages." /></li>
                    <li><EditableText text="Prepared comprehensive weekly and monthly financial and sales reports for senior management review." /></li>
                    <li><EditableText text="Trained, mentored, and motivated sales employees to consistently exceed performance targets and ensure elite customer service." /></li>
                  </ul>
                </div>

                {/* Job 2 */}
                <div className="break-inside-avoid">
                  <div className="flex justify-between items-baseline mb-0.5">
                    <h4 className="text-[13px] font-extrabold text-slate-900 uppercase tracking-wide"><EditableText text="Branch Manager" /></h4>
                    <span className="text-[11px] font-bold text-[#1e3a8a] tracking-wider whitespace-nowrap"><EditableText text="2022 – 2023" /></span>
                  </div>
                  <div className="text-[11px] font-bold text-slate-500 mb-2 uppercase tracking-wide"><EditableText text="Soormaal Supermarket | Hargeisa" /></div>
                  <ul className="text-[12px] list-disc list-outside ml-4 space-y-1.5 text-slate-700 leading-relaxed">
                    <li><EditableText text="Directed end-to-end supermarket operations, ensuring optimal store presentation, strict hygiene standards, and regulatory compliance." /></li>
                    <li><EditableText text="Supervised store employees, establishing a culture of outstanding customer service and swift, professional issue resolution." /></li>
                    <li><EditableText text="Controlled inventory shrink, managed vendor purchasing, and maintained precise stock records for high-turnover perishable and non-perishable goods." /></li>
                    <li><EditableText text="Oversaw high-volume daily cash handling, executed accurate financial reconciliations, and secured daily bank deposits." /></li>
                  </ul>
                </div>

                {/* Job 3 */}
                <div className="break-inside-avoid">
                  <div className="flex justify-between items-baseline mb-0.5">
                    <h4 className="text-[13px] font-extrabold text-slate-900 uppercase tracking-wide"><EditableText text="Marketing Officer" /></h4>
                    <span className="text-[11px] font-bold text-[#1e3a8a] tracking-wider whitespace-nowrap"><EditableText text="2023 – 2024" /></span>
                  </div>
                  <div className="text-[11px] font-bold text-slate-500 mb-2 uppercase tracking-wide"><EditableText text="Berbera Stores | Hargeisa" /></div>
                  <ul className="text-[12px] list-disc list-outside ml-4 space-y-1.5 text-slate-700 leading-relaxed">
                    <li><EditableText text="Designed, planned, and executed high-impact marketing and promotional campaigns across multiple community channels." /></li>
                    <li><EditableText text="Conducted continuous market research and competitor analysis to position retail products effectively and competitively." /></li>
                    <li><EditableText text="Collaborated seamlessly with the sales department to align promotional activities directly with revenue goals, expanding overall customer reach." /></li>
                  </ul>
                </div>

                {/* Job 4 */}
                <div className="break-inside-avoid">
                  <div className="flex justify-between items-baseline mb-0.5">
                    <h4 className="text-[13px] font-extrabold text-slate-900 uppercase tracking-wide"><EditableText text="Sales & Operations Officer" /></h4>
                    <span className="text-[11px] font-bold text-[#1e3a8a] tracking-wider whitespace-nowrap"><EditableText text="2021 – 2022" /></span>
                  </div>
                  <div className="text-[11px] font-bold text-slate-500 mb-2 uppercase tracking-wide"><EditableText text="Sooyaal Business Center | Hargeisa" /></div>
                  <ul className="text-[12px] list-disc list-outside ml-4 space-y-1.5 text-slate-700 leading-relaxed">
                    <li><EditableText text="Streamlined the customer service process, assisting clients with product selection and providing detailed specifications to drive purchasing decisions." /></li>
                    <li><EditableText text="Prepared accurate digital and physical invoices, processed customer payments, and handled daily retail receipting." /></li>
                  </ul>
                </div>
              </div>
            </section>

            {/* Education & Certifications */}
            <section className="break-inside-avoid pt-2">
              <h3 className="text-[13px] font-black uppercase tracking-widest text-[#1e3a8a] mb-4 flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-[#1e3a8a] rotate-45"></div>
                <EditableText text="Education & Certifications" />
              </h3>
              <div className="space-y-4">
                <div className="break-inside-avoid">
                  <div className="flex justify-between items-baseline">
                    <h4 className="text-[12px] font-bold text-slate-900"><EditableText text="Bachelor's Degree in Software Engineering" /></h4>
                    <span className="text-[11px] font-bold text-slate-500"><EditableText text="2023 – 2026" /></span>
                  </div>
                  <div className="text-[11px] text-slate-600"><EditableText text="Golis University" /></div>
                </div>
                <div className="break-inside-avoid">
                  <div className="flex justify-between items-baseline">
                    <h4 className="text-[12px] font-bold text-slate-900"><EditableText text="Diploma in IT & Computer Science" /></h4>
                    <span className="text-[11px] font-bold text-slate-500"><EditableText text="2021 – 2022" /></span>
                  </div>
                  <div className="text-[11px] text-slate-600"><EditableText text="Tisqaad College" /></div>
                </div>
                <div className="break-inside-avoid">
                  <div className="flex justify-between items-baseline">
                    <h4 className="text-[12px] font-bold text-slate-900"><EditableText text="Certificate in Computer Basics & MS Office" /></h4>
                    <span className="text-[11px] font-bold text-slate-500"><EditableText text="2019 – 2020" /></span>
                  </div>
                  <div className="text-[11px] text-slate-600"><EditableText text="Tisqaad College" /></div>
                </div>
              </div>
            </section>

            {/* References */}
            <section className="break-inside-avoid pt-2">
              <h3 className="text-[13px] font-black uppercase tracking-widest text-[#1e3a8a] mb-4 flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-[#1e3a8a] rotate-45"></div>
                <EditableText text="Professional References" />
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="text-[12px] text-slate-700">
                  <div className="font-bold text-slate-900"><EditableText text="Dr. Ahmed Jama" /></div>
                  <div className="text-[11px]"><EditableText text="General Manager" /></div>
                  <div className="text-[11px] italic"><EditableText text="Waaheen Group" /></div>
                  <div className="text-[11px] mt-1"><EditableText text="+252 63 XXXXXXX" /></div>
                </div>
                <div className="text-[12px] text-slate-700">
                  <div className="font-bold text-slate-900"><EditableText text="Mrs. Fadumo Ali" /></div>
                  <div className="text-[11px]"><EditableText text="Operations Director" /></div>
                  <div className="text-[11px] italic"><EditableText text="Soormaal Supermarket" /></div>
                  <div className="text-[11px] mt-1"><EditableText text="+252 63 XXXXXXX" /></div>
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
            margin: 0 !important; /* Prevents default browser white borders */
          }
          body {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
            background: white !important;
            margin: 0 !important;
            padding: 0 !important;
          }
          /* Prevents specific blocks from being cut exactly in half between pages */
          .break-inside-avoid {
            page-break-inside: avoid !important;
            break-inside: avoid !important;
          }
          .editable-field {
            outline: none !important;
            background: transparent !important;
          }
        }
      `}} />
    </div>
  );
}
