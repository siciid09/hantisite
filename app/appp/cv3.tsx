import React from 'react';

export default function CV3() {
  return (
    <div className="min-h-screen bg-gray-200 py-10 print:bg-white print:py-0 text-black font-sans">
      
      {/* PAGE 1 */}
      <div className="w-[210mm] h-[297mm] bg-white mx-auto shadow-2xl print:shadow-none mb-10 print:mb-0 flex flex-col box-border relative overflow-hidden">
        
        {/* Header - Page 1 (Blue background) */}
        <div className="w-full bg-blue-400 pt-12 pb-6 flex flex-col items-center justify-center relative shrink-0">
          {/* Decorative thick bracket connecting name to title */}
          <div className="absolute top-[4.2rem] w-[65%] border-t-[3px] border-l-[3px] border-r-[3px] border-black h-10 z-0"></div>
          
          <h1 className="text-4xl font-black tracking-[0.3em] uppercase text-black z-10 bg-blue-400 px-6">
            ALICE HANSON
          </h1>
          
          <div className="mt-4 bg-[#2c3e50] text-white px-8 py-2 font-bold tracking-widest text-[12px] uppercase z-10 border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
            UI/UX & Graphics Designer
          </div>
        </div>

        {/* Content - Page 1 */}
        <div className="flex-1 p-[12mm] pt-[8mm] flex flex-col gap-7">
          
          {/* Profile Section */}
          <section>
            <SectionHeader title="Profile Summary" icon={<UserIcon />} />
            <p className="text-[11px] leading-relaxed font-medium text-justify">
              Innovative and detail-oriented UI/UX and Graphic Designer with over 8 years of experience designing user-centric digital products, enterprise branding, and seamless web interfaces. Adept at bridging the gap between aesthetic design and technical functionality. Proven track record of leading cross-functional teams to deliver high-impact mobile and web applications from initial wireframing and prototyping through to final development hand-off, consistently increasing user retention and client satisfaction.
            </p>
          </section>

          {/* 3-Column Grid (Contact, Skills, Awards) */}
          <section className="grid grid-cols-3 gap-6">
            
            {/* Contact */}
            <div>
              <SectionHeader title="Contact Me" icon={<PhoneIcon />} />
              <div className="flex flex-col gap-3.5 text-[10px] font-bold">
                <div className="flex items-center gap-3">
                  <div className="w-4 h-4 shrink-0 flex justify-center"><PhoneIcon /></div>
                  <span>+1 (555) 483-6384</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-4 h-4 shrink-0 flex justify-center"><LocationIcon /></div>
                  <span>570 Clinton Tower, NY, 10001</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-4 h-4 shrink-0 flex justify-center"><GlobeIcon /></div>
                  <span>www.alicehanson.design</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-4 h-4 shrink-0 flex justify-center"><MailIcon /></div>
                  <span>hello@alicehanson.com</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-4 h-4 shrink-0 flex justify-center"><BehanceIcon /></div>
                  <span>behance.net/alicehanson</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-4 h-4 shrink-0 flex justify-center"><TwitterIcon /></div>
                  <span>github.com/alice-ui</span>
                </div>
              </div>
            </div>

            {/* Skills */}
            <div>
              <SectionHeader title="Software" icon={<ChartIcon />} />
              <div className="flex flex-col gap-3.5 text-[10px] font-bold">
                <SkillBar name="Figma & Sketch" percentage="95%" />
                <SkillBar name="Adobe Photoshop" percentage="90%" />
                <SkillBar name="Adobe Illustrator" percentage="85%" />
                <SkillBar name="Adobe InDesign" percentage="80%" />
                <SkillBar name="Webflow / HTML / CSS" percentage="75%" />
                <SkillBar name="Adobe After Effects" percentage="60%" />
              </div>
            </div>

            {/* Awards */}
            <div>
              <SectionHeader title="Awards" icon={<TrophyIcon />} />
              <div className="flex flex-col gap-5">
                <div>
                  <h3 className="font-black text-[11px] leading-tight uppercase">Best UI Design Award</h3>
                  <p className="text-[10px] font-bold text-gray-700 mb-1">Awwwards / 2022</p>
                  <p className="text-[10px] leading-relaxed font-medium">Recognized for outstanding user interface design and accessibility integration on an enterprise fintech application.</p>
                </div>
                <div>
                  <h3 className="font-black text-[11px] leading-tight uppercase">Gold Creative Canvas</h3>
                  <p className="text-[10px] font-bold text-gray-700 mb-1">Design Studio Assoc. / 2019</p>
                  <p className="text-[10px] leading-relaxed font-medium">Awarded for exceptional brand identity and comprehensive digital marketing materials for a global eco-brand.</p>
                </div>
              </div>
            </div>

          </section>

          {/* Work Experience */}
          <section className="flex-1">
            <SectionHeader title="Work Experience" icon={<ScissorsIcon />} />
            <div className="flex flex-col gap-6 mt-3">
              <WorkBlock 
                date="2019 - Present" location="New York, USA" 
                title="SENIOR UI/UX DESIGNER" company="TechFlow Solutions"
                description="Lead a team of 5 designers in creating end-to-end user experiences for enterprise-level SaaS products and mobile applications."
                bullets={[
                  "Spearheaded the complete redesign of the core product dashboard, improving user retention by 25% within three months.",
                  "Developed and maintained a comprehensive design system in Figma, ensuring visual consistency across 4 distinct web platforms.",
                  "Collaborated directly with front-end engineering teams to ensure pixel-perfect implementation of complex interactive components."
                ]}
              />
              <WorkBlock 
                date="2015 - 2019" location="London, UK" 
                title="LEAD GRAPHIC DESIGNER" company="Creative Spark Agency"
                description="Managed digital and print design campaigns for a diverse portfolio of international clients ranging from startups to Fortune 500s."
                bullets={[
                  "Directed comprehensive branding initiatives, including logos, typography guidelines, and packaging design.",
                  "Created high-converting web landing pages that increased client lead generation by an average of 40%.",
                  "Mentored 3 junior designers, conducting weekly design reviews to foster creative growth and ensure strict quality control."
                ]}
              />
            </div>
          </section>

        </div>
      </div>

      {/* PAGE BREAK FOR PDF */}
      <div className="break-before-page"></div>

      {/* PAGE 2 */}
      <div className="w-[210mm] h-[297mm] bg-white mx-auto shadow-2xl print:shadow-none flex flex-col box-border relative overflow-hidden">
        
        {/* Header - Page 2 (Matches Page 1) */}
        <div className="w-full bg-blue-400 pt-12 pb-6 flex flex-col items-center justify-center relative shrink-0">
          <div className="absolute top-[4.2rem] w-[65%] border-t-[3px] border-l-[3px] border-r-[3px] border-black h-10 z-0"></div>
          <h1 className="text-4xl font-black tracking-[0.3em] uppercase text-black z-10 bg-blue-400 px-6">
            ALICE HANSON
          </h1>
          <div className="mt-4 bg-[#2c3e50] text-white px-8 py-2 font-bold tracking-widest text-[12px] uppercase z-10 border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
            UI/UX & Graphics Designer
          </div>
        </div>

        {/* Content - Page 2 */}
        <div className="flex-1 p-[12mm] pt-[8mm] flex flex-col gap-7">
          
          {/* Education */}
          <section>
            <SectionHeader title="Education" icon={<GraduationIcon />} />
            <div className="flex flex-col gap-6 mt-3">
              <EduBlock 
                date="2013 - 2015" location="Chicago, USA" 
                title="MASTER OF FINE ARTS (MFA)" institution="University of Chicago"
                description="Specialized in Human-Computer Interaction (HCI) and Interactive Web Architecture. Graduated with Honors."
                bullets={[
                  "Thesis focused on accessible UI patterns for visually impaired users.",
                  "Led the University Design Coalition as President during senior year."
                ]}
              />
              <EduBlock 
                date="2009 - 2013" location="London, UK" 
                title="BACHELOR OF ARTS IN GRAPHIC DESIGN" institution="Royal College of Art"
                description="Comprehensive study in color theory, advanced typography, layout design, and brand identity structuring."
                bullets={[
                  "Recipient of the Dean’s Merit Scholarship for Creative Excellence.",
                  "Completed a 6-month intensive study abroad program focusing on minimalist European design trends."
                ]}
              />
            </div>
          </section>

          {/* Certifications (New Section to fill space) */}
          <section>
             <SectionHeader title="Certifications & Training" icon={<LayersIcon />} />
             <div className="grid grid-cols-2 gap-8 mt-3">
               <div>
                 <h3 className="font-black text-[12px] uppercase">Google UX Design Certificate</h3>
                 <p className="text-[10px] font-bold text-gray-700 mt-0.5 mb-1">Google Career Certificates / 2021</p>
                 <p className="text-[11px] leading-relaxed font-medium">Rigorous training in wireframing, high-fidelity prototyping, and conducting moderated user usability studies.</p>
               </div>
               <div>
                 <h3 className="font-black text-[12px] uppercase">Adobe Certified Expert (ACE)</h3>
                 <p className="text-[10px] font-bold text-gray-700 mt-0.5 mb-1">Adobe Inc. / 2018</p>
                 <p className="text-[11px] leading-relaxed font-medium">Officially certified in advanced techniques for Adobe Illustrator and Adobe Photoshop workflows.</p>
               </div>
             </div>
          </section>

          {/* References */}
          <section>
            <SectionHeader title="References" icon={<TeamIcon />} />
            <div className="grid grid-cols-3 gap-6 mt-4 text-center">
              <ReferenceBlock name="JOHNATHAN SMITH" title="Product Director" company="TechFlow Solutions" phone="+1 (555) 948-7629" email="jsmith@techflow.com" />
              <ReferenceBlock name="NATALIE BROWN" title="Creative Director" company="Creative Spark Agency" phone="+44 20 7946 0958" email="natalie@creativespark.co.uk" />
              <ReferenceBlock name="LINDA CHAPMAN" title="Lead Software Engineer" company="Nexus Web Design" phone="+1 (555) 332-9011" email="l.chapman@nexusweb.com" />
            </div>
          </section>

          {/* 3-Column Grid (Expertise, Language, Hobbies) */}
          <section className="grid grid-cols-3 gap-6 mt-4 flex-1">
            
            {/* Expertise */}
            <div>
              <SectionHeader title="Core Expertise" icon={<LayersIcon />} />
              <ul className="text-[11px] font-bold space-y-3 mt-4 list-disc pl-5 marker:text-black leading-tight">
                <li>UI / UX Prototyping</li>
                <li>Design Systems Strategy</li>
                <li>User Journey Mapping</li>
                <li>Logos & Brand Identity</li>
                <li>Wireframing & Mockups</li>
                <li>Web & App Accessibility</li>
                <li>Cross-Functional Leadership</li>
              </ul>
            </div>

            {/* Language */}
            <div>
              <SectionHeader title="Language" icon={<TranslateIcon />} />
              <div className="flex flex-col gap-4 text-[10px] font-bold mt-4">
                <SkillBar name="English (Native)" percentage="100%" />
                <SkillBar name="Somali (Fluent)" percentage="95%" />
                <SkillBar name="Spanish (Proficient)" percentage="75%" />
                <SkillBar name="Arabic (Conversational)" percentage="50%" />
              </div>
            </div>

            {/* Hobbies */}
            <div>
              <SectionHeader title="Hobbies" icon={<StarIcon />} />
              <div className="grid grid-cols-3 gap-y-6 gap-x-2 mt-5 text-center">
                <HobbyIcon name="Cinema" icon={<CinemaIcon />} />
                <HobbyIcon name="Music" icon={<MusicIcon />} />
                <HobbyIcon name="Gaming" icon={<GamesIcon />} />
                <HobbyIcon name="Theatre" icon={<TheatreIcon />} />
                <HobbyIcon name="Reading" icon={<BooksIcon />} />
                <HobbyIcon name="Travel" icon={<PlaneIcon />} />
                <HobbyIcon name="Sports" icon={<BallIcon />} />
                <HobbyIcon name="Cycling" icon={<BikeIcon />} />
                <HobbyIcon name="Chess" icon={<ChessIcon />} />
              </div>
            </div>

          </section>

        </div>
      </div>
    </div>
  );
}

