import React from 'react';

export default function CV2() {
  return (
    <div className="min-h-screen bg-gray-100 py-10 print:bg-white print:py-0 font-sans text-gray-800">
      
      {/* PAGE 1 */}
      <div className="w-[210mm] h-[297mm] bg-white mx-auto shadow-2xl print:shadow-none mb-10 print:mb-0 relative overflow-hidden flex">
        
        {/* LEFT COLUMN (Blue with curved corner) */}
        <div className="w-[35%] bg-[#1b5c76] text-white rounded-tr-[100px] flex flex-col pt-12 pb-8 px-6 relative z-10">
          
          {/* Avatar Holder */}
          <div className="flex flex-col items-center mb-8">
            <div className="w-32 h-32 rounded-full bg-[#3da9fc] border-[6px] border-[#1b5c76] flex items-center justify-center overflow-hidden shadow-lg z-20 -mt-4">
              {/* Placeholder for Avatar */}
              <svg className="w-16 h-16 text-white opacity-50" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
              </svg>
            </div>
          </div>

          <div className="mb-8">
             <h1 className="text-3xl font-light leading-tight tracking-wider uppercase mb-1">Dhan<br/>Thapa</h1>
             <h2 className="text-[10px] tracking-[0.2em] uppercase text-blue-200">Graphic Designer</h2>
          </div>

          {/* About Me */}
          <div className="mb-6">
            <h3 className="text-sm font-bold uppercase border-b border-blue-400/30 pb-1 mb-3">About me</h3>
            <p className="text-[10px] leading-relaxed text-gray-200 text-justify">
              I am a Graphic Designer. Rather than merely looking for the aesthetics in things I do, I look for the perspective I could convey within my bounds. 
              <br/><br/>
              My interests are varied broadly from Branding, Travelling, Photography, Writing, Music, Exploring, Seeking, and constantly Learning. 
            </p>
          </div>

          {/* Objective */}
          <div className="mb-6">
            <h3 className="text-sm font-bold uppercase border-b border-blue-400/30 pb-1 mb-3">Objective</h3>
            <p className="text-[10px] leading-relaxed text-gray-200 text-justify">
              I seek an opportunity to utilize myself while being resourceful, innovative and flexible in an organization that offers professional growth.
            </p>
          </div>

          {/* Personal Skills */}
          <div className="mb-6">
            <h3 className="text-sm font-bold uppercase border-b border-blue-400/30 pb-1 mb-3">Personal skills</h3>
            <ul className="text-[10px] space-y-2 text-gray-200">
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-blue-300 rounded-full"></span> Positivity
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-blue-300 rounded-full"></span> Creativity
              </li>
            </ul>
          </div>

          {/* Professional Skills */}
          <div className="mb-6">
            <h3 className="text-sm font-bold uppercase border-b border-blue-400/30 pb-1 mb-3">Professional Skills</h3>
            <div className="space-y-3 text-[10px]">
              <SkillBar name="Photoshop" percentage="85%" />
              <SkillBar name="Illustrator" percentage="80%" />
              <SkillBar name="InDesign" percentage="70%" />
              <SkillBar name="Figma" percentage="75%" />
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN (White) */}
        <div className="w-[65%] bg-white pt-12 pb-8 px-10 relative">
          
          {/* Contact Top Right Corner */}
          <div className="absolute top-8 right-10 text-[9px] text-gray-500 text-right space-y-1">
            <p className="flex items-center justify-end gap-2">
              <span>+00 123 4567 890</span>
              <span className="w-4 h-4 bg-[#1b5c76] text-white flex items-center justify-center rounded-sm">📞</span>
            </p>
            <p className="flex items-center justify-end gap-2">
              <span>user@example.com</span>
              <span className="w-4 h-4 bg-[#1b5c76] text-white flex items-center justify-center rounded-sm">✉️</span>
            </p>
            <p className="flex items-center justify-end gap-2">
              <span>City, Country</span>
              <span className="w-4 h-4 bg-[#1b5c76] text-white flex items-center justify-center rounded-sm">📍</span>
            </p>
            <div className="h-[1px] w-16 bg-gray-300 ml-auto mt-2"></div>
          </div>

          {/* Timeline Container */}
          <div className="mt-20 relative pl-6 border-l-[1.5px] border-dashed border-[#1b5c76]">
            
            {/* Work Summary Section */}
            <div className="mb-10 relative">
              <TimelineDiamond />
              <h3 className="text-lg font-bold text-[#1b5c76] mb-5">Work Summary</h3>
              
              <div className="mb-5 relative">
                <TimelineDot />
                <h4 className="font-bold text-[11px] text-gray-800">Web & Graphic Designer</h4>
                <p className="text-[9px] text-blue-500 font-medium mb-1">Company Name - 2020 - 2022</p>
              </div>

              <div className="mb-5 relative">
                <TimelineDot />
                <h4 className="font-bold text-[11px] text-gray-800">Sr. Sales Executive</h4>
                <p className="text-[9px] text-blue-500 font-medium mb-1">Company Name - 2018 - 2020</p>
                <ul className="text-[10px] list-disc pl-3 text-gray-600 leading-tight space-y-0.5">
                  <li>Understand Needs and Facilitate Sales</li>
                  <li>Customer Service Support</li>
                </ul>
              </div>

              <div className="mb-5 relative">
                <TimelineDot />
                <h4 className="font-bold text-[11px] text-gray-800">Team Member Advisor</h4>
                <p className="text-[9px] text-blue-500 font-medium mb-1">Company Name - 2016 - 2018</p>
                <ul className="text-[10px] list-disc pl-3 text-gray-600 leading-tight space-y-0.5">
                  <li>Confirmed Customer Service Quality</li>
                  <li>Assisted Customers by Responding</li>
                  <li>In time to the Customer Inquiries</li>
                </ul>
              </div>

              <div className="mb-5 relative">
                <TimelineDot />
                <h4 className="font-bold text-[11px] text-gray-800">Customer Care Executive</h4>
                <p className="text-[9px] text-blue-500 font-medium mb-1">Company Name - 2014 - 2016</p>
                <ul className="text-[10px] list-disc pl-3 text-gray-600 leading-tight space-y-0.5">
                  <li>Customer Support for Credit Cards, loans services and queries</li>
                </ul>
              </div>
            </div>

            {/* Education Section */}
            <div className="mb-6 relative">
              <TimelineDiamond />
              <h3 className="text-lg font-bold text-[#1b5c76] mb-5">Education</h3>

              <div className="mb-4 relative">
                <TimelineDot />
                <h4 className="font-bold text-[11px] text-gray-800">Advance Web & Graphic Designing</h4>
                <p className="text-[9px] text-blue-500 font-medium mb-1">Institute Name - 2018 - 2019</p>
              </div>

              <div className="mb-4 relative">
                <TimelineDot />
                <h4 className="font-bold text-[11px] text-gray-800">Bachelors in Commerce (B.com)</h4>
                <p className="text-[9px] text-blue-500 font-medium mb-1">University Name - 2014 - 2017</p>
                <p className="text-[10px] text-gray-600 leading-tight">Successfully completed graduation degree in Bachelor of Commerce. Excelled in Accounting / Business.</p>
              </div>

              <div className="mb-4 relative">
                <TimelineDot />
                <h4 className="font-bold text-[11px] text-gray-800">IT Smart</h4>
                <p className="text-[9px] text-blue-500 font-medium mb-1">Institute Name - 2011 - 2012</p>
                <p className="text-[10px] text-gray-600 leading-tight">Completed an IT Smart learning course, comprises of HTML/CSS, JAVA Script, Web Project.</p>
              </div>

            </div>
          </div>

        </div>
      </div>

      {/* PAGE BREAK FOR PDF */}
      <div className="break-before-page"></div>

      {/* PAGE 2 */}
      <div className="w-[210mm] h-[297mm] bg-white mx-auto shadow-2xl print:shadow-none relative overflow-hidden flex">
        
        {/* LEFT COLUMN - Page 2 (Solid Blue) */}
        <div className="w-[35%] bg-[#1b5c76] text-white flex flex-col pt-12 pb-8 px-6 relative z-10">
            <div className="mt-8 mb-6">
                <h3 className="text-sm font-bold uppercase border-b border-blue-400/30 pb-1 mb-3">Hobbies</h3>
                <ul className="text-[10px] space-y-3 text-gray-200 pl-1">
                <li className="flex items-center gap-3">
                    <span className="text-lg">📚</span> Learning Design
                </li>
                <li className="flex items-center gap-3">
                    <span className="text-lg">🎬</span> Movies
                </li>
                <li className="flex items-center gap-3">
                    <span className="text-lg">🎵</span> Music
                </li>
                <li className="flex items-center gap-3">
                    <span className="text-lg">⚽</span> Sports
                </li>
                </ul>
            </div>
            
            <div className="mb-6">
                <h3 className="text-sm font-bold uppercase border-b border-blue-400/30 pb-1 mb-3">Languages</h3>
                <ul className="text-[10px] space-y-2 text-gray-200">
                <li className="flex justify-between items-center">
                    <span>English</span>
                    <span className="text-blue-300 text-xs">Fluent</span>
                </li>
                <li className="flex justify-between items-center">
                    <span>Spanish</span>
                    <span className="text-blue-300 text-xs">Intermediate</span>
                </li>
                </ul>
            </div>
        </div>

        {/* RIGHT COLUMN - Page 2 */}
        <div className="w-[65%] bg-white pt-12 pb-8 px-10 relative">
          
          <div className="relative pl-6 border-l-[1.5px] border-dashed border-[#1b5c76]">
            
            {/* Education Continued */}
            <div className="mb-10 relative">
              <TimelineDiamond />
              <h3 className="text-lg font-bold text-[#1b5c76] mb-5">Education (Continued)</h3>
              
              <div className="mb-4 relative">
                <TimelineDot />
                <h4 className="font-bold text-[11px] text-gray-800">Intermediate</h4>
                <p className="text-[9px] text-blue-500 font-medium mb-1">College Name - 2012 - 2014</p>
                <p className="text-[10px] text-gray-600 leading-tight">Completed Higher Secondary Examination. Certificate in commerce.</p>
              </div>

              <div className="mb-4 relative">
                <TimelineDot />
                <h4 className="font-bold text-[11px] text-gray-800">TALLY.ERP 9</h4>
                <p className="text-[9px] text-blue-500 font-medium mb-1">Institute Name - 2012 - 2013</p>
                <p className="text-[10px] text-gray-600 leading-tight">Certified Accounting with Tally.ERP 9.</p>
              </div>

              <div className="mb-4 relative">
                <TimelineDot />
                <h4 className="font-bold text-[11px] text-gray-800">Secondary School Examination (10th)</h4>
                <p className="text-[9px] text-blue-500 font-medium mb-1">School Name - 2010 - 2011</p>
                <p className="text-[10px] text-gray-600 leading-tight">Completed Secondary School Examination. Board Affiliated.</p>
              </div>
            </div>

            {/* Additional Sections can go here */}
             <div className="mb-6 relative">
              <TimelineDiamond />
              <h3 className="text-lg font-bold text-[#1b5c76] mb-5">Projects & Achievements</h3>

              <div className="mb-4 relative">
                <TimelineDot />
                <h4 className="font-bold text-[11px] text-gray-800">Brand Identity Redesign</h4>
                <p className="text-[10px] text-gray-600 leading-tight mt-1">Led a complete overhaul of the corporate branding materials resulting in a 40% increase in brand recognition metrics across digital platforms.</p>
              </div>
             </div>

          </div>
        </div>

      </div>
    </div>
  );
}

// --- Helper Components for Timeline Elements ---

function TimelineDiamond() {
  return (
    <div className="absolute -left-[35px] top-1 w-6 h-6 bg-[#1b5c76] rotate-45 flex items-center justify-center border-2 border-white shadow-sm">
      <div className="w-2.5 h-2.5 border border-white rotate-45"></div>
    </div>
  );
}

function TimelineDot() {
  return (
    <div className="absolute -left-[29px] top-1.5 w-2.5 h-2.5 bg-[#1b5c76] rounded-full border-2 border-white shadow-sm"></div>
  );
}

interface SkillBarProps {
  name: string;
  percentage: string;
}

function SkillBar({ name, percentage }: SkillBarProps) {
  return (
    <div>
      <div className="flex justify-between mb-1">
        <span>{name}</span>
      </div>
      <div className="w-full bg-[#113a4a] h-1.5 rounded-full overflow-hidden">
        <div 
          className="bg-blue-300 h-full rounded-full" 
          style={{ width: percentage }}
        ></div>
      </div>
    </div>
  );
}