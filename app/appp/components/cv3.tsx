import React from 'react';

export default function CV3() {
  return (
    <div className="min-h-screen bg-gray-200 py-10 print:bg-white print:py-0 text-black font-sans">
      
      {/* PAGE 1 */}
      <div className="w-[210mm] h-[297mm] bg-white mx-auto shadow-2xl print:shadow-none mb-10 print:mb-0 flex flex-col box-border relative overflow-hidden">
        
        {/* Header - Page 1 (Blue background) */}
        <div className="w-full bg-blue-400 pt-12 pb-6 flex flex-col items-center justify-center relative">
          {/* Decorative thick bracket connecting name to title */}
          <div className="absolute top-[4.2rem] w-[65%] border-t-[3px] border-l-[3px] border-r-[3px] border-black h-10 z-0"></div>
          
          <h1 className="text-4xl font-black tracking-[0.3em] uppercase text-black z-10 bg-blue-400 px-6">
            ALICE HANSON
          </h1>
          
          <div className="mt-4 bg-[#2c3e50] text-white px-8 py-1.5 font-bold tracking-widest text-[10px] uppercase z-10 border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
            Web & Graphics Designer
          </div>
        </div>

        {/* Content - Page 1 */}
        <div className="flex-1 p-[12mm] pt-[8mm] flex flex-col gap-6">
          
          {/* Profile Section */}
          <section>
            <SectionHeader title="Profile" icon={<UserIcon />} />
            <p className="text-[10px] leading-relaxed font-medium text-justify">
              Lorem ipsum dolor sit amet, consectetuer adipiscing elit. Duis tellus. Donec ante dolor, iaculis nec, gravida ac, cursus in, ero Mauris vestibulum, felis et egestas ullamcorper, purus nibh vehicula sem, eu egestas ante nisl non justo. Fusce tincidunt non orem nev dapibus consectetuer, leo orci mollis ipsum, eget suscipit eros purus in ante. At ipsum vitae est lacinia tincidunt. Maecenas elit orci, gravida ut, molestie non, venenatis vel, lorem. Sed lacinia. Suspendisse potenti.
            </p>
          </section>

          {/* 3-Column Grid (Contact, Skills, Awards) */}
          <section className="grid grid-cols-3 gap-6">
            
            {/* Contact */}
            <div>
              <SectionHeader title="Contact Me" icon={<PhoneIcon />} />
              <div className="flex flex-col gap-3 text-[9px] font-bold">
                <div className="flex items-center gap-3">
                  <span className="w-5 flex justify-center"><PhoneIcon className="w-4 h-4" /></span>
                  <span>+8801744836384</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="w-5 flex justify-center"><LocationIcon className="w-4 h-4" /></span>
                  <span>570, Jones clinton tower, NY</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="w-5 flex justify-center"><GlobeIcon className="w-4 h-4" /></span>
                  <span>www.joeldawson.com</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="w-5 flex justify-center"><MailIcon className="w-4 h-4" /></span>
                  <span>alicehanson@gamil.com</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="w-5 flex justify-center"><TwitterIcon className="w-4 h-4" /></span>
                  <span>twitter.com / Alaice Hanson</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="w-5 flex justify-center"><FacebookIcon className="w-4 h-4" /></span>
                  <span>facebook / Alaice Hanson</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="w-5 flex justify-center"><BehanceIcon className="w-4 h-4" /></span>
                  <span>behance / Alaice Hanson</span>
                </div>
              </div>
            </div>

            {/* Skills */}
            <div>
              <SectionHeader title="Skills" icon={<ChartIcon />} />
              <div className="flex flex-col gap-3 text-[9px] font-bold">
                <SkillBar name="Adobe Photoshope" percentage="100%" />
                <SkillBar name="Adobe Illustrator" percentage="80%" />
                <SkillBar name="MS Word" percentage="40%" />
                <SkillBar name="Adobe Indesign" percentage="70%" />
                <SkillBar name="PowerPoint" percentage="80%" />
              </div>
            </div>

            {/* Awards */}
            <div>
              <SectionHeader title="Awards" icon={<TrophyIcon />} />
              <div className="flex flex-col gap-4">
                <div>
                  <h3 className="font-black text-[10px] leading-tight">WEB DEVELOPER</h3>
                  <p className="text-[9px] font-bold text-gray-700 mb-1">Abc Creative Studio, Inc / 2018</p>
                  <p className="text-[9px] leading-tight font-medium">Lorem ipsum dolor sit amet, consectetuer adipiscing elit. Duis tellus. Donec ante dolor, iaculis neula sem.</p>
                </div>
                <div>
                  <h3 className="font-black text-[10px] leading-tight">WEB DEVELOPER</h3>
                  <p className="text-[9px] font-bold text-gray-700 mb-1">Abc Creative Studio, Inc / 2018</p>
                  <p className="text-[9px] leading-tight font-medium">Lorem ipsum dolor sit amet, consectetuer adipiscing elit. Duis tellus. Donec ante dolor, iaculis neula sem.</p>
                </div>
              </div>
            </div>

          </section>

          {/* Work Experience */}
          <section>
            <SectionHeader title="Work Experience" icon={<ScissorsIcon />} />
            <div className="grid grid-cols-2 gap-8 mt-2">
              <WorkBlock 
                date="2010-2011" location="Sweden" 
                title="CHIEF DESIGNER" company="Web Devlopmetnt Ltd."
              />
              <WorkBlock 
                date="2010-2011" location="USA" 
                title="SENERO DESIGNER" company="Devloping House"
              />
              <WorkBlock 
                date="2010-2011" location="Japan" 
                title="JUNIOR ART DIRECTOR" company="Flint Design"
              />
              <WorkBlock 
                date="2010-2011" location="USA" 
                title="GRAPHIC DESIGNER" company="SwiftWeb"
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
        <div className="w-full bg-blue-400 pt-12 pb-6 flex flex-col items-center justify-center relative">
          <div className="absolute top-[4.2rem] w-[65%] border-t-[3px] border-l-[3px] border-r-[3px] border-black h-10 z-0"></div>
          <h1 className="text-4xl font-black tracking-[0.3em] uppercase text-black z-10 bg-blue-400 px-6">
            ALICE HANSON
          </h1>
          <div className="mt-4 bg-[#2c3e50] text-white px-8 py-1.5 font-bold tracking-widest text-[10px] uppercase z-10 border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
            Web & Graphics Designer
          </div>
        </div>

        {/* Content - Page 2 */}
        <div className="flex-1 p-[12mm] pt-[8mm] flex flex-col gap-6">
          
          {/* Education */}
          <section>
            <SectionHeader title="Education" icon={<GraduationIcon />} />
            <div className="grid grid-cols-2 gap-8 mt-2">
              <EduBlock 
                date="2010-2011" location="Sweden" 
                title="MASTER OF DESIGN" institution="Royal College of Art"
              />
              <EduBlock 
                date="2014-2016" location="Sweden" 
                title="BACHELOR ART." institution="University of Chicago"
              />
              <EduBlock 
                date="2012-2013" location="Japan" 
                title="BA GRAPHICE DESIGN" institution="Auburn University"
              />
              <EduBlock 
                date="2017-2018" location="USA" 
                title="MASTER OF DESIGN" institution="Brown University"
              />
            </div>
          </section>

          {/* References */}
          <section>
            <SectionHeader title="References" icon={<TeamIcon />} />
            <div className="grid grid-cols-3 gap-6 mt-4 text-center">
              <ReferenceBlock name="JOHNATHAN SMITH" title="General Manager" company="Design Solution, Australia" phone="+602 94832 7629" email="johnathansmith@gmail.com" />
              <ReferenceBlock name="NATAKIE SMITH" title="General Manager" company="Company Name" phone="+602 94832 7629" email="natakiesmith@gmail.com" />
              <ReferenceBlock name="LINDA CHAPMAN" title="General Manager" company="Company Name" phone="+602 94832 7629" email="lindachapman@gmail.com" />
            </div>
          </section>

          {/* 3-Column Grid (Expertise, Language, Hobbies) */}
          <section className="grid grid-cols-3 gap-6 mt-2">
            
            {/* Expertise */}
            <div>
              <SectionHeader title="Expertise" icon={<LayersIcon />} />
              <ul className="text-[10px] font-bold space-y-2.5 mt-2 list-disc pl-4 marker:text-black">
                <li>UI / UX Design</li>
                <li>Web Design</li>
                <li>Logos & Branding Identity</li>
                <li>Vectors & Illustrations</li>
                <li>Business Cards & Newsletters</li>
                <li>Web Banners & Advertisements</li>
              </ul>
            </div>

            {/* Language */}
            <div>
              <SectionHeader title="Language" icon={<TranslateIcon />} />
              <div className="flex flex-col gap-4 text-[9px] font-bold mt-2">
                <SkillBar name="English" percentage="100%" />
                <SkillBar name="China" percentage="80%" />
                <SkillBar name="Hindi" percentage="40%" />
                <SkillBar name="Greek" percentage="70%" />
              </div>
            </div>

            {/* Hobbies */}
            <div>
              <SectionHeader title="Hobbies" icon={<StarIcon />} />
              <div className="grid grid-cols-3 gap-y-4 gap-x-2 mt-4 text-center">
                <HobbyIcon name="Cinema" icon={<CinemaIcon />} />
                <HobbyIcon name="Music" icon={<MusicIcon />} />
                <HobbyIcon name="Games" icon={<GamesIcon />} />
                <HobbyIcon name="Theatre" icon={<TheatreIcon />} />
                <HobbyIcon name="Books" icon={<BooksIcon />} />
                <HobbyIcon name="Traveling" icon={<PlaneIcon />} />
                <HobbyIcon name="Football" icon={<BallIcon />} />
                <HobbyIcon name="Bicikel" icon={<BikeIcon />} />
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
    <div className="flex items-center gap-2 mb-3 border-b-[3px] border-black pb-1.5">
      <div className="flex items-center justify-center w-6 h-6 shrink-0">
        {icon}
      </div>
      <h2 className="font-black text-sm uppercase tracking-[0.15em] text-black pt-0.5">{title}</h2>
    </div>
  );
}

