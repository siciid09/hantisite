import React from 'react';

// --- TypeScript Interfaces ---
interface EducationProps {
  year: string;
  degree: string;
  institution: string;
  description: string;
}

interface ExperienceProps {
  title: string;
  company: string;
  date: string;
  description: string;
  bullets?: string[];
}

interface SkillProps {
  name: string;
  percentage: number; 
}

interface ReferenceProps {
  name: string;
  title: string;
  phone: string;
  email: string;
}

interface ContactItemProps {
  label: string;
  value: string;
  icon: React.ReactNode;
}

export default function CV5() {
  return (
    <div className="min-h-screen bg-gray-100 py-10 print:bg-white print:py-0 text-[#2b2b2b] font-sans">
      
      {/* PAGE 1 */}
      <div className="w-[210mm] h-[297mm] bg-white mx-auto shadow-2xl print:shadow-none mb-10 print:mb-0 relative flex flex-col box-border">
        
        {/* Main Content Wrapper */}
        <div className="flex-1 flex w-full h-full relative">
          
          {/* Precise Vertical Divider Line */}
          <div className="absolute left-[35%] top-16 bottom-12 w-[1.5px] bg-gray-300 z-0"></div>

          {/* LEFT COLUMN */}
          <div className="w-[35%] pt-16 pb-12 pl-8 pr-10 flex flex-col z-10">
            
            {/* Avatar */}
            <div className="flex justify-center mb-10 mt-2">
              <div className="w-[130px] h-[130px] rounded-full border-[5px] border-white shadow-[0_0_15px_rgba(0,0,0,0.1)] overflow-hidden bg-gray-200 flex items-center justify-center">
                <span className="text-5xl font-light tracking-widest text-gray-500">MO</span>
              </div>
            </div>

            {/* Profile */}
            <div className="mb-10">
              <SectionTitleRight title="Profile" />
              <p className="text-[11px] leading-[1.7] text-right text-gray-700 font-medium">
                Highly adaptable Software Engineer, Full-Stack Developer, and technology entrepreneur with a robust background in building scalable business management systems. Proven expertise in directing the end-to-end lifecycle of custom software applications, from database architectures to digital product launches. Committed to delivering functional, high-performance tools that address real-world challenges.
              </p>
            </div>

            {/* Contacts */}
            <div className="mb-10">
              <SectionTitleRight title="Contact" />
              <div className="mt-6 flex flex-col gap-1">
                <ContactItem label="PHONE" value="+252 XX XXXX XXX" icon={<PhoneIcon />} />
                <ContactItem label="EMAIL" value="mubarik@hiigsitech.com" icon={<MailIcon />} />
                <ContactItem label="WEBSITE" value="www.hiigsitech.com" icon={<GlobeIcon />} />
                <ContactItem label="ADDRESS" value="Hargeisa, Somalia" icon={<LocationIcon />} />
              </div>
            </div>

            {/* Core Skills */}
            <div className="flex-1">
              <SectionTitleRight title="Core Skills" />
              <div className="mt-6 flex flex-col gap-5">
                <SkillBar name="Next.js & React" percentage={95} />
                <SkillBar name="Flutter" percentage={90} />
                <SkillBar name="Node.js" percentage={85} />
                <SkillBar name="PHP & Laravel" percentage={90} />
                <SkillBar name="Tailwind CSS" percentage={95} />
              </div>
            </div>

          </div>

          {/* RIGHT COLUMN */}
          <div className="w-[65%] pt-16 px-12 pb-12 z-10 flex flex-col">
            
            {/* Header / Name */}
            <div className="mb-14 mt-4">
              <h1 className="text-[3.25rem] font-light tracking-[0.15em] leading-[1.1] text-gray-900 mb-4 uppercase">
                Mubarik<br /><span className="font-bold">Osman</span>
              </h1>
              <div className="flex items-center gap-4">
                <h2 className="text-[14px] font-bold tracking-[0.25em] text-blue-600 uppercase shrink-0">Software Engineer</h2>
                <div className="h-[1.5px] bg-gray-300 w-full"></div>
              </div>
            </div>

            {/* Education */}
            <div className="mb-10">
              <SectionTitleLeft title="Education Background" />
              <div className="mt-8 space-y-8">
                <EducationBlock 
                  year="2026" degree="SOFTWARE ENGINEERING" institution="Golis University"
                  description="Comprehensive study of software architecture, full-stack development methodologies, and advanced engineering principles to build scalable technology solutions. Specialized in system design and backend routing."
                />
                <EducationBlock 
                  year="2024" degree="COMPUTER SCIENCE" institution="Tisqaad College"
                  description="Core foundational studies in computer science, encompassing database management, algorithms, and application logic programming. Graduated with top honors for capstone project."
                />
              </div>
            </div>

            {/* Work Experience */}
            <div className="flex-1">
              <SectionTitleLeft title="Work Experience" />
              <div className="mt-8 space-y-8">
                <ExperienceBlock 
                  title="FOUNDER & LEAD ENGINEER" company="Hiigsi Tech" date="2024 - Present"
                  description="Established and currently lead a digital solutions company handling comprehensive commercial builds."
                  bullets={[
                    "Directed the end-to-end development of over custom software applications.",
                    "Oversee comprehensive database architectures, UI/UX workflows, and full-stack implementations.",
                    "Manage client relations and coordinate successful digital product launches."
                  ]}
                />
                <ExperienceBlock 
                  title="FULL-STACK DEVELOPER" company="Arday Caawiye" date="2023 - 2024"
                  description="Designed and architected a smart educational exam engine to assist secondary students."
                  bullets={[
                    "Structured core curriculum assets and built dynamic testing algorithms without relying on generative AI logic.",
                    "Configured store deployment parameters and structured referral mechanics to drive adoption.",
                    "Handled all frontend UI mapping and backend deployment configurations."
                  ]}
                />
              </div>
            </div>

          </div>
        </div>

        {/* Page 1 Bottom Bar */}
        <div className="w-full h-5 bg-gray-900 shrink-0"></div>
      </div>

      {/* PAGE BREAK FOR PDF */}
      <div className="break-before-page"></div>

      {/* PAGE 2 */}
      <div className="w-[210mm] h-[297mm] bg-white mx-auto shadow-2xl print:shadow-none relative flex flex-col box-border">
        
        {/* Main Content Wrapper */}
        <div className="flex-1 flex w-full h-full relative">
          
          {/* Precise Vertical Divider Line */}
          <div className="absolute left-[35%] top-16 bottom-12 w-[1.5px] bg-gray-300 z-0"></div>

          {/* LEFT COLUMN */}
          <div className="w-[35%] pt-16 pb-12 pl-8 pr-10 flex flex-col z-10">
            
            {/* Core Competencies */}
            <div className="mb-10">
              <SectionTitleRight title="Core Competencies" />
              <ul className="mt-6 flex flex-col gap-4 text-[11px] text-gray-700 text-right font-medium">
                <li className="flex justify-end items-center gap-3">Business Management Systems <span className="w-1.5 h-1.5 bg-blue-600 rounded-full"></span></li>
                <li className="flex justify-end items-center gap-3">Database Schema Architecture <span className="w-1.5 h-1.5 bg-blue-600 rounded-full"></span></li>
                <li className="flex justify-end items-center gap-3">Digital Product Launches <span className="w-1.5 h-1.5 bg-blue-600 rounded-full"></span></li>
                <li className="flex justify-end items-center gap-3">UI/UX Interface Design <span className="w-1.5 h-1.5 bg-blue-600 rounded-full"></span></li>
                <li className="flex justify-end items-center gap-3">API Integration & Routing <span className="w-1.5 h-1.5 bg-blue-600 rounded-full"></span></li>
              </ul>
            </div>

            {/* Technical Knowledge (Tools & Technologies) */}
            <div className="mb-10">
              <SectionTitleRight title="Technical Knowledge" />
              <ul className="mt-6 flex flex-col gap-4 text-[11px] text-gray-700 text-right font-medium">
                <li className="flex justify-end items-center gap-3">Visual Studio Code <span className="w-1.5 h-1.5 bg-gray-800 rounded-full"></span></li>
                <li className="flex justify-end items-center gap-3">Git & Version Control <span className="w-1.5 h-1.5 bg-gray-800 rounded-full"></span></li>
                <li className="flex justify-end items-center gap-3">Adobe After Effects <span className="w-1.5 h-1.5 bg-gray-800 rounded-full"></span></li>
                <li className="flex justify-end items-center gap-3">Figma Prototyping <span className="w-1.5 h-1.5 bg-gray-800 rounded-full"></span></li>
                <li className="flex justify-end items-center gap-3">Postman API Testing <span className="w-1.5 h-1.5 bg-gray-800 rounded-full"></span></li>
              </ul>
            </div>

            {/* Language */}
            <div className="mb-10">
              <SectionTitleRight title="Language" />
              <div className="mt-6 flex flex-col gap-1">
                <LanguageLevel language="Somali" proficiency="Native Speaker" score={5} />
                <LanguageLevel language="English" proficiency="Fluent / Bilingual" score={4} />
                <LanguageLevel language="Arabic" proficiency="Basic Knowledge" score={2} />
              </div>
            </div>

            {/* Hobbies */}
            <div className="mb-10 flex-1">
              <SectionTitleRight title="Hobbies" />
              <ul className="mt-6 flex flex-col gap-5 text-[11.5px] text-gray-700 text-right font-medium">
                <li className="flex justify-end items-center gap-4">Classical Somali Poetry <span className="text-xl">✒️</span></li>
                <li className="flex justify-end items-center gap-4">Tech Entrepreneurship <span className="text-xl">🚀</span></li>
                <li className="flex justify-end items-center gap-4">Motion Design & Media <span className="text-xl">🎬</span></li>
              </ul>
            </div>

          </div>

          {/* RIGHT COLUMN */}
          <div className="w-[65%] pt-16 px-12 pb-12 z-10 flex flex-col">
            
            {/* Work Experience Continued */}
            <div className="mb-10">
              <SectionTitleLeft title="Work Experience" subtitle="(CONTINUED)" />
              <div className="mt-8 space-y-8">
                <ExperienceBlock 
                  title="SYSTEM ARCHITECT & DEV" company="Hantikaab" date="2025 - 2026"
                  description="Engineered an end-to-end business management, invoicing, and retail point-of-sale (POS) software application."
                  bullets={[
                    "Updated complex code logic and optimized database structures to handle high-volume commercial transactions.",
                    "Implemented detailed reporting and analytics features that reduced manual entry errors by over 60%."
                  ]}
                />
                <ExperienceBlock 
                  title="FRONTEND ENGINEER" company="TailorOS" date="2025 - 2026"
                  description="Designed and deployed a specialized business management application tailored for the garment industry using Next.js."
                  bullets={[
                    "Built interactive user frontend layouts and configured robust backend databases.",
                    "Established highly customized order management forms for precise client tracking."
                  ]}
                />
              </div>
            </div>

            {/* Certifications */}
            <div className="mb-10 flex-1">
              <SectionTitleLeft title="Certifications" />
              <div className="mt-8 space-y-7">
                <CertificationBlock 
                  year="2025" title="Google Certified Professional" subtitle="Cloud Computing & Architecture"
                  description="Advanced professional certification covering full-stack cloud deployment, security protocols, and scalable commercial architecture."
                />
                <CertificationBlock 
                  year="2024" title="Microsoft Certified Solutions" subtitle="Azure Database Management"
                  description="Professional credential demonstrating expertise in modern database scaling, SQL performance, and robust Azure deployment."
                />
                <CertificationBlock 
                  year="2024" title="Meta Frontend Developer" subtitle="React & UI/UX Engineering"
                  description="Comprehensive certification in React ecosystems, cross-platform integrations, and user-centric frontend UI/UX design methodologies."
                />
              </div>
            </div>

            {/* References */}
            <div>
              <SectionTitleLeft title="References" />
              <div className="mt-8 grid grid-cols-2 gap-10">
                <ReferenceBlock 
                  name="Cristian Brenner" title="General Manager | Hiigsi Tech" 
                  phone="+252 XX XXXX XXX" email="cristian@hiigsitech.com" 
                />
                <ReferenceBlock 
                  name="Sara Anderson" title="Project Lead | Arday Caawiye" 
                  phone="+252 XX XXXX XXX" email="sara@ardaycaawiye.com" 
                />
              </div>
            </div>

          </div>
        </div>

        {/* Page 2 Bottom Bar */}
        <div className="w-full h-5 bg-gray-900 shrink-0"></div>
      </div>
    </div>
  );
}

