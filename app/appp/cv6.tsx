import React from 'react';

export default function CV6() {
  return (
    <div className="min-h-screen bg-gray-200 py-10 print:bg-white print:py-0 font-sans text-gray-900">
      
      {/* PAGE 1 */}
      <div className="w-[210mm] h-[297mm] bg-white mx-auto shadow-2xl print:shadow-none mb-10 print:mb-0 flex overflow-hidden">
        
        {/* Dark Sidebar */}
        <div className="w-[35%] bg-[#2d2d2d] text-white p-8 flex flex-col gap-8">
          <div className="w-full aspect-square bg-gray-500 rounded-full mb-4 border-4 border-white"></div>
          
          <Section title="Contact Me" dark>
            <div className="text-[10px] space-y-3">
              <p>+123 4567 8953</p>
              <p>your-namemail@domain.co</p>
              <p>www.yourweb.com</p>
              <p>Washington DC - 658 | USA</p>
            </div>
          </Section>

          <Section title="Education" dark>
            <div className="text-[10px] space-y-4">
              <p className="font-bold">2006-2008<br/>BSC IN COMPUTER ENGINEER<br/><span className="font-normal">University / College Name</span></p>
              <p className="font-bold">2006-2008<br/>BSC IN COMPUTER ENGINEER<br/><span className="font-normal">University / College Name</span></p>
              <p className="font-bold">2006-2008<br/>BSC IN COMPUTER ENGINEER<br/><span className="font-normal">University / College Name</span></p>
            </div>
          </Section>

          <Section title="Pro Skill" dark>
            <ul className="text-[10px] list-disc pl-4 space-y-2">
              <li>Global Project Management</li>
              <li>Mobile & Cloud Solutions</li>
              <li>Object-Oriented Methodologies</li>
              <li>Computer Languages</li>
              <li>Graphic Design</li>
              <li>Planning / Event Planning</li>
            </ul>
          </Section>
        </div>

        {/* Light Main */}
        <div className="w-[65%] p-10">
          <h1 className="text-4xl font-black uppercase tracking-widest mb-1">LIAM<br/>BENJAMIN</h1>
          <p className="text-xs font-bold tracking-[0.3em] uppercase bg-black text-white px-2 py-1 inline-block mb-8">Digital Marketers</p>
          
          <Section title="About Me">
            <p className="text-[10px] leading-relaxed text-justify">
              Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled it to make a type specimen book.
            </p>
          </Section>

          <Section title="Work Experience">
            <div className="space-y-6">
              {[1, 2, 3].map((i) => (
                <div key={i}>
                  <h3 className="text-[11px] font-black uppercase">Job Position / Title</h3>
                  <p className="text-[9px] font-bold">Company / Institute Name <span className="ml-4 font-normal">2002 - 2004</span></p>
                  <p className="text-[10px] mt-1 leading-relaxed">Lorem manager with five years of accounting experience in real estate and marketing industries. Fully knowledgeable in general accounting, payroll, budgeting, and journal entry preparation.</p>
                </div>
              ))}
            </div>
          </Section>
        </div>
      </div>

      {/* PAGE 2 */}
      <div className="w-[210mm] h-[297mm] bg-white mx-auto shadow-2xl print:shadow-none flex overflow-hidden">
        
        {/* Dark Sidebar */}
        <div className="w-[35%] bg-[#2d2d2d] text-white p-8">
          <Section title="Follow Me" dark>
            <div className="text-[10px] space-y-3">
              <p>www.twitter.com</p>
              <p>www.linkdin.com</p>
              <p>www.facebook.com</p>
              <p>www.instagram.com</p>
            </div>
          </Section>

          <Section title="Achievement" dark>
            <div className="text-[10px] space-y-4">
              <p className="font-bold">2015 OF THE YEAR<br/>CUSTOMER SERVICE AWARD<br/><span className="font-normal text-[9px]">Institute / Organization Name</span></p>
              <p className="font-bold">2015 OF THE YEAR<br/>CUSTOMER SERVICE AWARD<br/><span className="font-normal text-[9px]">Institute / Organization Name</span></p>
            </div>
          </Section>

          <Section title="Language" dark>
            <div className="text-[10px] space-y-2">
              <p>ENGLISH ■■■■<br/><span className="text-[8px]">native (speaking, reading, writing)</span></p>
              <p>FRENCH ■■■□<br/><span className="text-[8px]">intermediate (speaking, reading)</span></p>
              <p>CHINA ■■■□<br/><span className="text-[8px]">intermediate (speaking, reading)</span></p>
            </div>
          </Section>

          <Section title="Soft Skills" dark>
            <div className="text-[10px] space-y-2">
              <p>Microsoft Word <span className="float-right">■■■■□</span></p>
              <p>Microsoft PowerPoint <span className="float-right">■■■□□</span></p>
              <p>Microsoft Excell <span className="float-right">■■■■■</span></p>
            </div>
          </Section>
        </div>

        {/* Light Main */}
        <div className="w-[65%] p-10">
          <Section title="Experience Continued">
             <div className="space-y-6">
              {[1, 2, 3].map((i) => (
                <div key={i}>
                  <h3 className="text-[11px] font-black uppercase">Job Position / Title</h3>
                  <p className="text-[9px] font-bold">Company / Institute Name <span className="ml-4 font-normal">2002 - 2004</span></p>
                  <p className="text-[10px] mt-1 leading-relaxed">Lorem manager with five years of accounting experience in real estate and marketing industries. Fully knowledgeable in general accounting, payroll, budgeting, and journal entry preparation.</p>
                </div>
              ))}
            </div>
          </Section>

          <Section title="Reference" className="mt-8">
            <div className="grid grid-cols-2 gap-4 text-[9px]">
              <div>
                <p className="font-bold">Job Position / Title<br/>REFERENCE FULL NAME</p>
                <p>Company / Institute Name<br/>P: +123 4567 896</p>
              </div>
              <div>
                <p className="font-bold">Job Position / Title<br/>REFERENCE FULL NAME</p>
                <p>Company / Institute Name<br/>P: +123 4567 896</p>
              </div>
            </div>
          </Section>
        </div>
      </div>
    </div>
  );
}

function Section({ title, children, dark, className = "" }: { title: string, children: React.ReactNode, dark?: boolean, className?: string }) {
  return (
    <div className={`mb-6 ${className}`}>
      <h2 className={`text-[12px] font-black uppercase tracking-wider border-b ${dark ? 'border-white' : 'border-black'} pb-1 mb-4`}>
        {title}
      </h2>
      {children}
    </div>
  );
}