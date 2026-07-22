import React, { useState, useRef } from 'react';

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

export default function MubarikCVTwoPagesSelectableFinal() {
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const url = URL.createObjectURL(e.target.files[0]);
      setImageSrc(url);
    }
  };

  const handleDownloadPDF = () => {
    // Native print dialog ensures 100% selectable text in the resulting PDF.
    window.print();
  };

  return (
    <div className="min-h-screen bg-[#e5e7eb] py-10 print:py-0 print:bg-white text-[#1a1a1a] font-sans font-light flex flex-col items-center gap-10 print:gap-0">
      
      {/* Floating Download Button (Hidden in PDF) */}
      <button 
        onClick={handleDownloadPDF}
        className="fixed top-6 right-6 bg-[#000000] hover:bg-[#1f2937] text-[#ffffff] font-bold py-3 px-6 rounded shadow-lg print:hidden z-50 flex items-center gap-2 transition-all uppercase tracking-widest text-[10px]"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
        Save as PDF (Selectable Text)
      </button>

      {/* =========================================
          PAGE 1 (Exact A4 Dimensions) 
          ========================================= */}
      <div className="w-[210mm] h-[297mm] bg-[#ffffff] shadow-2xl print:shadow-none p-[10mm] box-border relative print-page overflow-hidden">
        <div className="border border-[#000000] w-full h-full flex flex-col">
          
          {/* HEADER ROW */}
          <div className="flex border-b border-[#000000] shrink-0 h-[140px]">
            {/* Left Header - Avatar Metadata */}
            <div className="w-[35%] border-r border-[#000000] p-6 flex items-center justify-center gap-3">
              <div 
                className="w-[85px] h-[85px] bg-[#e5e7eb] overflow-hidden shrink-0 relative cursor-pointer group border-2 border-[#000000]"
                onClick={() => fileInputRef.current?.click()}
              >
                {imageSrc ? (
                  <img src={imageSrc} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <svg className="w-full h-full text-[#9ca3af] grayscale" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                  </svg>
                )}
                <div className="absolute inset-0 bg-[#000000]/60 hidden group-hover:flex items-center justify-center text-[#ffffff] text-[10px] font-bold text-center p-1 transition-all print:hidden">
                  Upload Photo
                </div>
                <input type="file" ref={fileInputRef} onChange={handleImageChange} className="hidden" accept="image/*" />
              </div>
            </div>
            {/* Right Header - Name & Title */}
            <div className="w-[65%] p-6 flex flex-col justify-center">
              <EditableText as="h1" className="text-3xl font-bold tracking-[0.2em] uppercase mb-1.5" text="Mubarik Osman Abdi" />
              <EditableText as="h2" className="text-[9px] font-bold tracking-[0.25em] text-[#6b7280] uppercase leading-relaxed" text="IT Support Officer | Systems Administrator | ERP & Odoo Specialist | Software Engineer | Microsoft IT Support Professional" />
            </div>
          </div>

          {/* CONTENT ROW - PAGE 1 */}
          <div className="flex flex-1 overflow-hidden">
            
            {/* LEFT COLUMN PAGE 1 (Ends at Contact) */}
            <div className="w-[35%] border-r border-[#000000] flex flex-col">
              <div className="p-5 border-b border-[#000000]">
                <SectionHeader title="Profile" icon={<ProfileIcon />} />
                <div className="text-[11px] leading-[1.65] text-left text-[#1f2937] mt-4 font-normal space-y-2">
                  <p><EditableText text="Results-oriented IT Support Officer and Software Engineer with 3+ years of experience in technical support, ERP administration, systems maintenance, and enterprise IT solutions." /></p>
                  <p><EditableText text="Highly skilled in hardware/software troubleshooting, managing user accounts, administering databases (Odoo ERP), maintaining network connectivity, and enforcing cybersecurity best practices across business environments." /></p>
                  <p><EditableText text="Founder and Lead Developer of Hantikaab ERP, architecting a complete business management system spanning HR, Payroll, CRM, Accounting, and Inventory." /></p>
                  <p><EditableText text="Certified in Microsoft IT Support and Google Cybersecurity with practical expertise in Windows/Linux administration, Microsoft 365, networking, and business process automation." /></p>
                </div>
              </div>

              <div className="p-5 border-b border-[#000000]">
                <SectionHeader title="Contact" icon={<ContactIcon />} />
                <div className="text-[11px] space-y-4 mt-5 text-[#1f2937] font-normal">
                  <div className="flex items-center gap-3">
                    <PhoneIcon className="w-4 h-4 shrink-0" /> <EditableText text="+252 65 3227084" />
                  </div>
                  <div className="flex items-center gap-3">
                    <MailIcon className="w-4 h-4 shrink-0" /> <EditableText text="zamaier372@gmail.com" />
                  </div>
                  <div className="flex items-center gap-3">
                    <GlobeIcon className="w-4 h-4 shrink-0" /> <EditableText text="https://mubarikosman.com" />
                  </div>
                  <div className="flex items-center gap-3">
                    <LinkedinIcon className="w-4 h-4 shrink-0" /> <EditableText className="break-all" text="linkedin.com/in/mubarik-osman-abdi-5616712a3/" />
                  </div>
                </div>
              </div>

              <div className="p-5 flex-1 bg-[#f9fafb]">
                <SectionHeader title="Language" icon={<LanguageIcon />} />
                <div className="mt-5 space-y-4 text-[11px] text-[#1f2937]">
                  <div className="flex justify-between items-center pr-4">
                    <span className="font-normal"><EditableText text="Somali :" /></span> <span className="text-[#6b7280] italic"><EditableText text="(Native)" /></span>
                  </div>
                  <div className="flex justify-between items-center pr-4">
                    <span className="font-normal"><EditableText text="English :" /></span> <span className="text-[#6b7280] italic"><EditableText text="(Fluent)" /></span>
                  </div>
                  <div className="flex justify-between items-center pr-4">
                    <span className="font-normal"><EditableText text="Arabic :" /></span> <span className="text-[#6b7280] italic"><EditableText text="(Basic)" /></span>
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN PAGE 1 (Professional Experience ONLY) */}
            <div className="w-[65%] flex flex-col p-6">
              <SectionHeader title="Professional Experience" icon={<WorkIcon />} />
              <div className="mt-5 space-y-5">
                
                <TimelineItem 
                  date="2023 - Present" title="Founder & ERP System Administrator" subtitle="Hantikaab ERP" 
                  description="Designed, deployed, and maintained a cloud-based ERP platform supporting modern business operations. Responsibilities:"
                  bullets={[
                    "Configured ERP users and role-based permissions.",
                    "Supported HR, Payroll, CRM, Inventory, Procurement, and Accounting modules.",
                    "Maintained ERP databases and system performance.",
                    "Generated operational and management reports.",
                    "Performed software updates and troubleshooting.",
                    "Implemented backup and recovery procedures.",
                    "Provided end-user support and technical assistance.",
                    "Documented technical procedures and system configurations.",
                    "Optimized database queries and minimized redundant reads to reduce system latency.",
                    "Designed automated workflows for invoice generation and procurement approvals.",
                    "Conducted technical training sessions for department heads on ERP utilization."
                  ]}
                />
                
                <TimelineItem 
                  date="2022 - Present" title="IT Support & Software Engineer" subtitle="Self-Employed / Freelance" 
                  description="Provided IT support, software implementation, and enterprise application development for clients. Responsibilities:"
                  bullets={[
                    "Installed and configured Windows operating systems.",
                    "Diagnosed hardware and software faults.",
                    "Configured printers, scanners, and office devices.",
                    "Supported Microsoft Office and Microsoft 365 users.",
                    "Assisted with network connectivity and internet troubleshooting.",
                    "Managed databases and application deployments.",
                    "Provided remote and on-site technical support.",
                    "Maintained technical documentation and user guides.",
                   "Deployed robust endpoint protection and managed organizational antivirus protocols.",
                    "Established secure VPN connections and optimized local area networks (LAN/WAN)."
                  ]}
                />

              </div>
            </div>

          </div>
        </div>
      </div>

      {/* =========================================
          PAGE 2 (Exact A4 Dimensions)
          ========================================= */}
      <div className="w-[210mm] h-[297mm] bg-[#ffffff] shadow-2xl print:shadow-none p-[10mm] box-border relative print-page overflow-hidden">
        <div className="border border-[#000000] w-full h-full flex">
          
          {/* LEFT COLUMN PAGE 2 */}
          <div className="w-[35%] border-r border-[#000000] flex flex-col">
            
            <div className="p-5 border-b border-[#000000]">
              <SectionHeader title="Core Competencies" icon={<ExpertiseIcon />} />
              <div className="mt-5 space-y-3.5">
                <div>
                  <h3 className="text-[10px] font-bold uppercase mb-1 text-[#000000]"><EditableText text="IT Support" /></h3>
                  <ul className="text-[9px] space-y-[3px] text-[#1f2937] font-normal list-disc pl-4">
                    <li><EditableText text="End User Technical Support" /></li>
                    <li><EditableText text="Help Desk Operations" /></li>
                    <li><EditableText text="Hardware Install & Troubleshoot" /></li>
                    <li><EditableText text="Software Install & Config" /></li>
                    <li><EditableText text="Windows Administration" /></li>
                    <li><EditableText text="Microsoft Office & 365 Support" /></li>
                    <li><EditableText text="Printer & Peripheral Support" /></li>
                    <li><EditableText text="Email Configuration" /></li>
                    <li><EditableText text="User Account & Password Mgmt" /></li>
                    <li><EditableText text="Remote Technical Support" /></li>
                  </ul>
                </div>
                
                <div>
                  <h3 className="text-[10px] font-bold uppercase mb-1 text-[#000000]"><EditableText text="Systems Administration" /></h3>
                  <ul className="text-[9px] space-y-[3px] text-[#1f2937] font-normal list-disc pl-4">
                    <li><EditableText text="Windows Desktop & Linux Admin" /></li>
                    <li><EditableText text="User & Permission Management" /></li>
                    <li><EditableText text="System Monitoring & Updates" /></li>
                    <li><EditableText text="Backup & Recovery" /></li>
                    <li><EditableText text="Shared Drives & Cloud Services" /></li>
                    <li><EditableText text="Technical Documentation" /></li>
                  </ul>
                </div>

                <div>
                  <h3 className="text-[10px] font-bold uppercase mb-1 text-[#000000]"><EditableText text="ERP & HR Systems" /></h3>
                  <ul className="text-[9px] space-y-[3px] text-[#1f2937] font-normal list-disc pl-4">
                    <li><EditableText text="Odoo ERP Administration" /></li>
                    <li><EditableText text="ERP Configuration & Access Mgmt" /></li>
                    <li><EditableText text="HR, Payroll & CRM Support" /></li>
                    <li><EditableText text="Inventory & Procurement" /></li>
                    <li><EditableText text="Reporting, Analytics & DB Admin" /></li>
                  </ul>
                </div>

                <div>
                  <h3 className="text-[10px] font-bold uppercase mb-1 text-[#000000]"><EditableText text="Networking" /></h3>
                  <ul className="text-[9px] space-y-[3px] text-[#1f2937] font-normal list-disc pl-4">
                    <li><EditableText text="TCP/IP, DNS, DHCP, VPN" /></li>
                    <li><EditableText text="LAN/WAN & Wi-Fi Configuration" /></li>
                    <li><EditableText text="Network Troubleshooting" /></li>
                    <li><EditableText text="Router Config & Security" /></li>
                  </ul>
                </div>

                <div>
                  <h3 className="text-[10px] font-bold uppercase mb-1 text-[#000000]"><EditableText text="Cybersecurity" /></h3>
                  <ul className="text-[9px] space-y-[3px] text-[#1f2937] font-normal list-disc pl-4">
                    <li><EditableText text="Endpoint Protection & Antivirus" /></li>
                    <li><EditableText text="Information Security & Data Protection" /></li>
                    <li><EditableText text="Risk Assessment & Disaster Recovery" /></li>
                    <li><EditableText text="Security Best Practices" /></li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="p-5 border-b border-[#000000]">
              <SectionHeader title="Software Dev" icon={<SkillsIcon />} />
              <div className="flex flex-wrap gap-1 text-[9px] text-[#1f2937] mt-4">
                {['Flutter', 'Dart', 'Python', 'PHP', 'JavaScript', 'TypeScript', 'React', 'Next.js', 'Firebase', 'REST APIs', 'Git & GitHub', 'SQL', 'PostgreSQL', 'MySQL'].map((tech, i) => (
                    <span key={i} className="bg-[#f3f4f6] border border-[#d1d5db] px-1.5 py-0.5 rounded"><EditableText text={tech} /></span>
                ))}
              </div>
            </div>

            <div className="p-5 flex-1 bg-[#f9fafb]">
                <SectionHeader title="Reference" icon={<InterestsIcon />} />
                <div className="mt-5 text-[11px] text-[#1f2937] italic pb-4">
                  <EditableText text="Available upon request." />
                </div>
              </div>

          </div>

          {/* RIGHT COLUMN PAGE 2 */}
          <div className="w-[65%] flex flex-col">
            
            <div className="p-6 border-b border-[#000000]">
              <SectionHeader title="Education" icon={<EducationIcon />} />
              <div className="mt-5 space-y-5">
                <TimelineItem date="2022 - Present" title="Bachelor of Software Engineering (BSE)" subtitle="Golis University" />
                <TimelineItem date="2020 - 2022" title="Diploma in Information Technology & Computer Science" subtitle="Tisqaad College" />
                <TimelineItem date="2019 - 2022" title="High School Certificate" subtitle="Hamdan High School" />
                <TimelineItem date="2017 - 2018" title="Certificate in Computer Fundamentals & Microsoft Applications" subtitle="Tisqaad College" />
              </div>
            </div>

            <div className="p-6 border-b border-[#000000]">
              <SectionHeader title="Professional Certifications" icon={<AchievementsIcon />} />
              <div className="mt-5 space-y-5">
                <TimelineItem 
                  date="Credential" title="Microsoft IT Support Professional Certificate" subtitle="Microsoft" 
                  description="Skills validated:"
                  bullets={[
                    "Windows Administration & Microsoft 365",
                    "Active Directory Fundamentals & Networking",
                    "Device Management & Help Desk Operations"
                  ]}
                />
                <TimelineItem 
                  date="Credential" title="Google Cybersecurity Professional Certificate" subtitle="Google" 
                  description="Skills validated:"
                  bullets={[
                    "Linux, SQL, and Python",
                    "Network Security & Security Operations",
                    "SIEM & Incident Response"
                  ]}
                />
              </div>
            </div>

            <div className="p-6 border-b border-[#000000]">
              <SectionHeader title="Technical Tools" icon={<SkillsIcon />} />
              <div className="mt-5 grid grid-cols-2 gap-y-4 gap-x-4 text-[11px] text-[#1f2937]">
                <div>
                  <h4 className="font-bold uppercase mb-0.5 text-[#000000]"><EditableText text="Operating Systems" /></h4>
                  <p><EditableText text="Windows 10/11, Linux (Ubuntu)" /></p>
                </div>
                <div>
                  <h4 className="font-bold uppercase mb-0.5 text-[#000000]"><EditableText text="Microsoft Tech" /></h4>
                  <p><EditableText text="Microsoft Office, 365, Outlook" /></p>
                </div>
                <div>
                  <h4 className="font-bold uppercase mb-0.5 text-[#000000]"><EditableText text="ERP Systems" /></h4>
                  <p><EditableText text="Odoo ERP, Hantikaab ERP" /></p>
                </div>
                <div>
                  <h4 className="font-bold uppercase mb-0.5 text-[#000000]"><EditableText text="Databases" /></h4>
                  <p><EditableText text="PostgreSQL, MySQL, Firebase" /></p>
                </div>
              </div>
            </div>

            <div className="p-6 flex-1">
              <SectionHeader title="Personal Attributes" icon={<ProfileIcon />} />
              <ul className="text-[11px] grid grid-cols-2 gap-y-2.5 gap-x-4 mt-5 text-[#1f2937] font-normal list-disc pl-4">
                <li><EditableText text="Strong analytical & problem-solving" /></li>
                <li><EditableText text="Excellent communication skills" /></li>
                <li><EditableText text="Customer-focused approach" /></li>
                <li><EditableText text="High integrity & confidentiality" /></li>
                <li><EditableText text="Strong documentation skills" /></li>
                <li><EditableText text="Ability to prioritize multiple tasks" /></li>
              </ul>
            </div>

          </div>
        </div>
      </div>

      {/* Critical CSS for PERFECT native A4 printing without browser margins */}
      <style dangerouslySetInnerHTML={{__html: `
        @media print {
          /* Force colors to print exactly as seen */
          body { 
            -webkit-print-color-adjust: exact !important; 
            print-color-adjust: exact !important; 
            background: white !important;
            margin: 0 !important;
            padding: 0 !important;
          }
          /* Strictly enforce A4 size and remove browser headers/footers */
          @page { 
            size: A4 portrait !important; 
            margin: 0mm !important; 
          }
          /* Force page breaks between our defined page containers */
          .print-page { 
            page-break-after: always; 
            page-break-inside: avoid;
            box-shadow: none !important; 
            margin: 0 !important;
          }
          /* Remove interactive outlines */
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

function SectionHeader({ title, subtitle, icon }: SectionHeaderProps & { subtitle?: string }) {
  return (
    <div className="flex justify-between items-end border-b border-[#000000] pb-1.5">
      <h2 className="text-[12px] font-bold tracking-[0.2em] uppercase flex items-center gap-2 text-[#000000]">
        <EditableText text={title} /> <span className="text-[9px] font-normal tracking-normal text-[#6b7280]">{subtitle && <EditableText text={subtitle} />}</span>
      </h2>
      <div className="text-[#1f2937] w-4 h-4 flex justify-center items-center shrink-0">
        {icon}
      </div>
    </div>
  );
}

function TimelineItem({ date, title, subtitle, description, bullets }: TimelineItemProps) {
  return (
    <div className="flex gap-4">
      <div className="w-[95px] shrink-0 border-b border-[#000000] h-fit pb-1 pt-0.5">
        <span className="text-xs tracking-wide text-[#374151] font-normal"><EditableText text={date} /></span>
      </div>
      <div>
        <div className="mb-1.5 leading-tight block">
          <h3 className="inline text-xs font-bold tracking-wide text-[#000000] uppercase">
            <EditableText text={title} as="span" />
          </h3>
          {subtitle && (
            <span className="inline text-[11px] text-[#6b7280] italic ml-1.5 whitespace-nowrap">
              - <EditableText text={subtitle} as="span" />
            </span>
          )}
        </div>
        {description && <p className="text-[11px] leading-relaxed text-[#1f2937] text-left font-normal mb-1.5"><EditableText text={description} /></p>}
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
const baseStroke = "fill-none stroke-current stroke-[1.2px] strokeLinecap-round strokeLinejoin-round";

const ProfileIcon = ({ className = "w-full h-full" }) => <svg className={`${className} ${baseStroke}`} viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>;
const EducationIcon = ({ className = "w-full h-full" }) => <svg className={`${className} ${baseStroke}`} viewBox="0 0 24 24"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>;
const ExpertiseIcon = ({ className = "w-full h-full" }) => <svg className={`${className} ${baseStroke}`} viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>;
const WorkIcon = ({ className = "w-full h-full" }) => <svg className={`${className} ${baseStroke}`} viewBox="0 0 24 24"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v16"/></svg>;
const ContactIcon = ({ className = "w-full h-full" }) => <svg className={`${className} ${baseStroke}`} viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M16 8v5a3 3 0 006 0v-1a10 10 0 10-3.92 7.94"/><circle cx="12" cy="12" r="4"/></svg>;
const SkillsIcon = ({ className = "w-full h-full" }) => <svg className={`${className} ${baseStroke}`} viewBox="0 0 24 24"><path d="M12 22v-5m-4 5v-3m8 3v-7m-8-8H4m16 0h-4M6 10v4m12-4v4m-8-2h4"/></svg>;
const AchievementsIcon = ({ className = "w-full h-full" }) => <svg className={`${className} ${baseStroke}`} viewBox="0 0 24 24"><path d="M8 21h8M12 17v4M7 4h10M4 4h16v3a4 4 0 01-4 4H8a4 4 0 01-4-4V4z"/></svg>;
const InterestsIcon = ({ className = "w-full h-full" }) => <svg className={`${className} ${baseStroke}`} viewBox="0 0 24 24"><path d="M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.77-3.77a6 6 0 01-7.94 9.36l-7.53 7.53a1 1 0 01-1.42-1.42l7.53-7.53a6 6 0 019.36-7.94l-3.77 3.77a1 1 0 000 1.42z"/></svg>;
const LanguageIcon = ({ className = "w-full h-full" }) => <svg className={`${className} ${baseStroke}`} viewBox="0 0 24 24"><path d="M4 5h16M4 12h16M4 19h8M12 5l-8 14"/></svg>;

const PhoneIcon = ({ className = "w-full h-full" }) => <svg className={`${className} ${baseStroke}`} viewBox="0 0 24 24"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z"/></svg>;
const MailIcon = ({ className = "w-full h-full" }) => <svg className={`${className} ${baseStroke}`} viewBox="0 0 24 24"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><path d="M22 6l-10 7L2 6"/></svg>;
const GlobeIcon = ({ className = "w-full h-full" }) => <svg className={`${className} ${baseStroke}`} viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/><path d="M2 12h20"/></svg>;
const LinkedinIcon = ({ className = "w-full h-full" }) => <svg className={`${className} ${baseStroke}`} viewBox="0 0 24 24"><path d="M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6zM2 9h4v12H2z"/><circle cx="4" cy="4" r="2"/></svg>;