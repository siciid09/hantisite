"use client";
import React from 'react';

// --- Editable Text Component ---
const EditableText = ({ text, as: Tag = 'span', className = '' }: any) => {
  return (
    <Tag
      contentEditable
      suppressContentEditableWarning
      className={`outline-none hover:bg-[#f3f4f6] focus:bg-[#eff6ff] transition-colors cursor-text editable-field ${className}`}
    >
      {text}
    </Tag>
  );
};

// --- TypeScript Interfaces ---
interface SectionHeaderProps {
  title: string;
  icon?: React.ReactNode;
}

interface TimelineItemProps {
  date: string;
  title: string;
  subtitle?: string;
  description?: string;
  bullets?: string[];
}

export default function MubarikModernNGOCV() {
  const handleDownloadPDF = () => {
    // Native print dialog ensures 100% selectable, ATS-friendly vector text
    window.print();
  };

  return (
    <div className="min-h-screen bg-[#e5e7eb] py-10 print:py-0 print:bg-white text-[#1a1a1a] font-sans flex flex-col items-center gap-10 print:gap-0">
      
      {/* Floating Download Button (Hidden in PDF) */}
      <button 
        onClick={handleDownloadPDF}
        className="fixed top-6 right-6 bg-[#005587] hover:bg-[#003f66] text-[#ffffff] font-bold py-3 px-6 rounded shadow-lg print:hidden z-50 flex items-center gap-2 transition-all uppercase tracking-widest text-[11px]"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
        Print / Save as PDF
      </button>

      {/* =========================================
          PAGE 1 (Exact A4 Dimensions) 
          ========================================= */}
      <div className="w-[210mm] h-[297mm] bg-[#ffffff] shadow-2xl print:shadow-none p-[15mm] box-border relative print-page flex flex-col overflow-hidden">
        
        {/* HEADER */}
        <header className="border-b-[3px] border-[#005587] pb-6 mb-6 text-center shrink-0">
          <EditableText as="h1" className="text-4xl font-extrabold tracking-[0.15em] uppercase text-[#000000] mb-2 block" text="Mubarik Osman Abdi" />
          <EditableText as="h2" className="text-[11px] font-bold tracking-[0.2em] text-[#005587] uppercase mb-4 block" text="Information Technology Assistant | IT Support Specialist | Systems Administrator" />
          
          <div className="flex flex-wrap justify-center items-center gap-x-4 gap-y-2 text-[10.5px] font-medium text-[#4b5563]">
            <span className="flex items-center gap-1.5"><MapPinIcon className="w-3.5 h-3.5" /> <EditableText text="Hargeisa, Somaliland" /></span>
            <span className="text-gray-300">|</span>
            <span className="flex items-center gap-1.5"><PhoneIcon className="w-3.5 h-3.5" /> <EditableText text="+252 65 3227084" /></span>
            <span className="text-gray-300">|</span>
            <span className="flex items-center gap-1.5"><MailIcon className="w-3.5 h-3.5" /> <EditableText text="zamier372@gmail.com" /></span>
            <span className="text-gray-300">|</span>
            <span className="flex items-center gap-1.5"><GlobeIcon className="w-3.5 h-3.5" /> <EditableText text="mubarikosman.com" /></span>
          </div>
        </header>

        {/* CONTENT - PAGE 1 */}
        <div className="flex-1 flex flex-col gap-6">
          
          {/* PROFESSIONAL SUMMARY */}
          <section>
            <SectionHeader title="Professional Summary" icon={<ProfileIcon />} />
            <div className="text-[11px] leading-[1.65] text-[#1f2937] text-justify space-y-2.5 mt-3">
              <p><EditableText text="Information Technology professional and Bachelor of Software Engineering graduate with experience in IT support, systems administration, enterprise software solutions, networking, and digital transformation." /></p>
              <p><EditableText text="Skilled in providing technical support, troubleshooting hardware and software issues, maintaining Windows environments, supporting Microsoft 365 applications, managing IT assets, resolving network problems, and assisting users with reliable technology solutions." /></p>
              <p><EditableText text="Recognized through national technology competitions for developing innovative solutions addressing practical community challenges. Certified by Microsoft and Google in IT support and cybersecurity fundamentals." /></p>
              <p><EditableText text="Combines technical expertise with strong communication, problem-solving ability, teamwork, and commitment to supporting organizations through secure, efficient, and user-focused technology services." /></p>
            </div>
          </section>

          {/* PROFESSIONAL HIGHLIGHTS */}
          <section>
            <SectionHeader title="Professional Highlights & Innovation" icon={<AchievementsIcon />} />
            <div className="mt-4 space-y-4">
              <div>
                <h4 className="text-[11px] font-bold text-[#000000]"><EditableText text="Xalka Doon Hackathon 2025 — 2nd Place Overall & Technical Excellence Award" /></h4>
                <ul className="list-disc pl-4 mt-1 text-[11px] text-[#1f2937] space-y-1 leading-[1.5]">
                  <li><EditableText text="Awarded USD $3,000 for developing an IoT-enabled smart water management solution." /></li>
                  <li><EditableText text="Designed the complete system architecture including mobile application, backend services, and sensor integration." /></li>
                  <li><EditableText text="Achieved the highest technical presentation score (56/60) from the judging panel." /></li>
                </ul>
              </div>

              <div>
                <h4 className="text-[11px] font-bold text-[#000000]"><EditableText text="Somaliland Tech Expo 2025 — Innovation Showcase Winner" /></h4>
                <ul className="list-disc pl-4 mt-1 text-[11px] text-[#1f2937] space-y-1 leading-[1.5]">
                  <li><EditableText text="Selected to showcase an innovative technology solution addressing practical operational challenges." /></li>
                  <li><EditableText text="Demonstrated how digital solutions can improve efficiency and community services." /></li>
                </ul>
              </div>
            </div>
          </section>

          {/* CORE COMPETENCIES */}
          <section className="flex-1">
            <SectionHeader title="Core Competencies" icon={<ExpertiseIcon />} />
            <div className="grid grid-cols-2 gap-x-8 gap-y-3 text-[11px] text-[#1f2937] leading-[1.6] mt-4">
              <div>
                <span className="font-bold text-[#000000] block mb-0.5"><EditableText text="IT & Technical Support" /></span> 
                <EditableText text="Help Desk Support, Hardware Troubleshooting, Software Installation, User Support, IT Asset Management, Technical Documentation." />
              </div>
              <div>
                <span className="font-bold text-[#000000] block mb-0.5"><EditableText text="Systems Administration" /></span> 
                <EditableText text="Windows Administration, Microsoft Office, Microsoft 365, User Account Management, Antivirus & Security Updates." />
              </div>
              <div>
                <span className="font-bold text-[#000000] block mb-0.5"><EditableText text="Networking & Infrastructure" /></span> 
                <EditableText text="TCP/IP, LAN/WAN, DNS, DHCP, Routers, Switches, Wi-Fi Troubleshooting, VPN Configuration." />
              </div>
              <div>
                <span className="font-bold text-[#000000] block mb-0.5"><EditableText text="Software & Development" /></span> 
                <EditableText text="ERP Systems, Odoo ERP, Database Fundamentals, Flutter & Dart, Python, React, Next.js, Firebase." />
              </div>
            </div>
          </section>

        </div>
      </div>

      {/* =========================================
          PAGE 2 (Exact A4 Dimensions)
          ========================================= */}
      <div className="w-[210mm] h-[297mm] bg-[#ffffff] shadow-2xl print:shadow-none p-[15mm] box-border relative print-page flex flex-col overflow-hidden">
        <div className="flex-1 flex flex-col gap-6">
          
          {/* PROFESSIONAL EXPERIENCE */}
          <section>
            <SectionHeader title="Professional Experience" icon={<WorkIcon />} />
            <div className="mt-5 space-y-6">
              
              <TimelineItem 
                date="2022 - Present" title="IT Support Specialist / Systems Administrator" subtitle="Self-Employed / Freelance" 
                bullets={[
                  "Provided first-line and second-line technical support for hardware, software, operating systems, and user issues.",
                  "Installed, configured, and maintained Windows computers and business technology equipment.",
                  "Supported Microsoft Office applications, Microsoft 365 tools, email systems, and productivity solutions.",
                  "Installed and maintained printers, scanners, and peripheral devices.",
                  "Diagnosed and resolved network connectivity issues including LAN, Wi-Fi, routers, and switches.",
                  "Assisted with software installation, updates, antivirus protection, and system security practices.",
                  "Maintained IT documentation, asset records, and troubleshooting procedures.",
                  "Provided technical guidance and user training to improve technology adoption."
                ]}
              />

              <TimelineItem 
                date="2023 - Present" title="Founder & ERP System Administrator" subtitle="Hantikaab ERP" 
                bullets={[
                  "Supported ERP and business management systems.",
                  "Performed preventive maintenance to reduce downtime and improve reliability.",
                  "Designed and developed a business management solution supporting sales, inventory, invoices, reporting, and operational workflows.",
                  "Implemented digital tools to improve business efficiency and data management."
                ]}
              />

            </div>
          </section>

          {/* PROJECTS & DIGITAL SOLUTIONS */}
          <section>
            <SectionHeader title="Projects & Digital Solutions" icon={<SkillsIcon />} />
            <div className="mt-4 space-y-3">
              <div>
                <h4 className="text-[11px] font-bold text-[#000000]"><EditableText text="ArdayKaab — Educational Technology Platform" /></h4>
                <p className="text-[11px] text-[#1f2937] leading-[1.5] mt-0.5"><EditableText text="Developed a learning-focused digital platform supporting students through educational resources and technology solutions." /></p>
              </div>
              <div>
                <h4 className="text-[11px] font-bold text-[#000000]"><EditableText text="GuriUp — Real Estate & Hospitality Platform" /></h4>
                <p className="text-[11px] text-[#1f2937] leading-[1.5] mt-0.5"><EditableText text="Designed a digital platform supporting property discovery, accommodation services, and management workflows." /></p>
              </div>
            </div>
          </section>

          {/* EDUCATION & CERTIFICATIONS */}
          <div className="grid grid-cols-2 gap-8 flex-1">
            
            <section>
              <SectionHeader title="Education" icon={<EducationIcon />} />
              <div className="mt-4 space-y-4">
                <div>
                  <h4 className="text-[11px] font-bold text-[#000000] leading-tight uppercase"><EditableText text="Bachelor of Software Engineering" /></h4>
                  <div className="text-[11px] text-[#6b7280] italic mt-0.5"><EditableText text="Golis University | Graduated: 2026" /></div>
                </div>
                <div>
                  <h4 className="text-[11px] font-bold text-[#000000] leading-tight uppercase"><EditableText text="Information Tech & Computer Science Studies" /></h4>
                  <div className="text-[11px] text-[#6b7280] italic mt-0.5"><EditableText text="Tisqaad College | 2020 – 2022" /></div>
                </div>
                <div>
                  <h4 className="text-[11px] font-bold text-[#000000] leading-tight uppercase"><EditableText text="Computer Fundamentals & MS Office" /></h4>
                  <div className="text-[11px] text-[#6b7280] italic mt-0.5"><EditableText text="Tisqaad College | Certificate" /></div>
                </div>
              </div>
            </section>

            <section>
              <SectionHeader title="Professional Certifications" icon={<AchievementsIcon />} />
              <div className="mt-4 space-y-5">
                <div>
                  <h4 className="text-[11px] font-bold text-[#000000] leading-tight"><EditableText text="Microsoft IT Support Professional Certificate" /></h4>
                  <div className="text-[10px] text-[#005587] font-bold mt-0.5 mb-1"><EditableText text="Microsoft" /></div>
                  <p className="text-[10.5px] text-[#1f2937] leading-[1.5]"><EditableText text="Skills covered: IT troubleshooting, Windows support, Hardware and software maintenance, Networking fundamentals, Technical support operations." /></p>
                </div>
                <div>
                  <h4 className="text-[11px] font-bold text-[#000000] leading-tight"><EditableText text="Google Cybersecurity Professional Certificate" /></h4>
                  <div className="text-[10px] text-[#005587] font-bold mt-0.5 mb-1"><EditableText text="Google" /></div>
                  <p className="text-[10.5px] text-[#1f2937] leading-[1.5]"><EditableText text="Skills covered: Cybersecurity fundamentals, Network security concepts, Risk management, Security operations, Data protection practices." /></p>
                </div>
              </div>
            </section>

          </div>

          {/* BOTTOM ROW: LANGUAGES & REFERENCES */}
          <div className="grid grid-cols-2 gap-8 border-t border-gray-300 pt-5">
            <section>
              <h3 className="text-xs font-bold tracking-[0.15em] uppercase text-[#005587] mb-3"><EditableText text="Languages" /></h3>
              <div className="space-y-1.5 text-[11px] text-[#1f2937]">
                <div className="flex justify-between items-center pr-10">
                  <span className="font-semibold"><EditableText text="Somali :" /></span> <span className="text-[#6b7280] italic"><EditableText text="(Native)" /></span>
                </div>
                <div className="flex justify-between items-center pr-10">
                  <span className="font-semibold"><EditableText text="English :" /></span> <span className="text-[#6b7280] italic"><EditableText text="(Professional Working)" /></span>
                </div>
                <div className="flex justify-between items-center pr-10">
                  <span className="font-semibold"><EditableText text="Arabic :" /></span> <span className="text-[#6b7280] italic"><EditableText text="(Basic)" /></span>
                </div>
              </div>
            </section>

            <section>
              <h3 className="text-xs font-bold tracking-[0.15em] uppercase text-[#005587] mb-3"><EditableText text="References" /></h3>
              <div className="text-[11px] text-[#1f2937] italic">
                <EditableText text="Professional references are available upon request." />
              </div>
            </section>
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

// --- Helper Components ---

function SectionHeader({ title, icon }: SectionHeaderProps) {
  return (
    <div className="flex items-center gap-2 border-b border-[#005587] pb-1.5">
      <div className="text-[#005587] w-4 h-4 flex justify-center items-center shrink-0">
        {icon}
      </div>
      <h3 className="text-sm font-bold tracking-[0.15em] uppercase text-[#005587]">
        <EditableText text={title} />
      </h3>
    </div>
  );
}

function TimelineItem({ date, title, subtitle, bullets }: TimelineItemProps) {
  return (
    <div className="flex gap-4">
      <div className="w-[100px] shrink-0 border-t-2 border-[#005587] pt-1">
        <span className="text-[10.5px] tracking-wide text-[#005587] font-bold"><EditableText text={date} /></span>
      </div>
      <div className="flex-1">
        <div className="mb-2 leading-tight block border-b border-gray-200 pb-1.5">
          <h3 className="inline text-[12px] font-bold tracking-wide text-[#000000] uppercase">
            <EditableText text={title} as="span" />
          </h3>
          {subtitle && (
            <span className="inline text-[11px] text-[#6b7280] italic ml-1.5 whitespace-nowrap">
              - <EditableText text={subtitle} as="span" />
            </span>
          )}
        </div>
        {bullets && (
          <ul className="list-disc pl-4 text-[11px] leading-[1.65] text-[#1f2937] text-left font-normal space-y-1">
            {bullets.map((bullet, idx) => (
              <li key={idx}><EditableText text={bullet} /></li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

// --- Thin Minimalist SVG Icons ---
const baseStroke = "fill-none stroke-current stroke-[1.5px] strokeLinecap-round strokeLinejoin-round";

const ProfileIcon = ({ className = "w-full h-full" }) => <svg className={`${className} ${baseStroke}`} viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>;
const EducationIcon = ({ className = "w-full h-full" }) => <svg className={`${className} ${baseStroke}`} viewBox="0 0 24 24"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>;
const ExpertiseIcon = ({ className = "w-full h-full" }) => <svg className={`${className} ${baseStroke}`} viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>;
const WorkIcon = ({ className = "w-full h-full" }) => <svg className={`${className} ${baseStroke}`} viewBox="0 0 24 24"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v16"/></svg>;
const SkillsIcon = ({ className = "w-full h-full" }) => <svg className={`${className} ${baseStroke}`} viewBox="0 0 24 24"><path d="M12 22v-5m-4 5v-3m8 3v-7m-8-8H4m16 0h-4M6 10v4m12-4v4m-8-2h4"/></svg>;
const AchievementsIcon = ({ className = "w-full h-full" }) => <svg className={`${className} ${baseStroke}`} viewBox="0 0 24 24"><path d="M8 21h8M12 17v4M7 4h10M4 4h16v3a4 4 0 01-4 4H8a4 4 0 01-4-4V4z"/></svg>;

// --- Header Contact Icons ---
const MapPinIcon = ({ className = "w-full h-full" }) => <svg className={`${className} ${baseStroke}`} viewBox="0 0 24 24"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>;
const PhoneIcon = ({ className = "w-full h-full" }) => <svg className={`${className} ${baseStroke}`} viewBox="0 0 24 24"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z"/></svg>;
const MailIcon = ({ className = "w-full h-full" }) => <svg className={`${className} ${baseStroke}`} viewBox="0 0 24 24"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><path d="M22 6l-10 7L2 6"/></svg>;
const GlobeIcon = ({ className = "w-full h-full" }) => <svg className={`${className} ${baseStroke}`} viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/><path d="M2 12h20"/></svg>;