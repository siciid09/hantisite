import React from 'react';

// --- TypeScript Interfaces ---
interface SectionHeaderProps {
  title: string;
  icon?: React.ReactNode;
}

interface TimelineItemProps {
  date: string;
  title: string;
  subtitle?: string;
  description: string;
}

interface SkillBarProps {
  name: string;
  percentage: number; // 0 to 100
}

interface ReferenceItemProps {
  name: string;
  title: string;
  phone: string;
  email: string;
  web?: string;
}

interface SocialItemProps {
  platform: string;
  username: string;
  icon: React.ReactNode;
}

export default function CV4() {
  return (
    <div className="min-h-screen bg-gray-200 py-10 print:bg-white print:py-0 text-[#1a1a1a] font-sans font-light">
      
      {/* PAGE 1 */}
      <div className="w-[210mm] h-[297mm] bg-white mx-auto shadow-2xl print:shadow-none mb-10 print:mb-0 p-[12mm] box-border relative">
        <div className="border border-black w-full h-full flex flex-col">
          
          {/* HEADER ROW */}
          <div className="flex border-b border-black h-[140px] shrink-0">
            {/* Left Header - Avatar */}
            <div className="w-[35%] border-r border-black p-6 flex items-center gap-3">
              <div className="w-[80px] h-[80px] bg-gray-200 grayscale overflow-hidden">
                <svg className="w-full h-full text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="flex h-[80px] py-1 gap-1">
                <div className="border-l border-black flex items-center justify-center pl-1">
                  <span className="text-[7px] uppercase tracking-widest text-gray-500 [writing-mode:vertical-rl] rotate-180">1989 - 2018</span>
                </div>
                <div className="border-l border-black flex items-center justify-center pl-1">
                  <span className="text-[7px] uppercase tracking-widest text-gray-500 [writing-mode:vertical-rl] rotate-180">From United States</span>
                </div>
              </div>
            </div>
            {/* Right Header - Name & Title */}
            <div className="w-[65%] p-8 flex flex-col justify-center">
              <h1 className="text-4xl font-bold tracking-[0.2em] uppercase mb-2">Jameson Fahey</h1>
              <h2 className="text-xs font-bold tracking-[0.25em] text-gray-500 uppercase">Front End Developer</h2>
            </div>
          </div>

          {/* CONTENT ROW */}
          <div className="flex flex-1 overflow-hidden">
            
            {/* Left Column Page 1 */}
            <div className="w-[35%] border-r border-black flex flex-col">
              
              <div className="p-6 border-b border-black">
                <SectionHeader title="Profile" icon={<ProfileIcon />} />
                <p className="text-[9px] leading-relaxed text-justify text-gray-700 mt-4">
                  Lorem ipsum dolor sit amet, consectetur adipiscing elit. Fusce semper varius auctor. Cras a nisl mi. Phasellus ac odio magna. Phasellus accumsan erat massa, at accumsan quam consequat a. Suspendisse eu tempor quam. Suspendisse malesuada libero quam, ut imperdiet turpis blandit eget. Cras non rutrum mauris praesent vehicula arcu nec magna.
                </p>
              </div>

              <div className="p-6 border-b border-black">
                <SectionHeader title="Expertise" icon={<ExpertiseIcon />} />
                <ul className="text-[10px] space-y-4 mt-6 text-gray-800">
                  <li className="flex items-center gap-3"><span className="w-1 h-1 bg-black rounded-full shrink-0"></span> Global Project Management</li>
                  <li className="flex items-center gap-3"><span className="w-1 h-1 bg-black rounded-full shrink-0"></span> Computer Languages</li>
                  <li className="flex items-center gap-3"><span className="w-1 h-1 bg-black rounded-full shrink-0"></span> Quality Control</li>
                  <li className="flex items-center gap-3"><span className="w-1 h-1 bg-black rounded-full shrink-0"></span> Object-oriented Methodologies</li>
                  <li className="flex items-center gap-3"><span className="w-1 h-1 bg-black rounded-full shrink-0"></span> Public Relations</li>
                  <li className="flex items-center gap-3"><span className="w-1 h-1 bg-black rounded-full shrink-0"></span> Report Writing</li>
                  <li className="flex items-center gap-3"><span className="w-1 h-1 bg-black rounded-full shrink-0"></span> Staff Development</li>
                  <li className="flex items-center gap-3"><span className="w-1 h-1 bg-black rounded-full shrink-0"></span> Event Management</li>
                  <li className="flex items-center gap-3"><span className="w-1 h-1 bg-black rounded-full shrink-0"></span> Mobile & Cloud Solutions</li>
                </ul>
              </div>

              <div className="p-6 flex-1">
                <SectionHeader title="Contact" icon={<ContactIcon />} />
                <div className="text-[9px] space-y-4 mt-6 text-gray-800 font-medium">
                  <div className="flex items-center gap-4">
                    <PhoneIcon className="w-3.5 h-3.5" /> +123 4567 8953
                  </div>
                  <div className="flex items-center gap-4">
                    <MailIcon className="w-3.5 h-3.5" /> yourexample@example.com
                  </div>
                  <div className="flex items-center gap-4">
                    <GlobeIcon className="w-3.5 h-3.5" /> www.websiteexample.com
                  </div>
                </div>
              </div>

            </div>

            {/* Right Column Page 1 */}
            <div className="w-[65%] flex flex-col">
              
              <div className="p-8 border-b border-black">
                <SectionHeader title="Education" icon={<EducationIcon />} />
                <div className="mt-6 space-y-6">
                  <TimelineItem 
                    date="2012 - 2015" title="ENTER YOUR DEGREE NAME HERE" subtitle="University / College Name | Address" 
                    description="* Lorem ipsum dolor sit amet, consectetur adipiscing elit. Aenean fringilla mauris non erat rhoncus, sit amet gravida nulla fringilla." 
                  />
                  <TimelineItem 
                    date="2012 - 2015" title="ENTER YOUR DEGREE NAME HERE" subtitle="University / College Name | Address" 
                    description="* Lorem ipsum dolor sit amet, consectetur adipiscing elit. Aenean fringilla mauris non erat rhoncus, sit amet gravida nulla fringilla." 
                  />
                </div>
              </div>

              <div className="p-8 flex-1">
                <SectionHeader title="Work Experience" icon={<WorkIcon />} />
                <div className="mt-6 space-y-6">
                  <TimelineItem 
                    date="2012 - 2015" title="ENTER YOUR JOB TITLE HERE" subtitle="Company Name | Address" 
                    description="Lorem ipsum dolor sit amet, consectetur adipiscing elit. Quisque laoreet, quam non suscipit commodo, lacus sapien semper lectus, id pellentesque massa tellus non orci. Proin vulputate, risus semper cursus aliquet, eros sapien condimentum urna, eu porta nibh lacus eu ligula. Aliquam eu urna vel tellus accumsan dictum et sed ligula. Nulla at ligula ipsum. Quisque lacus quam, dictum ut dapibus." 
                  />
                  <TimelineItem 
                    date="2012 - 2015" title="ENTER YOUR JOB TITLE HERE" subtitle="Company Name | Address" 
                    description="Lorem ipsum dolor sit amet, consectetur adipiscing elit. Quisque laoreet, quam non suscipit commodo, lacus sapien semper lectus, id pellentesque massa tellus non orci. Proin vulputate, risus semper cursus aliquet, eros sapien condimentum urna, eu porta nibh lacus eu ligula. Aliquam eu urna vel tellus accumsan dictum et sed ligula. Nulla at ligula ipsum. Quisque lacus quam, dictum ut dapibus." 
                  />
                  <TimelineItem 
                    date="2012 - 2015" title="ENTER YOUR JOB TITLE HERE" subtitle="Company Name | Address" 
                    description="Lorem ipsum dolor sit amet, consectetur adipiscing elit. Quisque laoreet, quam non suscipit commodo, lacus sapien semper lectus, id pellentesque massa tellus non orci. Proin vulputate, risus semper cursus aliquet, eros sapien condimentum urna, eu porta nibh lacus eu ligula. Aliquam eu urna vel tellus accumsan dictum et sed ligula. Nulla at ligula ipsum. Quisque lacus quam, dictum ut dapibus." 
                  />
                </div>
              </div>

            </div>
          </div>

        </div>
      </div>

      {/* PAGE BREAK FOR PDF */}
      <div className="break-before-page"></div>

      {/* PAGE 2 */}
      <div className="w-[210mm] h-[297mm] bg-white mx-auto shadow-2xl print:shadow-none p-[12mm] box-border relative">
        <div className="border border-black w-full h-full flex overflow-hidden">
          
          {/* Left Column Page 2 */}
          <div className="w-[35%] border-r border-black flex flex-col">
            
            <div className="p-6 border-b border-black">
              <SectionHeader title="Skills" icon={<SkillsIcon />} />
              <div className="mt-6 space-y-4">
                <SkillBar name="Photoshop" percentage={65} />
                <SkillBar name="Illustrator" percentage={80} />
                <SkillBar name="InDesign" percentage={90} />
                <SkillBar name="Microfost Office" percentage={75} />
                <SkillBar name="Dreamweaver" percentage={85} />
                <SkillBar name="After Effects" percentage={40} />
                <SkillBar name="Keynote" percentage={95} />
              </div>
            </div>

            <div className="p-6 border-b border-black">
              <SectionHeader title="Interests" icon={<InterestsIcon />} />
              <ul className="text-[10px] space-y-4 mt-6 text-gray-800">
                <li className="flex items-center gap-3"><span className="w-1 h-1 bg-black rounded-full shrink-0"></span> Science Experiment</li>
                <li className="flex items-center gap-3"><span className="w-1 h-1 bg-black rounded-full shrink-0"></span> Wild Photography</li>
                <li className="flex items-center gap-3"><span className="w-1 h-1 bg-black rounded-full shrink-0"></span> Video Gaming</li>
                <li className="flex items-center gap-3"><span className="w-1 h-1 bg-black rounded-full shrink-0"></span> Computer Programming</li>
                <li className="flex items-center gap-3"><span className="w-1 h-1 bg-black rounded-full shrink-0"></span> Freestyle Football</li>
              </ul>
            </div>

            <div className="p-6 border-b border-black">
              <SectionHeader title="Language" icon={<LanguageIcon />} />
              <div className="mt-6 space-y-4 text-[10px] text-gray-800">
                <div className="flex justify-between items-center pr-4">
                  <span className="font-medium">English :</span> <span className="text-gray-500 italic">(Native Speaker)</span>
                </div>
                <div className="flex justify-between items-center pr-4">
                  <span className="font-medium">Spanish :</span> <span className="text-gray-500 italic">(Fluent / Bilingual)</span>
                </div>
                <div className="flex justify-between items-center pr-4">
                  <span className="font-medium">Italian :</span> <span className="text-gray-500 italic">(Basic Knowledge)</span>
                </div>
              </div>
            </div>

            <div className="p-6 flex-1">
              <SectionHeader title="Social" icon={<SocialHeaderIcon />} />
              <div className="mt-6 space-y-4 text-[9px]">
                <SocialItem icon={<LinkedinIcon />} platform="in" username="linkedin.com/yourname" />
                <SocialItem icon={<FacebookIcon />} platform="f" username="username" />
                <SocialItem icon={<SkypeIcon />} platform="S" username="username" />
                <SocialItem icon={<InstagramIcon />} platform="ig" username="username" />
              </div>
            </div>

          </div>

          {/* Right Column Page 2 */}
          <div className="w-[65%] flex flex-col">
            
            <div className="p-8 border-b border-black">
              <SectionHeader title="Achievements" icon={<AchievementsIcon />} />
              <div className="mt-6 space-y-6">
                <TimelineItem 
                  date="2012" title="ENTER YOUR AWARD NAME HERE" subtitle="Company / Institute Name | Address" 
                  description="* Lorem ipsum dolor sit amet, consectetur adipiscing elit. Aenean fringilla mauris non erat rhoncus, sit amet gravida nulla fringilla." 
                />
                <TimelineItem 
                  date="2015" title="ENTER YOUR AWARD NAME HERE" subtitle="Company / Institute Name | Address" 
                  description="* Lorem ipsum dolor sit amet, consectetur adipiscing elit. Aenean fringilla mauris non erat rhoncus, sit amet gravida nulla fringilla." 
                />
                <TimelineItem 
                  date="2018" title="ENTER YOUR AWARD NAME HERE" subtitle="Company / Institute Name | Address" 
                  description="* Lorem ipsum dolor sit amet, consectetur adipiscing elit. Aenean fringilla mauris non erat rhoncus, sit amet gravida nulla fringilla." 
                />
              </div>
            </div>

            <div className="p-8 border-b border-black flex-1">
              <SectionHeader title="Work Experience" subtitle="(CONTINUED)" icon={<WorkIcon />} />
              <div className="mt-6 space-y-6">
                <TimelineItem 
                  date="2012 - 2015" title="ENTER YOUR JOB TITLE HERE" subtitle="Company Name | Address" 
                  description="Lorem ipsum dolor sit amet, consectetur adipiscing elit. Quisque laoreet, quam non suscipit commodo, lacus sapien semper lectus, id pellentesque massa tellus non orci. Proin vulputate, risus semper cursus aliquet, eros sapien condimentum urna, eu porta nibh lacus eu ligula. Aliquam eu urna vel tellus accumsan dictum et sed ligula. Nulla at ligula ipsum. Quisque lacus quam, dictum ut dapibus." 
                />
                <TimelineItem 
                  date="2012 - 2015" title="ENTER YOUR JOB TITLE HERE" subtitle="Company Name | Address" 
                  description="Lorem ipsum dolor sit amet, consectetur adipiscing elit. Quisque laoreet, quam non suscipit commodo, lacus sapien semper lectus, id pellentesque massa tellus non orci. Proin vulputate, risus semper cursus aliquet, eros sapien condimentum urna, eu porta nibh lacus eu ligula. Aliquam eu urna vel tellus accumsan dictum et sed ligula. Nulla at ligula ipsum. Quisque lacus quam, dictum ut dapibus." 
                />
              </div>
            </div>

            <div className="p-8 h-[220px]">
              <SectionHeader title="References" icon={<ReferencesIcon />} />
              <div className="mt-6 grid grid-cols-2 gap-8 text-[9px] text-gray-800">
                <ReferenceItem 
                  name="PERSON FULL NAME" title="Your Job Title | Company or Institute" 
                  phone="+123 4567 896" email="your.mail@example.com" web="www.yourwebsiteexample.com" 
                />
                <ReferenceItem 
                  name="PERSON FULL NAME" title="Your Job Title | Company or Institute" 
                  phone="+123 4567 896" email="your.mail@example.com" web="www.yourwebsiteexample.com" 
                />
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}

// --- Helper Components ---

function SectionHeader({ title, subtitle, icon }: SectionHeaderProps & { subtitle?: string }) {
  return (
    <div className="flex justify-between items-end border-b border-black pb-2">
      <h2 className="text-[12px] font-bold tracking-[0.2em] uppercase flex items-center gap-2">
        {title} <span className="text-[9px] font-normal tracking-normal text-gray-500">{subtitle}</span>
      </h2>
      <div className="text-gray-800 w-5 h-5 flex justify-center items-center">
        {icon}
      </div>
    </div>
  );
}

function TimelineItem({ date, title, subtitle, description }: TimelineItemProps) {
  return (
    <div className="flex gap-4">
      <div className="w-[80px] shrink-0 border-b border-black h-fit pb-1 pt-0.5">
        <span className="text-[9px] tracking-wide text-gray-700 font-medium">{date}</span>
      </div>
      <div>
        <h3 className="text-[10px] font-bold tracking-wide text-black uppercase">{title}</h3>
        {subtitle && <p className="text-[9px] text-gray-500 italic mt-0.5 mb-2">{subtitle}</p>}
        <p className="text-[9.5px] leading-relaxed text-gray-700 text-justify">{description}</p>
      </div>
    </div>
  );
}

function SkillBar({ name, percentage }: SkillBarProps) {
  return (
    <div className="flex items-center gap-3">
      <span className="text-[9px] w-[80px] shrink-0 font-medium">{name}</span>
      <div className="flex-1 relative h-[1px] bg-black">
        <div 
          className="absolute top-1/2 -translate-y-1/2 w-2 h-2 border border-black bg-white rounded-full shadow-sm"
          style={{ left: `calc(${percentage}% - 4px)` }}
        ></div>
      </div>
    </div>
  );
}

function ReferenceItem({ name, title, phone, email, web }: ReferenceItemProps) {
  return (
    <div>
      <h3 className="font-bold text-[10px] tracking-wider mb-0.5">{name}</h3>
      <p className="text-[8.5px] text-gray-500 italic border-b border-gray-300 pb-1.5 mb-2">{title}</p>
      <p className="mb-0.5"><span className="font-medium">Phone:</span> {phone}</p>
      <p className="mb-0.5"><span className="font-medium">Email:</span> {email}</p>
      {web && <p><span className="font-medium">Web:</span> {web}</p>}
    </div>
  );
}

function SocialItem({ icon, platform, username }: SocialItemProps) {
  return (
    <div className="flex items-center gap-4">
      <div className="w-5 h-5 flex items-center justify-center font-bold text-gray-800">
        {icon || platform}
      </div>
      <span className="font-medium text-gray-700">{username}</span>
    </div>
  );
}

// --- Thin Minimalist SVG Icons (Tailored to image style) ---
const strokeClass = "w-full h-full fill-none stroke-black stroke-[1.2px] strokeLinecap-round strokeLinejoin-round";

const ProfileIcon = () => <svg className={strokeClass} viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>;
const EducationIcon = () => <svg className={strokeClass} viewBox="0 0 24 24"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>;
const ExpertiseIcon = () => <svg className={strokeClass} viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>;
const WorkIcon = () => <svg className={strokeClass} viewBox="0 0 24 24"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v16"/></svg>;
const ContactIcon = () => <svg className={strokeClass} viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M16 8v5a3 3 0 006 0v-1a10 10 0 10-3.92 7.94"/><circle cx="12" cy="12" r="4"/></svg>;
const SkillsIcon = () => <svg className={strokeClass} viewBox="0 0 24 24"><path d="M12 22v-5m-4 5v-3m8 3v-7m-8-8H4m16 0h-4M6 10v4m12-4v4m-8-2h4"/></svg>;
const AchievementsIcon = () => <svg className={strokeClass} viewBox="0 0 24 24"><path d="M8 21h8M12 17v4M7 4h10M4 4h16v3a4 4 0 01-4 4H8a4 4 0 01-4-4V4z"/></svg>;
const InterestsIcon = () => <svg className={strokeClass} viewBox="0 0 24 24"><path d="M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.77-3.77a6 6 0 01-7.94 9.36l-7.53 7.53a1 1 0 01-1.42-1.42l7.53-7.53a6 6 0 019.36-7.94l-3.77 3.77a1 1 0 000 1.42z"/></svg>;
const LanguageIcon = () => <svg className={strokeClass} viewBox="0 0 24 24"><path d="M4 5h16M4 12h16M4 19h8M12 5l-8 14"/></svg>;
const SocialHeaderIcon = () => <svg className={strokeClass} viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/></svg>;
const ReferencesIcon = () => <svg className={strokeClass} viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="20" y1="8" x2="20" y2="14"/><line x1="23" y1="11" x2="17" y2="11"/></svg>;

// Contact inline icons
const PhoneIcon = ({ className }: { className?: string }) => <svg className={className + " " + strokeClass} viewBox="0 0 24 24"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z"/></svg>;
const MailIcon = ({ className }: { className?: string }) => <svg className={className + " " + strokeClass} viewBox="0 0 24 24"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><path d="M22 6l-10 7L2 6"/></svg>;
const GlobeIcon = ({ className }: { className?: string }) => <svg className={className + " " + strokeClass} viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/><path d="M2 12h20"/></svg>;

// Social item icons
const LinkedinIcon = () => <svg className={strokeClass} viewBox="0 0 24 24"><path d="M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6zM2 9h4v12H2z"/><circle cx="4" cy="4" r="2"/></svg>;
const FacebookIcon = () => <svg className={strokeClass} viewBox="0 0 24 24"><path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z"/></svg>;
const SkypeIcon = () => <svg className={strokeClass} viewBox="0 0 24 24"><path d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8z"/></svg>;
const InstagramIcon = () => <svg className={strokeClass} viewBox="0 0 24 24"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>;