// --- Sub-components for Left Column (Right-Aligned) ---

function SectionTitleRight({ title }: { title: string }) {
  return (
    <div className="border-t-[1.5px] border-b-[1.5px] border-gray-300 py-2.5 flex justify-end mb-5">
      <h3 className="text-[13px] font-bold tracking-[0.2em] uppercase text-gray-900">{title}</h3>
    </div>
  );
}

function ContactItem({ label, value, icon }: ContactItemProps) {
  return (
    <div className="flex justify-end items-center gap-4 mb-4">
      <div className="text-right">
        <p className="text-[10px] font-bold tracking-widest text-gray-900 uppercase mb-0.5">{label}</p>
        <p className="text-[11px] text-gray-600 font-medium">{value}</p>
      </div>
      <div className="w-9 h-9 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 shrink-0 shadow-sm">
        {icon}
      </div>
    </div>
  );
}

function SkillBar({ name, percentage }: SkillProps) {
  return (
    <div className="flex flex-col items-end">
      <span className="text-[11px] font-bold text-gray-700 mb-1.5 uppercase tracking-wider">{name}</span>
      <div className="w-full h-[4px] bg-gray-200 relative flex justify-end rounded-full">
        <div 
          className="absolute right-0 top-0 h-full bg-blue-600 rounded-full" 
          style={{ width: `${percentage}%` }}
        ></div>
        {/* The dot indicator */}
        <div 
          className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-gray-900 shadow-sm"
          style={{ right: `calc(${percentage}% - 6px)` }}
        ></div>
      </div>
    </div>
  );
}