function SkillBar({ name, percentage }: { name: string; percentage: string }) {
  return (
    <div>
      <div className="flex justify-between items-end mb-1">
        <span>{name}</span>
        <span className="text-[8px]">{percentage}</span>
      </div>
      <div className="w-full h-1.5 border-[1.5px] border-black bg-white rounded-sm overflow-hidden flex">
        <div className="h-full bg-black border-r-[1.5px] border-black" style={{ width: percentage }}></div>
      </div>
    </div>
  );
}

function WorkBlock({ date, location, title, company }: { date: string; location: string; title: string; company: string }) {
  return (
    <div className="flex gap-3">
      <div className="w-[60px] shrink-0 text-[8px] font-bold flex flex-col text-gray-700 leading-tight pt-1">
        <span>{date}</span>
        <span className="flex items-center gap-0.5 mt-0.5 text-black">
          <LocationIcon className="w-2.5 h-2.5" /> {location}
        </span>
      </div>
      <div>
        <h3 className="font-black text-[10.5px] uppercase">
          {title} <span className="text-gray-500 font-bold">/ {company}</span>
        </h3>
        <p className="text-[9.5px] leading-tight font-medium mt-1 mb-1.5">
          Lorem ipsum dolor sit amet, consectetuer adipiscing elit. Donec ante dolor, iaculis nec, gravida ac, curi in, eros. Mauris vestibulum, felis et egestas ullamc.
        </p>
        <ul className="text-[9.5px] font-bold list-disc pl-3 leading-tight space-y-0.5 marker:text-black">
          <li>Lorem ipsum dolor sit amet, consectetur adip.</li>
          <li>Lorem ipsum dolor sit amet, consectetur adip.</li>
        </ul>
      </div>
    </div>
  );
}

