import React from 'react';

// --- TypeScript Interfaces ---
interface EducationItem {
  institution: string;
  degree: string;
  years: string;
}

interface ExperienceItem {
  title: string;
  company: string;
  years: string;
  description: string;
}

interface SkillItem {
  name: string;
  score: number; // out of 10
}

export default function CV8() {
  return (
    <div className="min-h-screen bg-gray-600 py-10 print:bg-white print:py-0 text-black font-sans">
      
      <div className="w-[210mm] h-[297mm] bg-[#f9f9f9] mx-auto shadow-2xl print:shadow-none box-border flex flex-col relative overflow-hidden">
        
        {/* HEADER */}
        <header className="pt-14 pb-4 px-14">
          <h1 className="text-[3.2rem] font-bold text-gray-900 leading-none tracking-tight">
            Mubarik Osman
          </h1>
          <h2 className="text-2xl text-gray-800 mt-1 mb-6 font-light">
            Software Engineer & Founder
          </h2>
          
          <div className="border-t-[1.5px] border-black"></div>
          
          <div className="flex justify-between pt-2 pb-1 text-[10px] font-semibold text-gray-900 tracking-wide">
            <span>Hargeisa, Woqooyi Galbeed, Somalia</span>
            <span>+252 XX XXXX XXX</span>
          </div>
          
          <div className="flex justify-between pb-2 text-[10px] font-semibold text-gray-900 tracking-wide">
            <span>mubarik@hiigsitech.com</span>
            <span>www.hiigsitech.com</span>
          </div>
          
          <div className="border-t-[1.5px] border-black mb-6"></div>
        </header>

        {/* BODY - Two Columns */}
        <div className="px-14 flex flex-1 pb-14 gap-8">
          
          {/* LEFT COLUMN */}
          <div className="w-[38%] border-r-[1.5px] border-black pr-8 flex flex-col gap-10">
            
            {/* Profile Section */}
            <section>
              <h3 className="text-lg font-bold mb-3 text-gray-900">Profile</h3>
              <p className="text-[10.5px] leading-[1.6] text-gray-900 text-justify font-medium">
                Highly adaptable Software Engineer, Full-Stack Developer, and technology entrepreneur with a robust background in building scalable business management systems and innovative digital solutions. Proven expertise in directing the end-to-end lifecycle of custom software applications, from database architectures and UI/UX workflows to full-stack implementation and digital product launches. Committed to delivering functional, high-performance tools that address real-world challenges and streamline commercial operations.
              </p>
            </section>

            {/* Skills Section - Strictly 10 Core Competencies */}
            <section>
              <h3 className="text-lg font-bold mb-5 text-gray-900">Skills</h3>
              
              <div className="grid grid-cols-2 gap-x-4 gap-y-5">
                <SquareSkill name="Next.js & React" score={9} />
                <SquareSkill name="Flutter" score={9} />
                <SquareSkill name="Node.js" score={8} />
                <SquareSkill name="PHP & Laravel" score={9} />
                <SquareSkill name="Tailwind CSS" score={10} />
                <SquareSkill name="UI/UX Design" score={8} />
                <SquareSkill name="Database Schemas" score={9} />
                <SquareSkill name="Digital Marketing" score={7} />
                <SquareSkill name="Copywriting" score={8} />
                <SquareSkill name="Motion Graphics" score={7} />
              </div>
            </section>

          </div>

          {/* RIGHT COLUMN */}
          <div className="w-[62%] flex flex-col gap-8">
            
            {/* Education Section */}
            <section>
              <h3 className="text-lg font-bold mb-4 text-gray-900">Education</h3>
              <div className="flex flex-col gap-2.5 text-[10.5px] font-semibold text-gray-900">
                <div className="flex justify-between items-start">
                  <span className="w-1/3">Golis University</span>
                  <span className="w-1/3 text-left">Software Engineering</span>
                  <span className="w-1/3 text-right">2022-2026</span>
                </div>
                <div className="flex justify-between items-start">
                  <span className="w-1/3">Tisqaad College</span>
                  <span className="w-1/3 text-left">Computer Science</span>
                  <span className="w-1/3 text-right">2020-2024</span>
                </div>
              </div>
            </section>

            {/* Experience Section */}
            <section>
              <h3 className="text-lg font-bold mb-4 text-gray-900">Experience</h3>
              <div className="flex flex-col gap-5">
                
                <ExperienceBlock 
                  title="Lead Engineer" company="Hiigsi Tech" years="2024-Present"
                  description="Establish and lead a digital solutions and software company. Direct the end-to-end development of custom software applications, oversee database architectures, and execute full-stack implementations for varied commercial projects."
                />
                
                <ExperienceBlock 
                  title="System Architect" company="Hantikaab" years="2025-2026"
                  description="Engineered an end-to-end business management, invoicing, and retail point-of-sale (POS) software application. Updated complex code logic, optimized schemas, and implemented detailed reporting analytics features."
                />
                
                <ExperienceBlock 
                  title="Frontend Engineer" company="TailorOS" years="2025-2026"
                  description="Designed and deployed a specialized business management application tailored for the garment industry using Next.js. Built interactive frontend layouts, configured databases, and established custom order management forms."
                />

                <ExperienceBlock 
                  title="Full-Stack Dev" company="Arday Caawiye" years="2023-2024"
                  description="Designed and architected a smart educational exam engine. Structured core curriculum assets and built dynamic testing algorithms to assist secondary students with automated examination preparation and scoring logic."
                />

                <ExperienceBlock 
                  title="Full-Stack Dev" company="GuriUp" years="2026"
                  description="Built a comprehensive property rental and hospitality application. Drafted system overviews, designed user interfaces, and structured promotional materials for the booking platform."
                />

              </div>
            </section>

            {/* Other Achievements Section */}
            <section>
              <h3 className="text-lg font-bold mb-3 text-gray-900">Other achievements</h3>
              <p className="text-[10.5px] leading-[1.6] text-gray-900 text-justify font-medium">
                Participated in a technology innovation competition developing an automated water management platform named Biyo Kaab. Engineered the hardware specifications and designed a comprehensive multi-slide pitch deck to present the utility solution to judging panels. Additionally designed diplomatic and news web portals showcasing public relations, trade, and media routing.
              </p>
            </section>

          </div>
        </div>
      </div>
    </div>
  );
}

// --- Helper Components ---

function SquareSkill({ name, score }: SkillItem) {
  // Ensure score is between 0 and 10
  const normalizedScore = Math.max(0, Math.min(10, score));
  
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-[9.5px] font-bold text-gray-900 tracking-wide">{name}</span>
      <div className="flex gap-[2px]">
        {[...Array(10)].map((_, i) => (
          <div 
            key={i} 
            className={`w-2.5 h-2.5 ${i < normalizedScore ? 'bg-black' : 'border border-black bg-transparent'}`} 
          />
        ))}
      </div>
    </div>
  );
}

function ExperienceBlock({ title, company, years, description }: ExperienceItem) {
  return (
    <div>
      <div className="flex justify-between items-baseline mb-1.5">
        <span className="text-[10.5px] font-bold text-gray-900 w-1/3">{title}</span>
        <span className="text-[10.5px] font-semibold text-gray-900 w-1/3 text-left">{company}</span>
        <span className="text-[10.5px] font-semibold text-gray-900 w-1/3 text-right">{years}</span>
      </div>
      <p className="text-[10px] leading-[1.6] text-gray-800 text-justify font-medium pr-2">
        {description}
      </p>
    </div>
  );
}