function LanguageLevel({ language, proficiency, score }: { language: string, proficiency: string, score: number }) {
  return (
    <div className="flex justify-end items-center gap-4 mb-3.5">
      <div className="flex gap-1.5">
        {[1, 2, 3, 4, 5].map((level) => (
          <div 
            key={level} 
            className={`w-2.5 h-2.5 rounded-sm ${level <= score ? 'bg-blue-600' : 'bg-gray-300'}`}
          ></div>
        ))}
      </div>
      <div className="text-right w-28">
        <span className="text-gray-900 font-bold text-[11px] uppercase tracking-wider">{language}</span>
        <p className="text-[10px] text-gray-500 font-medium mt-0.5">{proficiency}</p>
      </div>
    </div>
  );
}


// --- Sub-components for Right Column (Left-Aligned) ---

function SectionTitleLeft({ title, subtitle }: { title: string, subtitle?: string }) {
  return (
    <div className="border-t-[1.5px] border-b-[1.5px] border-gray-300 py-2.5 flex items-center gap-3">
      <h3 className="text-[13px] font-bold tracking-[0.2em] uppercase text-gray-900">{title}</h3>
      {subtitle && <span className="text-[10px] font-semibold text-gray-400 tracking-widest">{subtitle}</span>}
    </div>
  );
}

