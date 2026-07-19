import React from 'react';

export default function CV7() {
  return (
    <div className="min-h-screen bg-gray-200 py-10 print:bg-white print:py-0 text-[#2b2b2b] font-sans font-medium">
      
      {/* PAGE 1 */}
      <div className="w-[210mm] h-[297mm] bg-white mx-auto shadow-2xl print:shadow-none mb-10 print:mb-0 p-[12mm] box-border relative overflow-hidden">
        
        {/* Strict Grid Layout prevents column blowouts */}
        <div className="grid grid-cols-[2.8fr_7.2fr] gap-[8mm] h-full w-full">
          
          {/* LEFT COLUMN */}
          <div className="flex flex-col h-full min-w-0 pt-2">
            
            {/* Monogram Logo */}
            <div className="flex justify-center mb-10">
              <div className="w-[90px] h-[90px] rounded-full border-[1.5px] border-black flex items-center justify-center shrink-0">
                <span className="text-3xl font-light tracking-widest text-black">R <span className="font-bold mx-1">|</span> A</span>
              </div>
            </div>

            {/* Education Section */}
            <div className="mb-8 w-full">
              <SectionHeaderLeft title="Education" />
              <div className="mt-5 space-y-6 w-full">
                <EducationBlock title="Master of Design" subtitle="University Name Here" date="2012 - 2014" />
                <EducationBlock title="Bachelor of Arts" subtitle="College Name Here" date="2008 - 2012" />
                <EducationBlock title="Design Certification" subtitle="Institute Name Here" date="2007 - 2008" />
              </div>
            </div>

            {/* Pro Skills */}
            <div className="mb-8 w-full flex-1">
              <SectionHeaderLeft title="Pro. Skills" />
              <div className="mt-5 space-y-4 w-full">
                <DottedSkill name="Creative" score={12} />
                <DottedSkill name="Innovative" score={14} />
                <DottedSkill name="Team Work" score={15} />
                <DottedSkill name="Management" score={10} />
                <DottedSkill name="Design" score={12} />
                <DottedSkill name="Development" score={11} />
              </div>
            </div>

          </div>

          {/* RIGHT COLUMN */}
          <div className="flex flex-col h-full min-w-0 pt-2 border-l-[1.5px] border-transparent">
            
            {/* Header Info */}
            <div className="border-t-[1.5px] border-black pt-5 mb-8 w-full">
              <h1 className="text-[34px] font-bold tracking-[0.2em] uppercase leading-none mb-2.5 break-words text-gray-900">
                Robert Anthoni
              </h1>
              <h2 className="text-[11px] font-bold tracking-[0.25em] uppercase text-gray-600 mb-6 break-words">
                Graphic Designer & Web Developer
              </h2>
              
              <div className="flex flex-col gap-2.5 text-[9.5px] text-gray-700 font-semibold w-full">
                <ContactItem icon={<LocationIcon />} text="123 Professional Avenue, City Name, State, 12345, Country" />
                <ContactItem icon={<PhoneIcon />} text="+1 111 - 222 - 3333" />
                <ContactItem icon={<MailIcon />} text="robert.anthoni.professional@gmail.com" />
                <ContactItem icon={<GlobeIcon />} text="www.robertanthonidesigns.com" />
              </div>
            </div>

            {/* Professional Statement */}
            <div className="mb-6 w-full">
              <SectionHeaderRight title="Professional Statement" />
              <p className="text-[10px] leading-[1.8] text-gray-600 break-words mt-3 w-full">
                Maecenas tincidunt ullamcorper tortor non aliquam. Aenean ut lacinia felis. Aenean magna its a laoreet, tincidunt quam emit, vestibulum mauris blandit orci porttitor ligula facilisis cena incidunt ullamcorper portitor non aliquam. Aenean ut lacinia felis. Aenean at magna laoreet, tincidunt quam porttilor mauris. Sed blandit porttilor ligula porttilor, facilisis aecenas incidunt personal.
              </p>
            </div>

            {/* Work Experience */}
            <div className="w-full">
              <SectionHeaderRight title="Work Experience" />
              <div className="mt-4 space-y-5 w-full">
                <ExperienceBlock 
                  date="Present" 
                  title="Web Developer / Creative Company" 
                  desc="Maecenas tincidunt ullamcorper tortor non aliquam. Aenean ut lacinia felis. Aenean magna its a laoreet, tincidunt quam emit, vestibulum mauris blandit orci porttitor ligula facilisis cena incidunt ullamcorper portitor aliquam lacinia felis ligula porttitor incidunt incidunt ullamcorper porttilor."
                />
                <ExperienceBlock 
                  date="2015-2017" 
                  title="Senior Designer / Marketing Agency" 
                  desc="Aenean ut lacinia felis. Aenean magna its a laoreet, tincidunt quam emit, vestibulum mauris blandit orci porttitor ligula facilisis cena incidunt ullamcorper portitor aliquam lacinia felis ligula porttitor incidunt."
                />
                <ExperienceBlock 
                  date="2012-2015" 
                  title="Graphic Designer / Tech Startup" 
                  desc="Maecenas tincidunt ullamcorper tortor non aliquam. Aenean magna its a laoreet, tincidunt quam emit, vestibulum mauris blandit orci porttitor ligula facilisis cena incidunt ullamcorper."
                />
              </div>
            </div>

            {/* Hobbies & Interests - Anchored to bottom */}
            <div className="w-full mt-auto pt-6">
               <SectionHeaderRight title="Hobbies & Interests" />
               <div className="flex items-center justify-between mt-4 text-gray-800 px-4 w-full">
                  <AirplaneIcon />
                  <CarIcon />
                  <DumbbellIcon />
                  <CameraIcon />
                  <BallIcon />
                  <KayakIcon />
                  <BikeIcon />
               </div>
            </div>

          </div>
        </div>
      </div>

      {/* PAGE BREAK FOR PDF */}
      <div className="break-before-page"></div>

      {/* PAGE 2 */}
      <div className="w-[210mm] h-[297mm] bg-white mx-auto shadow-2xl print:shadow-none p-[12mm] box-border relative overflow-hidden">
        
        {/* Strict Grid Layout */}
        <div className="grid grid-cols-[2.8fr_7.2fr] gap-[8mm] h-full w-full">
          
          {/* LEFT COLUMN */}
          <div className="flex flex-col h-full min-w-0 pt-2">
            
            {/* Tech Skills */}
            <div className="mb-8 w-full mt-1">
              <SectionHeaderLeft title="Tech. Skills" />
              <div className="mt-5 space-y-4 w-full">
                <DottedSkill name="Adobe Photoshop" score={14} />
                <DottedSkill name="Adobe Illustrator" score={13} />
                <DottedSkill name="Adobe InDesign" score={12} />
                <DottedSkill name="HTML & CSS" score={15} />
                <DottedSkill name="JavaScript" score={13} />
                <DottedSkill name="UI/UX Wireframing" score={11} />
              </div>
            </div>

            {/* Awards */}
            <div className="mb-8 w-full">
              <SectionHeaderLeft title="Awards" />
              <div className="mt-5 space-y-6 w-full">
                <EducationBlock title="Graphic Design Award" subtitle="Creative Agency Name" date="11 - May - 2011" />
                <EducationBlock title="Web Dev Achievement" subtitle="Tech Organization" date="14 - Aug - 2014" />
              </div>
            </div>

            {/* Social */}
            <div className="w-full">
              <SectionHeaderLeft title="Social" />
              <div className="flex flex-col items-center gap-5 mt-5 text-[9.5px] text-gray-600 font-semibold w-full">
                <div className="flex flex-col items-center gap-1.5 w-full">
                  <span className="text-gray-900"><SocialFacebook /></span>
                  <span className="break-all text-center w-full px-2">username/facebook.com</span>
                </div>
                <div className="flex flex-col items-center gap-1.5 w-full">
                  <span className="text-gray-900"><SocialTwitter /></span>
                  <span className="break-all text-center w-full px-2">username/twitter.com</span>
                </div>
                <div className="flex flex-col items-center gap-1.5 w-full">
                  <span className="text-gray-900"><SocialInstagram /></span>
                  <span className="break-all text-center w-full px-2">username/instagram.com</span>
                </div>
              </div>
            </div>

          </div>

          {/* RIGHT COLUMN */}
          <div className="flex flex-col h-full min-w-0 pt-2">
            
            {/* Experience Continued */}
            <div className="w-full mt-1">
              <SectionHeaderRight title="Experience Continued" />
              <div className="mt-4 space-y-5 w-full">
                <ExperienceBlock 
                  date="2010-2012" 
                  title="Junior Developer / Dev Studio" 
                  desc="Maecenas tincidunt ullamcorper tortor non aliquam. Aenean ut lacinia felis. Aenean magna its a laoreet, tincidunt quam emit, vestibulum mauris blandit orci porttitor ligula facilisis cena incidunt ullamcorper portitor aliquam lacinia felis ligula porttitor incidunt incidunt ullamcorper porttilor."
                />
                <ExperienceBlock 
                  date="2008-2010" 
                  title="Intern Designer / Local Firm" 
                  desc="Vestibulum mauris blandit orci porttitor ligula facilisis cena incidunt ullamcorper portitor aliquam lacinia felis ligula porttitor incidunt incidunt ullamcorper porttilor. Maecenas tincidunt ullamcorper tortor non aliquam."
                />
                <ExperienceBlock 
                  date="2007-2008" 
                  title="Freelance Web Editor" 
                  desc="Aenean ut lacinia felis. Aenean magna its a laoreet, tincidunt quam emit, vestibulum mauris blandit orci porttitor ligula facilisis cena incidunt ullamcorper portitor aliquam lacinia felis ligula porttitor incidunt."
                />
                <ExperienceBlock 
                  date="2006-2007" 
                  title="Academic Design Assistant" 
                  desc="Maecenas tincidunt ullamcorper tortor non aliquam. Aenean magna its a laoreet, tincidunt quam emit, vestibulum mauris blandit orci porttitor ligula facilisis cena incidunt ullamcorper."
                />
              </div>
            </div>

            {/* References - Anchored to bottom */}
            <div className="w-full mt-auto pt-6">
              <SectionHeaderRight title="References" />
              <div className="mt-5 grid grid-cols-2 gap-x-6 gap-y-6 w-full">
                <ReferenceBlock name="Cristian Brenner" title="Creative Director" />
                <ReferenceBlock name="Samantha Paul" title="Marketing Manager" />
                <ReferenceBlock name="Mark Jacobs" title="Lead Engineer" />
                <ReferenceBlock name="Emily Blunt" title="Head of Design" />
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}

// --- BULLETPROOF UI COMPONENTS (No Flexbox Breakouts) ---

const SectionHeaderLeft = ({ title }: { title: string }) => (
  <div className="border-y-[1.5px] border-black py-2.5 mb-4 text-center w-full">
    <h2 className="text-[11px] font-bold tracking-[0.2em] uppercase text-gray-900 break-words">{title}</h2>
  </div>
);

const SectionHeaderRight = ({ title }: { title: string }) => (
  <div className="border-y-[1.5px] border-black py-2.5 mb-4 w-full">
    <h2 className="text-[11px] font-bold tracking-[0.2em] uppercase text-gray-900 break-words">{title}</h2>
  </div>
);

// Ensures long email addresses or addresses don't push the layout wide
const ContactItem = ({ icon, text }: { icon: React.ReactNode, text: string }) => (
  <div className="grid grid-cols-[20px_1fr] items-start w-full">
    <div className="pt-0.5">{icon}</div>
    <div className="break-words min-w-0 pr-2">{text}</div>
  </div>
);

const EducationBlock = ({ title, subtitle, date }: { title: string, subtitle: string, date: string }) => (
  <div className="text-center w-full px-2">
    <h3 className="text-[10px] font-bold uppercase mb-0.5 break-words text-gray-900">{title}</h3>
    <p className="text-[9.5px] text-gray-600 mb-0.5 break-words">{subtitle}</p>
    <p className="text-[8.5px] text-gray-400 italic">{date}</p>
  </div>
);

const DottedSkill = ({ name, score, max = 15 }: { name: string, score: number, max?: number }) => (
  <div className="text-center w-full">
    <h3 className="text-[9.5px] font-bold tracking-widest uppercase mb-1.5 break-words text-gray-900">{name}</h3>
    <div className="flex justify-center gap-[2px] flex-wrap max-w-full px-1">
      {[...Array(max)].map((_, i) => (
        <div key={i} className={`w-1.5 h-1.5 rounded-full shrink-0 ${i < score ? 'bg-black' : 'bg-gray-300'}`}></div>
      ))}
    </div>
  </div>
);

// Uses CSS Grid so the left date column stays exactly 60px and the description takes the rest safely.
const ExperienceBlock = ({ date, title, desc }: { date: string, title: string, desc: string }) => (
  <div className="grid grid-cols-[60px_1fr] gap-4 w-full">
    <div className="pt-0.5">
      <p className="text-[9px] font-bold uppercase text-gray-800 break-words">{date}</p>
    </div>
    <div className="min-w-0 w-full">
      <h3 className="text-[10.5px] font-bold uppercase mb-1.5 text-gray-900 break-words pr-2">{title}</h3>
      <p className="text-[10px] leading-[1.8] text-left text-gray-600 break-words pr-4">{desc}</p>
    </div>
  </div>
);

const ReferenceBlock = ({ name, title }: { name: string, title: string }) => (
  <div className="text-center flex flex-col items-center w-full min-w-0">
    <h4 className="text-[10px] font-bold uppercase text-gray-900 break-words">{name}</h4>
    <p className="text-[9px] text-gray-500 mb-1.5 break-words">{title}</p>
    <p className="text-[9px] text-gray-300 font-bold mb-1.5">{'< >'}</p>
    <p className="text-[9px] text-gray-600 font-semibold break-words">111 - 333 - 4444</p>
    <p className="text-[9px] text-gray-600 font-semibold break-all px-2">reference@email.com</p>
  </div>
);


// --- Safe Scalable SVG Icons ---
const iconClass = "w-3.5 h-3.5 fill-none stroke-current stroke-[2px] strokeLinecap-round strokeLinejoin-round shrink-0 text-gray-800";

const LocationIcon = () => <svg className={iconClass} viewBox="0 0 24 24"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>;
const PhoneIcon = () => <svg className={iconClass} viewBox="0 0 24 24"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z"/></svg>;
const MailIcon = () => <svg className={iconClass} viewBox="0 0 24 24"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><path d="M22 6l-10 7L2 6"/></svg>;
const GlobeIcon = () => <svg className={iconClass} viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/><path d="M2 12h20"/></svg>;

// Social Icons
const SocialFacebook = () => <svg className="w-4 h-4 fill-none stroke-current stroke-[1.5px] strokeLinecap-round strokeLinejoin-round shrink-0" viewBox="0 0 24 24"><path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z"/></svg>;
const SocialTwitter = () => <svg className="w-4 h-4 fill-none stroke-current stroke-[1.5px] strokeLinecap-round strokeLinejoin-round shrink-0" viewBox="0 0 24 24"><path d="M23 3a10.9 10.9 0 01-3.14 1.53 4.48 4.48 0 00-7.86 3v1A10.66 10.66 0 013 4s-4 9 5 13a11.64 11.64 0 01-7 2c9 5 20 0 20-11.5a4.5 4.5 0 00-.08-.83A7.72 7.72 0 0023 3z"/></svg>;
const SocialInstagram = () => <svg className="w-4 h-4 fill-none stroke-current stroke-[1.5px] strokeLinecap-round strokeLinejoin-round shrink-0" viewBox="0 0 24 24"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>;

// Hobbies Icons
const hobbyClass = "w-5 h-5 fill-none stroke-gray-900 stroke-[1.5px] strokeLinecap-round strokeLinejoin-round shrink-0";
const AirplaneIcon = () => <svg className={hobbyClass} viewBox="0 0 24 24"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/></svg>;
const CarIcon = () => <svg className={hobbyClass} viewBox="0 0 24 24"><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 002 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/></svg>;
const DumbbellIcon = () => <svg className={hobbyClass} viewBox="0 0 24 24"><path d="M14.4 14.4l-4.8-4.8M19.3 9.7l2.8 2.8c.8.8.8 2 0 2.8l-1.4 1.4c-.8.8-2 .8-2.8 0l-2.8-2.8M4.7 14.3l-2.8-2.8c-.8-.8-.8-2 0-2.8l1.4-1.4c.8-.8 2-.8 2.8 0l2.8 2.8"/></svg>;
const CameraIcon = () => <svg className={hobbyClass} viewBox="0 0 24 24"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>;
const BallIcon = () => <svg className={hobbyClass} viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/><path d="M2 12h20"/></svg>;
const KayakIcon = () => <svg className={hobbyClass} viewBox="0 0 24 24"><path d="M13.5 10.5L21 3M3 21l7.5-7.5"/><circle cx="10" cy="10" r="2"/><path d="M19.7 17.6l-2-2c-.9-.9-2.3-.9-3.2 0L3 21l8-2 3.6-3.6c.9-.9 2.3-.9 3.2 0l2 2"/></svg>;
const BikeIcon = () => <svg className={hobbyClass} viewBox="0 0 24 24"><circle cx="5.5" cy="17.5" r="3.5"/><circle cx="18.5" cy="17.5" r="3.5"/><path d="M15 6a1 1 0 1 0 0-2 1 1 0 0 0 0 2zm-3 11.5V14l-3-3 4-3 2 3h2"/></svg>;