import React from 'react';

// --- Helper Components for Styling ---

const SectionHeaderLeft = ({ title }: { title: string }) => (
  <div className="border-y border-black py-2 mb-4 text-center">
    <h2 className="text-[10px] font-bold tracking-[0.2em] uppercase">{title}</h2>
  </div>
);

const SectionHeaderRight = ({ title }: { title: string }) => (
  <div className="border-y border-black py-2 mb-4">
    <h2 className="text-[11px] font-bold tracking-[0.2em] uppercase">{title}</h2>
  </div>
);

const DottedSkill = ({ name, score, max = 15 }: { name: string, score: number, max?: number }) => {
  return (
    <div className="mb-3 text-center">
      <h3 className="text-[9px] font-bold tracking-widest uppercase mb-1.5">{name}</h3>
      <div className="flex justify-center gap-1">
        {[...Array(max)].map((_, i) => (
          <span key={i} className={`text-[10px] leading-none ${i < score ? 'text-black' : 'text-gray-300'}`}>
            ●
          </span>
        ))}
      </div>
    </div>
  );
};

export default function CV7() {
  return (
    <div className="min-h-screen bg-gray-200 py-10 print:bg-white print:py-0 text-[#2b2b2b] font-sans font-medium">
      
      {/* PAGE 1 */}
      <div className="w-[210mm] h-[297mm] bg-white mx-auto shadow-2xl print:shadow-none mb-10 print:mb-0 p-[12mm] box-border relative flex gap-8">
        
        {/* LEFT COLUMN */}
        <div className="w-[30%] flex flex-col pt-4">
          
          {/* Monogram Logo */}
          <div className="flex justify-center mb-10">
            <div className="w-[90px] h-[90px] rounded-full border border-black flex items-center justify-center">
              <span className="text-2xl font-light tracking-widest text-black">M <span className="font-bold mx-1">|</span> O</span>
            </div>
          </div>

          {/* Education Section */}
          <div className="mb-8">
            <SectionHeaderLeft title="Education" />
            
            <div className="text-center mb-5">
              <h3 className="text-[9px] font-bold uppercase mb-0.5">Software Engineering</h3>
              <p className="text-[9px] text-gray-500 mb-0.5">Golis University</p>
              <p className="text-[8px] text-gray-400 italic">2026</p>
            </div>
            
            <div className="text-center">
              <h3 className="text-[9px] font-bold uppercase mb-0.5">Computer Science</h3>
              <p className="text-[9px] text-gray-500 mb-0.5">Tisqaad College</p>
              <p className="text-[8px] text-gray-400 italic">2024</p>
            </div>
          </div>

          {/* Pro Skills (First 5 of strictly 10 allowed core competencies) */}
          <div className="mb-8">
            <SectionHeaderLeft title="Pro. Skills" />
            <div className="mt-4">
              <DottedSkill name="UI/UX Design" score={12} />
              <DottedSkill name="Business Systems" score={14} />
              <DottedSkill name="Motion Graphics" score={10} />
              <DottedSkill name="Digital Marketing" score={11} />
              <DottedSkill name="Copywriting" score={11} />
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN */}
        <div className="w-[70%] pt-4 flex flex-col pr-4">
          
          {/* Header Info */}
          <div className="border-t border-black pt-4 mb-8">
            <h1 className="text-3xl font-bold tracking-[0.2em] uppercase mb-2">Mubarik Osman</h1>
            <h2 className="text-[10px] font-bold tracking-[0.2em] uppercase text-gray-600 mb-5">Software Engineer & Entrepreneur</h2>
            
            <div className="flex flex-col gap-2 text-[9px] text-gray-600">
              <div className="flex items-center gap-3">
                <LocationIcon /> <span>Hargeisa, Somalia</span>
              </div>
              <div className="flex items-center gap-3">
                <PhoneIcon /> <span>+252 XX XXXX XXX</span>
              </div>
              <div className="flex items-center gap-3">
                <MailIcon /> <span>mubarik@hiigsitech.com</span>
              </div>
            </div>
          </div>

          {/* Professional Statement */}
          <div className="mb-6">
            <SectionHeaderRight title="Professional Statement" />
            <p className="text-[9.5px] leading-relaxed text-justify text-gray-600">
              Highly adaptable Software Engineer, Full-Stack Developer, and Founder with a robust background in building scalable business management systems and innovative technology solutions. Proven expertise in directing the end-to-end lifecycle of custom software applications, from database architectures and UI/UX workflows to full-stack implementation and digital product launches. Committed to delivering functional, high-performance tools that address real-world challenges.
            </p>
          </div>

          {/* Work Experience */}
          <div className="mb-6 flex-1">
            <SectionHeaderRight title="Work Experience" />
            
            <div className="mt-4 space-y-6">
              
              <div className="flex gap-4">
                <div className="w-[60px] shrink-0 pt-0.5">
                  <p className="text-[8px] font-bold uppercase text-gray-800">Present</p>
                </div>
                <div>
                  <h3 className="text-[10px] font-bold uppercase mb-1">Founder & Lead Engineer / Hiigsi Tech</h3>
                  <p className="text-[9.5px] leading-relaxed text-justify text-gray-600">
                    Established and currently lead a digital solutions company. Direct the end-to-end development of custom software applications, oversee database architectures, manage UI/UX workflows, and execute full-stack implementations for various commercial projects and business systems.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="w-[60px] shrink-0 pt-0.5">
                  <p className="text-[8px] font-bold uppercase text-gray-800">2023-2024</p>
                </div>
                <div>
                  <h3 className="text-[10px] font-bold uppercase mb-1">Full-Stack Developer / Arday Caawiye</h3>
                  <p className="text-[9.5px] leading-relaxed text-justify text-gray-600">
                    Designed and architected a smart educational exam engine. Structured core curriculum assets and built dynamic testing algorithms to assist secondary students with automated examination preparation and scoring logic.
                  </p>
                </div>
              </div>

            </div>
          </div>

          {/* Hobbies & Interests */}
          <div>
             <SectionHeaderRight title="Hobbies & Interests" />
             <div className="flex items-center justify-start gap-8 mt-4 text-gray-800">
                <PoetryIcon />
                <CodeIcon />
                <DesignIcon />
                <BusinessIcon />
             </div>
          </div>

        </div>
      </div>

      {/* PAGE BREAK FOR PDF */}
      <div className="break-before-page"></div>

      {/* PAGE 2 */}
      <div className="w-[210mm] h-[297mm] bg-white mx-auto shadow-2xl print:shadow-none p-[12mm] box-border relative flex gap-8">
        
        {/* LEFT COLUMN */}
        <div className="w-[30%] flex flex-col pt-4">
          
          {/* Tech Skills (Remaining 5 of strictly 10 allowed core competencies) */}
          <div className="mb-8">
            <SectionHeaderLeft title="Tech. Skills" />
            <div className="mt-4">
              <DottedSkill name="Next.js & React" score={14} />
              <DottedSkill name="Flutter" score={13} />
              <DottedSkill name="Node.js" score={12} />
              <DottedSkill name="PHP & Laravel" score={13} />
              <DottedSkill name="Tailwind CSS" score={15} />
            </div>
          </div>

          {/* Certifications (Replacing Awards) */}
          <div className="mb-8">
            <SectionHeaderLeft title="Certifications" />
            
            <div className="text-center mb-5 mt-4">
              <h3 className="text-[9px] font-bold uppercase mb-0.5">Google Certified</h3>
              <p className="text-[8px] text-gray-500">Professional Certification</p>
            </div>
            <div className="text-center mb-5">
              <h3 className="text-[9px] font-bold uppercase mb-0.5">Microsoft Certified</h3>
              <p className="text-[8px] text-gray-500">Professional Certification</p>
            </div>
             <div className="text-center mb-5">
              <h3 className="text-[9px] font-bold uppercase mb-0.5">Meta Credentials</h3>
              <p className="text-[8px] text-gray-500">Professional Certification</p>
            </div>
            <div className="text-center">
              <h3 className="text-[9px] font-bold uppercase mb-0.5">Adobe Certified</h3>
              <p className="text-[8px] text-gray-500">Professional Certification</p>
            </div>
          </div>

          {/* Social */}
          <div className="mb-8">
            <SectionHeaderLeft title="Social" />
            <div className="flex flex-col items-center gap-5 mt-4 text-[8px] text-gray-500">
              <div className="flex flex-col items-center gap-1">
                <SocialLinkedIn />
                <span>linkedin.com/in/mubarikosman</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <SocialGithub />
                <span>github.com/mubarikosman</span>
              </div>
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN */}
        <div className="w-[70%] pt-4 flex flex-col pr-4">
          
          {/* Experience Continued */}
          <div className="mb-8 flex-1">
            <SectionHeaderRight title="Experience Continued" />
            
            <div className="mt-4 space-y-6">
              
              <div className="flex gap-4">
                <div className="w-[60px] shrink-0 pt-0.5">
                  <p className="text-[8px] font-bold uppercase text-gray-800">2025-2026</p>
                </div>
                <div>
                  <h3 className="text-[10px] font-bold uppercase mb-1">System Architect / Hantikaab</h3>
                  <p className="text-[9.5px] leading-relaxed text-justify text-gray-600">
                    Engineered an end-to-end business management, invoicing, and retail point-of-sale (POS) software application. Updated complex code logic, optimized database schemas, and implemented detailed reporting features for the invoicing system.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="w-[60px] shrink-0 pt-0.5">
                  <p className="text-[8px] font-bold uppercase text-gray-800">2025-2026</p>
                </div>
                <div>
                  <h3 className="text-[10px] font-bold uppercase mb-1">Frontend Engineer / TailorOS</h3>
                  <p className="text-[9.5px] leading-relaxed text-justify text-gray-600">
                    Designed and deployed a specialized business management application using Next.js. Built interactive frontend layouts, configured robust database structures, and established customized customer forms for the management platform.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="w-[60px] shrink-0 pt-0.5">
                  <p className="text-[8px] font-bold uppercase text-gray-800">2026</p>
                </div>
                <div>
                  <h3 className="text-[10px] font-bold uppercase mb-1">Full-Stack Developer / GuriUp</h3>
                  <p className="text-[9.5px] leading-relaxed text-justify text-gray-600">
                    Built a comprehensive property rental and hospitality application. Drafted system overviews, designed intuitive user interfaces, and structured promotional materials to support the successful launch of the booking platform.
                  </p>
                </div>
              </div>

            </div>
          </div>

          {/* References */}
          <div>
            <SectionHeaderRight title="References" />
            <div className="mt-6 flex justify-between px-4">
              
              <div className="text-center flex flex-col items-center">
                 <div className="w-8 h-8 rounded-full bg-gray-200 mb-2 overflow-hidden flex items-end justify-center">
                    <svg className="w-6 h-6 text-gray-400" fill="currentColor" viewBox="0 0 24 24"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>
                 </div>
                 <h3 className="text-[9px] font-bold uppercase">Available Upon Request</h3>
                 <p className="text-[8px] text-gray-500 mb-1">Professional Reference</p>
                 <p className="text-[8px] text-gray-400">---</p>
                 <p className="text-[8px] text-gray-600 mt-1">+252 XX XXXX XXX</p>
                 <p className="text-[8px] text-gray-600">reference@hiigsitech.com</p>
              </div>

              <div className="text-center flex flex-col items-center">
                 <div className="w-8 h-8 rounded-full bg-gray-200 mb-2 overflow-hidden flex items-end justify-center">
                    <svg className="w-6 h-6 text-gray-400" fill="currentColor" viewBox="0 0 24 24"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>
                 </div>
                 <h3 className="text-[9px] font-bold uppercase">Available Upon Request</h3>
                 <p className="text-[8px] text-gray-500 mb-1">Professional Reference</p>
                 <p className="text-[8px] text-gray-400">---</p>
                 <p className="text-[8px] text-gray-600 mt-1">+252 XX XXXX XXX</p>
                 <p className="text-[8px] text-gray-600">reference@hiigsitech.com</p>
              </div>

            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