function EducationBlock({ year, degree, institution, description }: EducationProps) {
  return (
    <div className="relative border-b border-dashed border-gray-300 pb-7 last:border-0 last:pb-0">
      <div className="flex items-center gap-3 mb-2">
        <p className="text-[11px] text-gray-500 font-bold tracking-widest">YEAR : {year}</p>
        <div className="w-0 h-0 border-t-[5px] border-t-transparent border-l-[7px] border-l-blue-600 border-b-[5px] border-b-transparent"></div>
      </div>
      <h4 className="text-[13.5px] font-bold text-gray-900 uppercase tracking-widest mb-1">{degree}</h4>
      <p className="text-[11.5px] italic font-semibold text-gray-600 mb-3">{institution}</p>
      <p className="text-[11px] text-gray-700 leading-[1.7] text-justify">{description}</p>
    </div>
  );
}

function ExperienceBlock({ title, company, date, description, bullets }: ExperienceProps) {
  return (
    <div className="relative border-b border-dashed border-gray-300 pb-7 last:border-0 last:pb-0">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-0 h-0 border-t-[5px] border-t-transparent border-l-[7px] border-l-blue-600 border-b-[5px] border-b-transparent"></div>
        <h4 className="text-[14px] font-bold text-gray-900 uppercase tracking-widest">{title}</h4>
      </div>
      <p className="text-[11px] font-semibold tracking-wider text-blue-600 mb-3 pl-4 uppercase">{company} <span className="text-gray-400 mx-2">|</span> {date}</p>
      <p className="text-[11px] text-gray-700 leading-[1.7] text-justify pl-4 mb-2">{description}</p>
      {bullets && (
        <ul className="list-disc pl-8 pr-2 text-[11px] text-gray-700 leading-[1.7] space-y-1.5">
          {bullets.map((b, i) => <li key={i}>{b}</li>)}
        </ul>
      )}
    </div>
  );
}