// --- Helper Components ---

function SectionHeader({ title, icon }: { title: string; icon?: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 mb-4 border-b-[3px] border-black pb-2">
      <div className="flex items-center justify-center w-6 h-6 shrink-0">
        {icon}
      </div>
      <h2 className="font-black text-[15px] uppercase tracking-[0.15em] text-black pt-1">{title}</h2>
    </div>
  );
}

function SkillBar({ name, percentage }: { name: string; percentage: string }) {
  return (
    <div>
      <div className="flex justify-between items-end mb-1.5">
        <span>{name}</span>
        <span className="text-[9px]">{percentage}</span>
      </div>
      <div className="w-full h-2 border-[1.5px] border-black bg-white rounded-sm overflow-hidden flex">
        <div className="h-full bg-black border-r-[1.5px] border-black" style={{ width: percentage }}></div>
      </div>
    </div>
  );
}

function WorkBlock({ date, location, title, company, description, bullets }: { date: string; location: string; title: string; company: string; description: string; bullets: string[] }) {
  return (
    <div className="flex gap-4">
      <div className="w-[85px] shrink-0 text-[10px] font-bold flex flex-col text-gray-700 leading-tight pt-1">
        <span>{date}</span>
        <span className="flex items-center gap-1 mt-1 text-black">
          <div className="w-3 h-3"><LocationIcon /></div> {location}
        </span>
      </div>
      <div>
        <h3 className="font-black text-[13px] uppercase">
          {title} <span className="text-gray-500 font-bold">/ {company}</span>
        </h3>
        <p className="text-[11px] leading-relaxed font-medium mt-1 mb-2">
          {description}
        </p>
        <ul className="text-[11px] font-bold list-disc pl-4 leading-relaxed space-y-1 marker:text-black">
          {bullets.map((bullet, idx) => (
            <li key={idx}>{bullet}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function EduBlock({ date, location, title, institution, description, bullets }: { date: string; location: string; title: string; institution: string; description: string; bullets: string[] }) {
  return (
    <div className="flex gap-4">
      <div className="w-[85px] shrink-0 text-[10px] font-bold flex flex-col text-gray-700 leading-tight pt-1">
        <span>{date}</span>
        <span className="flex items-center gap-1 mt-1 text-black">
          <div className="w-3 h-3"><LocationIcon /></div> {location}
        </span>
      </div>
      <div>
        <h3 className="font-black text-[13px] uppercase">
          {title} <span className="text-gray-500 font-bold">/ {institution}</span>
        </h3>
        <p className="text-[11px] leading-relaxed font-medium mt-1 mb-2">
          {description}
        </p>
        <ul className="text-[11px] font-bold list-disc pl-4 leading-relaxed space-y-1 marker:text-black">
          {bullets.map((bullet, idx) => (
            <li key={idx}>{bullet}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function ReferenceBlock({ name, title, company, phone, email }: { name: string; title: string; company: string; phone: string; email: string }) {
  return (
    <div className="flex flex-col items-center">
      <div className="w-10 h-10 mb-3 text-black"><UserIcon /></div>
      <h3 className="font-black text-[12px] tracking-wide mb-1 uppercase">{name}</h3>
      <p className="text-[10px] font-bold text-gray-700 leading-tight">{title}</p>
      <p className="text-[10px] font-bold text-gray-700 leading-tight mb-2">{company}</p>
      <p className="text-[10px] font-bold leading-tight mt-1">{phone}</p>
      <p className="text-[10px] font-bold leading-tight">{email}</p>
    </div>
  );
}

function HobbyIcon({ name, icon }: { name: string; icon: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2">
      <div className="w-7 h-7 flex items-center justify-center text-black">
        {icon}
      </div>
      <span className="text-[9px] font-bold uppercase tracking-wider">{name}</span>
    </div>
  );
}

// --- Thick Black SVGs (All standardized to fill their parent wrapper) ---

const iconClass = "w-full h-full fill-none stroke-black stroke-[2.5px] strokeLinecap-round strokeLinejoin-round";
const fillIconClass = "w-full h-full fill-black stroke-black stroke-1";

const UserIcon = ({ className = "" }) => (
  <svg className={`${iconClass} ${className} fill-black`} viewBox="0 0 24 24"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>
);
const PhoneIcon = ({ className = "" }) => (
  <svg className={`${iconClass} ${className}`} viewBox="0 0 24 24"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z"/></svg>
);
const LocationIcon = ({ className = "" }) => (
  <svg className={`${iconClass} ${className}`} viewBox="0 0 24 24"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>
);
const GlobeIcon = ({ className = "" }) => (
  <svg className={`${iconClass} ${className}`} viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/><path d="M2 12h20"/></svg>
);
const MailIcon = ({ className = "" }) => (
  <svg className={`${iconClass} ${className}`} viewBox="0 0 24 24"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><path d="M22 6l-10 7L2 6"/></svg>
);
const TwitterIcon = ({ className = "" }) => (
  <svg className={`${iconClass} ${className}`} viewBox="0 0 24 24"><path d="M23 3a10.9 10.9 0 01-3.14 1.53 4.48 4.48 0 00-7.86 3v1A10.66 10.66 0 013 4s-4 9 5 13a11.64 11.64 0 01-7 2c9 5 20 0 20-11.5a4.5 4.5 0 00-.08-.83A7.72 7.72 0 0023 3z"/></svg>
);
const FacebookIcon = ({ className = "" }) => (
  <svg className={`${iconClass} ${className}`} viewBox="0 0 24 24"><path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z"/></svg>
);
const BehanceIcon = ({ className = "" }) => (
  <svg className={`${iconClass} ${className} p-[1px]`} viewBox="0 0 24 24"><path d="M8 8h3c1.5 0 2.5.5 2.5 1.5S12.5 11 11 11H8M8 11h3.5c1.5 0 3 .5 3 2s-1.5 2-3 2H8V8zm12 3c0-2-1.5-3-3-3s-3 1.5-3 3 1.5 3 3 3h1c0-1 0-1.5 0-1.5h-4M15 6h4"/></svg>
);
const ChartIcon = ({ className = "" }) => (
  <svg className={`${iconClass} ${className}`} viewBox="0 0 24 24"><path d="M18 20V10M12 20V4M6 20v-4"/></svg>
);
const TrophyIcon = ({ className = "" }) => (
  <svg className={`${iconClass} ${className}`} viewBox="0 0 24 24"><path d="M8 21h8M12 17v4M7 4h10M4 4h16v3a4 4 0 01-4 4H8a4 4 0 01-4-4V4z"/></svg>
);
const ScissorsIcon = ({ className = "" }) => (
  <svg className={`${iconClass} ${className}`} viewBox="0 0 24 24"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><line x1="20" y1="4" x2="8.12" y2="15.88"/><line x1="14.47" y1="14.48" x2="20" y2="20"/><line x1="8.12" y1="8.12" x2="12" y2="12"/></svg>
);
const GraduationIcon = ({ className = "" }) => (
  <svg className={`${iconClass} ${className}`} viewBox="0 0 24 24"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>
);
const TeamIcon = ({ className = "" }) => (
  <svg className={`${iconClass} ${className}`} viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/></svg>
);
const LayersIcon = ({ className = "" }) => (
  <svg className={`${iconClass} ${className}`} viewBox="0 0 24 24"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 12 12 17 22 12"/><polyline points="2 17 12 22 22 17"/></svg>
);
const TranslateIcon = ({ className = "" }) => (
  <svg className={`${iconClass} ${className}`} viewBox="0 0 24 24"><path d="M4 19V5a2 2 0 012-2h12a2 2 0 012 2v14M8 11l4-4 4 4M12 7v8M10 19h4"/></svg>
);
const StarIcon = ({ className = "" }) => (
  <svg className={`${iconClass} ${className}`} viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
);

// Hobbies
const CinemaIcon = ({ className = "" }) => (
  <svg className={`${iconClass} ${className}`} viewBox="0 0 24 24"><rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18"/><line x1="7" y1="2" x2="7" y2="22"/><line x1="17" y1="2" x2="17" y2="22"/><line x1="2" y1="12" x2="22" y2="12"/><line x1="2" y1="7" x2="7" y2="7"/><line x1="2" y1="17" x2="7" y2="17"/><line x1="17" y1="17" x2="22" y2="17"/><line x1="17" y1="7" x2="22" y2="7"/></svg>
);
const MusicIcon = ({ className = "" }) => (
  <svg className={`${iconClass} ${className}`} viewBox="0 0 24 24"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>
);
const GamesIcon = ({ className = "" }) => (
  <svg className={`${iconClass} ${className}`} viewBox="0 0 24 24"><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="17" cy="10" r="1"/><circle cx="17" cy="14" r="1"/><circle cx="14" cy="12" r="1"/><line x1="6" y1="12" x2="10" y2="12"/><line x1="8" y1="10" x2="8" y2="14"/></svg>
);
const TheatreIcon = ({ className = "" }) => (
  <svg className={`${iconClass} ${className}`} viewBox="0 0 24 24"><path d="M2 10h20v4H2z"/><path d="M12 2v8"/><path d="M12 14v8"/><path d="M4 14l3 8"/><path d="M20 14l-3 8"/><path d="M6 10L3 2"/><path d="M18 10l3-8"/></svg>
);
const BooksIcon = ({ className = "" }) => (
  <svg className={`${iconClass} ${className}`} viewBox="0 0 24 24"><path d="M2 3h6a4 4 0 014 4v14a3 3 0 00-3-3H2z"/><path d="M22 3h-6a4 4 0 00-4 4v14a3 3 0 013-3h7z"/></svg>
);
const PlaneIcon = ({ className = "" }) => (
  <svg className={`${iconClass} ${className}`} viewBox="0 0 24 24"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/></svg>
);
const BallIcon = ({ className = "" }) => (
  <svg className={`${iconClass} ${className}`} viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/><path d="M2 12h20"/></svg>
);
const BikeIcon = ({ className = "" }) => (
  <svg className={`${iconClass} ${className}`} viewBox="0 0 24 24"><circle cx="5.5" cy="17.5" r="3.5"/><circle cx="18.5" cy="17.5" r="3.5"/><path d="M15 6a1 1 0 100-2 1 1 0 000 2zm-3 11.5V14l-3-3 4-3 2 3h2"/></svg>
);
const ChessIcon = ({ className = "" }) => (
  <svg className={`${iconClass} ${className}`} viewBox="0 0 24 24"><path d="M19 22H5l1-5h12l1 5zM12 2l-2 3v3h4V5l-2-3zM9 8h6v3H9zM12 11v6"/></svg>
);