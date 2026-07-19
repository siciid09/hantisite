import React from 'react';

export default function CV7() {
  return (
    <div className="min-h-screen bg-gray-100 py-10 print:bg-white print:py-0 text-[#1f1f1f] font-sans font-normal">
      
      {/* PAGE 1 */}
      <div className="w-[210mm] h-[297mm] bg-white mx-auto shadow-2xl print:shadow-none mb-10 print:mb-0 p-[14mm] box-border relative flex overflow-hidden gap-[10mm]">
        
        {/* LEFT COLUMN - Strictly constrained to 32% */}
        <div className="w-[32%] flex flex-col pt-2 shrink-0">
          
          {/* Monogram Logo */}
          <div className="flex justify-center mb-10">
            <div className="w-[90px] h-[90px] rounded-full border-[1.5px] border-black flex items-center justify-center shrink-0">
              <span className="text-3xl font-light tracking-widest text-black uppercase">
                M <span className="font-bold mx-0.5">|</span> O
              </span>
            </div>
          </div>

          {/* Contact Section */}
          <div className="mb-10">
            <SectionHeaderLeft title="Contact" />
            <div className="mt-5 flex flex-col gap-3.5 text-[10.5px] text-gray-700 font-medium">
              <div className="flex items-start gap-3">
                <span className="shrink-0 pt-0.5 text-black"><LocationIcon /></span>
                <span>Hargeisa, Somalia</span>
              </div>
              <div className="flex items-start gap-3">
                <span className="shrink-0 pt-0.5 text-black"><PhoneIcon /></span>
                <span>+252 XX XXXX XXX</span>
              </div>
              <div className="flex items-start gap-3">
                <span className="shrink-0 pt-0.5 text-black"><MailIcon /></span>
                <span>mubarik@domain.com</span>
              </div>
              <div className="flex items-start gap-3">
                <span className="shrink-0 pt-0.5 text-black"><GlobeIcon /></span>
                <span>www.hiigsitech.com</span>
              </div>
            </div>
          </div>

          {/* Education Section */}
          <div className="mb-10">
            <SectionHeaderLeft title="Education" />
            
            <div className="mt-5 space-y-6">
              <div className="text-center">
                <h3 className="text-[11px] font-extrabold uppercase mb-1">Computer Science</h3>
                <p className="text-[10px] text-gray-600 mb-1 font-medium">Gollis University</p>
                <p className="text-[9px] text-gray-500 italic">2022 - 2026</p>
              </div>
            </div>
          </div>

          {/* Core Competencies */}
          <div className="mb-8 flex-1">
            <SectionHeaderLeft title="Competencies" />
            <div className="mt-6 space-y-5">
              <MinimalSkill name="Systems Architecture" score={9} />
              <MinimalSkill name="Server-Side Processing" score={9} />
              <MinimalSkill name="Database Minimization" score={8} />
              <MinimalSkill name="Cross-Platform Dev" score={9} />
              <MinimalSkill name="SEO Digital Indexing" score={8} />
              <MinimalSkill name="Windows Server Admin" score={8} />
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN - Flex-1 perfectly absorbs remaining space */}
        <div className="flex-1 flex flex-col min-w-0 pt-2 pr-2">
          
          {/* Header Info */}
          <div className="border-t-2 border-black pt-6 mb-8">
            <h1 className="text-[2.5rem] font-extrabold tracking-[0.15em] uppercase mb-2 leading-none">Mubarik Osman</h1>
            <h2 className="text-[12px] font-bold tracking-[0.25em] uppercase text-gray-500">Software Engineer</h2>
          </div>

          {/* Professional Statement */}
          <div className="mb-8">
            <SectionHeaderRight title="Professional Profile" />
            <p className="text-[11px] leading-relaxed text-left text-gray-800 mt-4 font-medium">
              Comprehensive software engineering professional specializing in full-stack cross-platform development and digital systems optimization. Proven track record in auditing application architecture to eliminate redundant database reads, mitigate performance latency, and establish highly efficient server-side processing structures utilizing strict institutional governance standards.
            </p>
          </div>

          {/* Work Experience */}
          <div className="mb-6 flex-1">
            <SectionHeaderRight title="Work Experience" />
            <div className="mt-6 space-y-7">
              
              <ExperienceBlock 
                date="2025 - Present" 
                title="Lead Platform Engineer" 
                company="Hantikaab Enterprise Solutions"
                desc="Engineered a comprehensive business operating system designed for enterprise resource planning and transactional logging. Modified core application logic to strictly calculate net profit profiles utilizing revenue metrics rather than arbitrary cash flow analysis. Architected secure asset tracking protocols."
              />
              <ExperienceBlock 
                date="2025 - 2026" 
                title="Web Applications Developer" 
                company="GuriUp Ecosystem"
                desc="Initiated the development of a unified web and mobile platform facilitating digital real estate transactions. Developed precise, animated user interfaces engineered specifically to align with search engine ranking algorithms to enhance institutional visibility."
              />
              
            </div>
          </div>

        </div>
      </div>

      {/* PAGE BREAK FOR PDF */}
      <div className="break-before-page"></div>

      {/* PAGE 2 */}
      <div className="w-[210mm] h-[297mm] bg-white mx-auto shadow-2xl print:shadow-none p-[14mm] box-border relative flex overflow-hidden gap-[10mm]">
        
        {/* LEFT COLUMN - Strictly constrained to 32% */}
        <div className="w-[32%] flex flex-col pt-2 shrink-0">
          
          {/* Tech Frameworks */}
          <div className="mb-10">
            <SectionHeaderLeft title="Frameworks" />
            <div className="mt-6 space-y-5">
              <MinimalSkill name="Next.js" score={10} />
              <MinimalSkill name="React Native" score={9} />
              <MinimalSkill name="Flutter" score={9} />
              <MinimalSkill name="Firebase" score={8} />
              <MinimalSkill name="Tailwind CSS" score={10} />
              <MinimalSkill name="Node.js" score={8} />
            </div>
          </div>

          {/* Languages */}
          <div className="mb-10">
            <SectionHeaderLeft title="Languages" />
            <div className="mt-6 space-y-5">
              <div className="text-center w-full">
                <h3 className="text-[10px] font-bold tracking-widest uppercase mb-1 text-gray-900">Somali</h3>
                <p className="text-[9px] text-gray-500 uppercase tracking-widest">Native</p>
              </div>
              <div className="text-center w-full">
                <h3 className="text-[10px] font-bold tracking-widest uppercase mb-1 text-gray-900">English</h3>
                <p className="text-[9px] text-gray-500 uppercase tracking-widest">Professional</p>
              </div>
            </div>
          </div>

          {/* Social / Digital Footprint */}
          <div className="mb-8 flex-1">
            <SectionHeaderLeft title="Digital Hub" />
            <div className="flex flex-col items-center gap-6 mt-6 text-[10px] text-gray-700 font-medium">
              <div className="flex flex-col items-center gap-2 w-full">
                <span className="text-black"><SocialLinkedin /></span>
                <span className="text-center">linkedin.com/in/mubarik</span>
              </div>
              <div className="flex flex-col items-center gap-2 w-full">
                <span className="text-black"><SocialGithub /></span>
                <span className="text-center">github.com/developer-hub</span>
              </div>
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN - Flex-1 perfectly absorbs remaining space */}
        <div className="flex-1 flex flex-col min-w-0 pt-2 pr-2">
          
          {/* Experience Continued */}
          <div className="mb-8 flex-1">
            <SectionHeaderRight title="Experience Continued" />
            <div className="mt-6 space-y-7">
              
              <ExperienceBlock 
                date="2024 - 2025" 
                title="Full-Stack Mobile Developer" 
                company="Arday Caawiye Infrastructure"
                desc="Deployed and optimized a mobile application serving as an educational companion platform. Systematically resolved critical technical configuration errors prior to deployment and formalized official store listing parameters to align with strict operational governance standards."
              />
              
            </div>
          </div>

          {/* Technical Projects & Defenses */}
          <div className="mb-8 flex-1">
            <SectionHeaderRight title="Projects & Defenses" />
            <div className="mt-6 space-y-7">
              
              <ExperienceBlock 
                date="2025" 
                title="Biyo Kaab Platform Defense" 
                company="Ifiye Tech Regional Hackathon"
                desc="Formulated and successfully defended a multi-stage presentation pitch deck detailing the infrastructure of a regional water management platform. Architected the underlying sensor data schema."
              />

              <ExperienceBlock 
                date="2025" 
                title="Infrastructure Laboratory" 
                company="Windows Server Administration"
                desc="Completed a rigorous laboratory infrastructure project. Documented step-by-step progress configurations to establish fully functional active directory domains and secure user permission sets."
              />
              
            </div>
          </div>

          {/* Hobbies & Interests - Bottom Right */}
          <div>
             <SectionHeaderRight title="Technical Interests" />
             <div className="flex items-center justify-between mt-6 text-gray-800 px-2 pb-2">
                <AlgorithmIcon />
                <ServerIcon />
                <DatabaseIcon />
                <CodeIcon />
                <MonitorIcon />
             </div>
          </div>

        </div>
      </div>
    </div>
  );
}

