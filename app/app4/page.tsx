"use client";

import React from 'react';

// --- Editable Text Component ---
const EditableText = ({ text, as: Tag = 'span', className = '' }: any) => {
  return (
    <Tag
      contentEditable
      suppressContentEditableWarning
      className={`outline-none hover:bg-slate-100 focus:bg-blue-50 transition-colors cursor-text editable-field ${className}`}
    >
      {text}
    </Tag>
  );
};

export default function MubarikNGOCoverLetter() {
  const handlePrint = () => {
    // Native print dialog ensures 100% selectable, ATS-friendly vector text
    window.print();
  };

  return (
    <div className="min-h-screen bg-gray-200 py-10 print:py-0 print:bg-white text-slate-900 font-sans flex flex-col items-center">
      
      {/* Floating Download Button (Hidden in PDF) */}
      <button 
        onClick={handlePrint}
        className="fixed top-6 right-6 bg-[#005587] hover:bg-[#003f66] text-white font-bold py-3 px-6 rounded shadow-lg print:hidden z-50 flex items-center gap-2 transition-all uppercase tracking-widest text-[11px]"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
        Save as PDF
      </button>

      {/* =========================================
          COVER LETTER PAGE (Exact A4 Dimensions) 
          ========================================= */}
      <div className="w-[210mm] min-h-[297mm] bg-white shadow-2xl print:shadow-none p-[20mm] box-border relative print-page flex flex-col">
        
        {/* MATCHING LETTERHEAD (Same as NGO CV) */}
        <header className="border-b-[3px] border-[#005587] pb-6 mb-8 text-center shrink-0">
          <EditableText as="h1" className="text-4xl font-extrabold tracking-[0.15em] uppercase text-black mb-2 block" text="Mubarik Osman Abdi" />
          <EditableText as="h2" className="text-[11px] font-bold tracking-[0.2em] text-[#005587] uppercase mb-4 block" text="Information Technology Assistant | IT Support Specialist | Systems Administrator" />
          
          <div className="flex flex-wrap justify-center items-center gap-x-4 gap-y-2 text-[10.5px] font-medium text-slate-600">
            <span className="flex items-center gap-1.5"><MapPinIcon className="w-3.5 h-3.5" /> <EditableText text="Hargeisa, Somaliland" /></span>
            <span className="text-gray-300">|</span>
            <span className="flex items-center gap-1.5"><PhoneIcon className="w-3.5 h-3.5" /> <EditableText text="+252 65 3227084" /></span>
            <span className="text-gray-300">|</span>
            <span className="flex items-center gap-1.5"><MailIcon className="w-3.5 h-3.5" /> <EditableText text="zamier372@gmail.com" /></span>
            <span className="text-gray-300">|</span>
            <span className="flex items-center gap-1.5"><GlobeIcon className="w-3.5 h-3.5" /> <EditableText text="mubarikosman.com" /></span>
          </div>
        </header>

        {/* LETTER CONTENT */}
        <div className="flex-1 text-[12px] leading-[1.8] text-slate-800 flex flex-col">
          
          {/* Date */}
          <div className="mb-6 font-medium">
            <EditableText text="July 20, 2026" />
          </div>

          {/* Recipient Info */}
          <div className="mb-6 leading-relaxed">
            <div className="font-bold text-black"><EditableText text="Human Resources Department" /></div>
            <div><EditableText text="Save the Children International" /></div>
            <div><EditableText text="Somaliland Area Office" /></div>
            <div><EditableText text="Hargeisa, Somaliland" /></div>
          </div>

          {/* Subject Line */}
          <div className="mb-6 font-bold text-[#005587] text-[13px] uppercase tracking-wide">
            <EditableText text="Subject: Application for Information Technology Assistant" />
          </div>

          {/* Salutation */}
          <div className="mb-4">
            <EditableText text="Dear Hiring Manager," />
          </div>

          {/* Body Paragraphs */}
          <div className="space-y-4 text-justify">
            <p>
              <EditableText text="I am writing to express my strong interest in the Information Technology Assistant position at the Save the Children Somaliland Area Office. With a Bachelor of Software Engineering, professional certifications from Microsoft and Google, and over three years of progressive experience providing comprehensive IT support and systems administration, I am well-prepared to ensure the effective operation of your IT systems, network services, and equipment." />
            </p>
            <p>
              <EditableText text="In my recent professional experience, I have delivered critical first-line and second-line support in fast-paced environments, actively managing Windows-based networks, configuring Microsoft Office 365, and ensuring the seamless operation of hardware including printers, scanners, and user workstations. I possess strong hands-on expertise in LAN/WAN infrastructure, configuring routers and switches, and executing network troubleshooting to minimize organizational downtime. Furthermore, my background includes extensive IT asset management, user account configuration, and providing direct, clear technical training to staff members to promote the effective use of organizational technology." />
            </p>
            <p>
              <EditableText text="As a certified Microsoft IT Support Professional and Google Cybersecurity Professional, I place a high priority on data protection, endpoint security, and strict antivirus management. I understand that for an organization managing complex humanitarian and development portfolios, reliable and secure IT infrastructure is critical to daily operations. Through my technical project work—which was recently recognized with a Technical Excellence Award at the 2025 Xalka Doon Hackathon—I have consistently demonstrated my ability to solve practical problems under pressure, work collaboratively, and communicate complex technical concepts to non-technical users." />
            </p>
            <p>
              <EditableText text="Beyond my technical qualifications, I am deeply inspired by Save the Children’s legacy in Somalia and its commitment to health, education, and child protection. I am fully committed to upholding Save the Children’s core values and safeguarding principles, ensuring that all IT operations strictly adhere to organizational compliance and child protection standards." />
            </p>
            <p>
              <EditableText text="I have attached my CV detailing my technical competencies and professional background. I welcome the opportunity to discuss how my technical expertise, problem-solving skills, and dedication to humanitarian support can contribute to the mission of the Save the Children Somaliland Area Office." />
            </p>
          </div>

          {/* Sign-off */}
          <div className="mt-8">
            <div className="mb-6"><EditableText text="Thank you for your time and consideration." /></div>
            <div className="mb-2"><EditableText text="Sincerely," /></div>
            <div className="font-bold text-black text-[14px]"><EditableText text="Mubarik Osman Abdi" /></div>
          </div>

        </div>
      </div>

      {/* Critical CSS for PERFECT native A4 printing without browser margins */}
      <style dangerouslySetInnerHTML={{__html: `
        @media print {
          body { 
            -webkit-print-color-adjust: exact !important; 
            print-color-adjust: exact !important; 
            background: white !important;
            margin: 0 !important;
            padding: 0 !important;
          }
          @page { 
            size: A4 portrait !important; 
            margin: 0mm !important; 
          }
          .print-page { 
            page-break-after: always; 
            page-break-inside: avoid;
            box-shadow: none !important; 
            margin: 0 !important;
            border: none !important;
            width: 210mm !important;
            height: 297mm !important;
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

// --- Thin Minimalist SVG Icons ---
const baseStroke = "fill-none stroke-current stroke-[1.5px] strokeLinecap-round strokeLinejoin-round";

const MapPinIcon = ({ className = "w-full h-full" }) => <svg className={`${className} ${baseStroke}`} viewBox="0 0 24 24"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>;
const PhoneIcon = ({ className = "w-full h-full" }) => <svg className={`${className} ${baseStroke}`} viewBox="0 0 24 24"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z"/></svg>;
const MailIcon = ({ className = "w-full h-full" }) => <svg className={`${className} ${baseStroke}`} viewBox="0 0 24 24"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><path d="M22 6l-10 7L2 6"/></svg>;
const GlobeIcon = ({ className = "w-full h-full" }) => <svg className={`${className} ${baseStroke}`} viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/><path d="M2 12h20"/></svg>;