// --- Small Thin SVG Icons ---

const iconStyle = "w-3 h-3 fill-none stroke-black stroke-[1.5px] strokeLinecap-round strokeLinejoin-round";

const LocationIcon = () => <svg className={iconStyle} viewBox="0 0 24 24"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>;
const PhoneIcon = () => <svg className={iconStyle} viewBox="0 0 24 24"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z"/></svg>;
const MailIcon = () => <svg className={iconStyle} viewBox="0 0 24 24"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><path d="M22 6l-10 7L2 6"/></svg>;

const SocialLinkedIn = () => <svg className="w-4 h-4 fill-none stroke-black stroke-[1.5px] strokeLinecap-round strokeLinejoin-round" viewBox="0 0 24 24"><path d="M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6zM2 9h4v12H2z"/><circle cx="4" cy="4" r="2"/></svg>;
const SocialGithub = () => <svg className="w-4 h-4 fill-none stroke-black stroke-[1.5px] strokeLinecap-round strokeLinejoin-round" viewBox="0 0 24 24"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 00-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0020 4.77 5.07 5.07 0 0019.91 1S18.73.65 16 2.48a13.38 13.38 0 00-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 005 4.77a5.44 5.44 0 00-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 009 18.13V22"/></svg>;

// Hobbies Icons tailored to profile context
const hobbyStyle = "w-5 h-5 fill-none stroke-black stroke-[1.5px] strokeLinecap-round strokeLinejoin-round";
const PoetryIcon = () => <svg className={hobbyStyle} viewBox="0 0 24 24"><path d="M2 3h6a4 4 0 014 4v14a3 3 0 00-3-3H2z"/><path d="M22 3h-6a4 4 0 00-4 4v14a3 3 0 013-3h7z"/></svg>;
const CodeIcon = () => <svg className={hobbyStyle} viewBox="0 0 24 24"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>;
const DesignIcon = () => <svg className={hobbyStyle} viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 000 20 14.5 14.5 0 000-20"/><path d="M2 12h20"/></svg>;
const BusinessIcon = () => <svg className={hobbyStyle} viewBox="0 0 24 24"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v16"/></svg>;