// --- Strict UI Control Components ---

const SectionHeaderLeft = ({ title }: { title: string }) => (
  <div className="border-y-[1.5px] border-black py-2.5 mb-4 text-center w-full">
    <h2 className="text-[12px] font-extrabold tracking-[0.2em] uppercase text-gray-900">{title}</h2>
  </div>
);

const SectionHeaderRight = ({ title }: { title: string }) => (
  <div className="border-y-[1.5px] border-black py-2.5 mb-4 w-full flex items-center justify-between">
    <h2 className="text-[12px] font-extrabold tracking-[0.2em] uppercase text-gray-900">{title}</h2>
    <div className="w-1.5 h-1.5 bg-black rounded-full"></div>
  </div>
);

const MinimalSkill = ({ name, score, max = 10 }: { name: string, score: number, max?: number }) => (
  <div className="text-center w-full">
    <h3 className="text-[10px] font-bold tracking-widest uppercase mb-2 text-gray-900">{name}</h3>
    <div className="flex justify-center gap-1 w-full max-w-[120px] mx-auto">
      {[...Array(max)].map((_, i) => (
        <div key={i} className={`h-[3px] flex-1 rounded-sm ${i < score ? 'bg-black' : 'bg-gray-200'}`}></div>
      ))}
    </div>
  </div>
);