function EduBlock({ date, location, title, institution }: { date: string; location: string; title: string; institution: string }) {
  return (
    <div className="flex gap-3">
      <div className="w-[60px] shrink-0 text-[8px] font-bold flex flex-col text-gray-700 leading-tight pt-1">
        <span>{date}</span>
        <span className="flex items-center gap-0.5 mt-0.5 text-black">
          <LocationIcon className="w-2.5 h-2.5" /> {location}
        </span>
      </div>
      <div>
        <h3 className="font-black text-[10.5px] uppercase">
          {title} <span className="text-gray-500 font-bold">/ {institution}</span>
        </h3>
        <p className="text-[9.5px] leading-tight font-medium mt-1 mb-1.5">
          Lorem ipsum dolor sit amet, consectetuer piscing elit modo ligula dolor.massa the company.
        </p>
        <ul className="text-[9.5px] font-bold list-disc pl-3 leading-tight space-y-0.5 marker:text-black">
          <li>Lorem ipsum dolor sit amet, consectetuer adip.</li>
          <li>Lorem ipsum dolor sit amet, consectetuer adip.</li>
        </ul>
      </div>
    </div>
  );
}

function ReferenceBlock({ name, title, company, phone, email }: { name: string; title: string; company: string; phone: string; email: string }) {
  return (
    <div className="flex flex-col items-center">
      <UserIcon className="w-8 h-8 mb-2 text-black" />
      <h3 className="font-black text-[11px] tracking-wide mb-1 uppercase">{name}</h3>
      <p className="text-[9px] font-bold text-gray-700 leading-tight">{title}</p>
      <p className="text-[9px] font-bold text-gray-700 leading-tight mb-1">{company}</p>
      <p className="text-[9px] font-bold leading-tight">{phone}</p>
      <p className="text-[9px] font-bold leading-tight">{email}</p>
    </div>
  );
}