function CertificationBlock({ year, title, subtitle, description }: { year: string, title: string, subtitle: string, description: string }) {
  return (
    <div className="relative border-b border-dashed border-gray-300 pb-6 last:border-0 last:pb-0">
      <div className="flex items-center gap-3 mb-1.5">
        <p className="text-[11px] text-gray-500 font-bold tracking-widest">YEAR : {year}</p>
        <div className="w-0 h-0 border-t-[4px] border-t-transparent border-l-[6px] border-l-gray-900 border-b-[4px] border-b-transparent"></div>
      </div>
      <h4 className="text-[12.5px] font-bold text-gray-900 uppercase tracking-wider mb-1">{title}</h4>
      <p className="text-[11px] italic text-blue-600 font-semibold mb-2">{subtitle}</p>
      <p className="text-[11px] text-gray-700 leading-[1.6] text-justify">{description}</p>
    </div>
  );
}

function ReferenceBlock({ name, title, phone, email }: ReferenceProps) {
  return (
    <div className="border-l-[3px] border-blue-600 pl-4 py-1">
      <h4 className="text-[12px] font-bold text-gray-900 uppercase tracking-widest mb-1">{name}</h4>
      <p className="text-[11px] font-semibold text-gray-500 mb-3 uppercase tracking-wider">{title}</p>
      <p className="text-[10.5px] text-gray-700 mb-1"><span className="font-bold text-gray-900">Phone:</span> {phone}</p>
      <p className="text-[10.5px] text-gray-700"><span className="font-bold text-gray-900">Email:</span> {email}</p>
    </div>
  );
}


// --- Sharp SVG Icons ---
const PhoneIcon = () => <svg className="w-4 h-4 fill-none stroke-current stroke-[2] strokeLinecap-round strokeLinejoin-round" viewBox="0 0 24 24"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z"/></svg>;
const MailIcon = () => <svg className="w-4 h-4 fill-none stroke-current stroke-[2] strokeLinecap-round strokeLinejoin-round" viewBox="0 0 24 24"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><path d="M22 6l-10 7L2 6"/></svg>;
const LocationIcon = () => <svg className="w-4 h-4 fill-none stroke-current stroke-[2] strokeLinecap-round strokeLinejoin-round" viewBox="0 0 24 24"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>;
const GlobeIcon = () => <svg className="w-4 h-4 fill-none stroke-current stroke-[2] strokeLinecap-round strokeLinejoin-round" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/><path d="M2 12h20"/></svg>;