const ExperienceBlock = ({ date, title, company, desc }: { date: string, title: string, company: string, desc: string }) => (
  <div className="flex gap-5 w-full">
    <div className="w-[60px] shrink-0 pt-0.5">
      <p className="text-[10px] font-extrabold tracking-wider uppercase text-gray-500">{date}</p>
    </div>
    <div className="flex-1 min-w-0">
      <h3 className="text-[11.5px] font-extrabold uppercase mb-0.5 text-black">{title}</h3>
      <p className="text-[10px] font-bold uppercase mb-2 text-gray-600 tracking-wider">{company}</p>
      <p className="text-[11px] leading-relaxed text-left text-gray-800 font-medium">{desc}</p>
    </div>
  </div>
);

// --- Safe Scalable SVG Icons ---
// Strictly constrained to w-4 h-4 to prevent blowout
const iconClass = "w-4 h-4 fill-none stroke-current stroke-[2px] strokeLinecap-round strokeLinejoin-round shrink-0";

const LocationIcon = () => <svg className={iconClass} viewBox="0 0 24 24"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>;
const PhoneIcon = () => <svg className={iconClass} viewBox="0 0 24 24"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z"/></svg>;
const MailIcon = () => <svg className={iconClass} viewBox="0 0 24 24"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><path d="M22 6l-10 7L2 6"/></svg>;
const GlobeIcon = () => <svg className={iconClass} viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/><path d="M2 12h20"/></svg>;

// Social Icons
const SocialLinkedin = () => <svg className="w-5 h-5 fill-none stroke-current stroke-[1.5px] strokeLinecap-round strokeLinejoin-round shrink-0" viewBox="0 0 24 24"><path d="M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6zM2 9h4v12H2z"/><circle cx="4" cy="4" r="2"/></svg>;
const SocialGithub = () => <svg className="w-5 h-5 fill-none stroke-current stroke-[1.5px] strokeLinecap-round strokeLinejoin-round shrink-0" viewBox="0 0 24 24"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path></svg>;

// Modern Technical Hobbies Icons
const hobbyClass = "w-6 h-6 fill-none stroke-black stroke-[1.5px] strokeLinecap-round strokeLinejoin-round shrink-0";
const AlgorithmIcon = () => <svg className={hobbyClass} viewBox="0 0 24 24"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline></svg>;
const ServerIcon = () => <svg className={hobbyClass} viewBox="0 0 24 24"><rect x="2" y="2" width="20" height="8" rx="2" ry="2"></rect><rect x="2" y="14" width="20" height="8" rx="2" ry="2"></rect><line x1="6" y1="6" x2="6.01" y2="6"></line><line x1="6" y1="18" x2="6.01" y2="18"></line></svg>;
const DatabaseIcon = () => <svg className={hobbyClass} viewBox="0 0 24 24"><ellipse cx="12" cy="5" rx="9" ry="3"></ellipse><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"></path><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"></path></svg>;
const CodeIcon = () => <svg className={hobbyClass} viewBox="0 0 24 24"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>;
const MonitorIcon = () => <svg className={hobbyClass} viewBox="0 0 24 24"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect><line x1="8" y1="21" x2="16" y2="21"></line><line x1="12" y1="17" x2="12" y2="21"></line></svg>;