function HobbyIcon({ name, icon }: { name: string; icon: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-1">
      <div className="w-6 h-6 flex items-center justify-center text-black">
        {icon}
      </div>
      <span className="text-[8px] font-bold">{name}</span>
    </div>
  );
}

// --- Thick Black SVGs ---

const iconClass = "w-full h-full fill-none stroke-black stroke-[2.5px] strokeLinecap-round strokeLinejoin-round";
const fillIconClass = "w-full h-full fill-black stroke-black stroke-1";

const UserIcon = ({ className = "w-5 h-5" }) => (
  <svg className={`${className} ${fillIconClass}`} viewBox="0 0 24 24"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>
);
const PhoneIcon = ({ className = "w-4 h-4" }) => (
  <svg className={`${className} ${iconClass}`} viewBox="0 0 24 24"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z"/></svg>
);
const LocationIcon = ({ className = "w-4 h-4" }) => (
  <svg className={`${className} ${iconClass}`} viewBox="0 0 24 24"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>
);
const GlobeIcon = ({ className = "w-4 h-4" }) => (
  <svg className={`${className} ${iconClass}`} viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/><path d="M2 12h20"/></svg>
);
const MailIcon = ({ className = "w-4 h-4" }) => (
  <svg className={`${className} ${iconClass}`} viewBox="0 0 24 24"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><path d="M22 6l-10 7L2 6"/></svg>
);
const TwitterIcon = ({ className = "w-4 h-4" }) => (
  <svg className={`${className} ${iconClass}`} viewBox="0 0 24 24"><path d="M23 3a10.9 10.9 0 01-3.14 1.53 4.48 4.48 0 00-7.86 3v1A10.66 10.66 0 013 4s-4 9 5 13a11.64 11.64 0 01-7 2c9 5 20 0 20-11.5a4.5 4.5 0 00-.08-.83A7.72 7.72 0 0023 3z"/></svg>
);
const FacebookIcon = ({ className = "w-4 h-4" }) => (
  <svg className={`${className} ${iconClass}`} viewBox="0 0 24 24"><path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z"/></svg>
);
const BehanceIcon = ({ className = "w-4 h-4" }) => (
  <svg className={`${className} ${iconClass} p-[2px]`} viewBox="0 0 24 24"><path d="M8 8h3c1.5 0 2.5.5 2.5 1.5S12.5 11 11 11H8M8 11h3.5c1.5 0 3 .5 3 2s-1.5 2-3 2H8V8zm12 3c0-2-1.5-3-3-3s-3 1.5-3 3 1.5 3 3 3h1c0-1 0-1.5 0-1.5h-4M15 6h4"/></svg>
);
const ChartIcon = ({ className = "w-5 h-5" }) => (
  <svg className={`${className} ${iconClass}`} viewBox="0 0 24 24"><path d="M18 20V10M12 20V4M6 20v-4"/></svg>
);
const TrophyIcon = ({ className = "w-5 h-5" }) => (
  <svg className={`${className} ${iconClass}`} viewBox="0 0 24 24"><path d="M8 21h8M12 17v4M7 4h10M4 4h16v3a4 4 0 01-4 4H8a4 4 0 01-4-4V4z"/></svg>
);
const ScissorsIcon = ({ className = "w-5 h-5" }) => (
  <svg className={`${className} ${iconClass}`} viewBox="0 0 24 24"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><line x1="20" y1="4" x2="8.12" y2="15.88"/><line x1="14.47" y1="14.48" x2="20" y2="20"/><line x1="8.12" y1="8.12" x2="12" y2="12"/></svg>
);
const GraduationIcon = ({ className = "w-5 h-5" }) => (
  <svg className={`${className} ${iconClass}`} viewBox="0 0 24 24"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>
);
const TeamIcon = ({ className = "w-5 h-5" }) => (
  <svg className={`${className} ${iconClass}`} viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/></svg>
);
const LayersIcon = ({ className = "w-5 h-5" }) => (
  <svg className={`${className} ${iconClass}`} viewBox="0 0 24 24"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 12 12 17 22 12"/><polyline points="2 17 12 22 22 17"/></svg>
);
const TranslateIcon = ({ className = "w-5 h-5" }) => (
  <svg className={`${className} ${iconClass}`} viewBox="0 0 24 24"><path d="M4 19V5a2 2 0 012-2h12a2 2 0 012 2v14M8 11l4-4 4 4M12 7v8M10 19h4"/></svg>
);
const StarIcon = ({ className = "w-5 h-5" }) => (
  <svg className={`${className} ${iconClass}`} viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
);

// Hobbies
const CinemaIcon = ({ className = "w-full h-full" }) => (
  <svg className={`${className} ${iconClass}`} viewBox="0 0 24 24"><rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18"/><line x1="7" y1="2" x2="7" y2="22"/><line x1="17" y1="2" x2="17" y2="22"/><line x1="2" y1="12" x2="22" y2="12"/><line x1="2" y1="7" x2="7" y2="7"/><line x1="2" y1="17" x2="7" y2="17"/><line x1="17" y1="17" x2="22" y2="17"/><line x1="17" y1="7" x2="22" y2="7"/></svg>
);
const MusicIcon = ({ className = "w-full h-full" }) => (
  <svg className={`${className} ${iconClass}`} viewBox="0 0 24 24"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>
);
const GamesIcon = ({ className = "w-full h-full" }) => (
  <svg className={`${className} ${iconClass}`} viewBox="0 0 24 24"><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="17" cy="10" r="1"/><circle cx="17" cy="14" r="1"/><circle cx="14" cy="12" r="1"/><line x1="6" y1="12" x2="10" y2="12"/><line x1="8" y1="10" x2="8" y2="14"/></svg>
);
const TheatreIcon = ({ className = "w-full h-full" }) => (
  <svg className={`${className} ${iconClass}`} viewBox="0 0 24 24"><path d="M2 10h20v4H2z"/><path d="M12 2v8"/><path d="M12 14v8"/><path d="M4 14l3 8"/><path d="M20 14l-3 8"/><path d="M6 10L3 2"/><path d="M18 10l3-8"/></svg>
);
const BooksIcon = ({ className = "w-full h-full" }) => (
  <svg className={`${className} ${iconClass}`} viewBox="0 0 24 24"><path d="M2 3h6a4 4 0 014 4v14a3 3 0 00-3-3H2z"/><path d="M22 3h-6a4 4 0 00-4 4v14a3 3 0 013-3h7z"/></svg>
);
const PlaneIcon = ({ className = "w-full h-full" }) => (
  <svg className={`${className} ${iconClass}`} viewBox="0 0 24 24"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/></svg>
);
const BallIcon = ({ className = "w-full h-full" }) => (
  <svg className={`${className} ${iconClass}`} viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/><path d="M2 12h20"/></svg>
);
const BikeIcon = ({ className = "w-full h-full" }) => (
  <svg className={`${className} ${iconClass}`} viewBox="0 0 24 24"><circle cx="5.5" cy="17.5" r="3.5"/><circle cx="18.5" cy="17.5" r="3.5"/><path d="M15 6a1 1 0 100-2 1 1 0 000 2zm-3 11.5V14l-3-3 4-3 2 3h2"/></svg>
);
const ChessIcon = ({ className = "w-full h-full" }) => (
  <svg className={`${className} ${iconClass}`} viewBox="0 0 24 24"><path d="M19 22H5l1-5h12l1 5zM12 2l-2 3v3h4V5l-2-3zM9 8h6v3H9zM12 11v6"/></svg>
);