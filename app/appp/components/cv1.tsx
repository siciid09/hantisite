import React from 'react';

export default function ResumeTemplate() {
  return (
    <div className="min-h-screen bg-gray-200 py-10 print:bg-white print:py-0 text-black font-sans">
      
      {/* PAGE 1 */}
      <div className="w-[210mm] h-[297mm] bg-white mx-auto shadow-2xl print:shadow-none mb-10 print:mb-0 p-[12mm] flex gap-[8mm] box-border relative overflow-hidden">
        
        {/* LEFT COLUMN - PAGE 1 */}
        <div className="w-[35%] flex flex-col gap-6 pt-2">
          
          {/* Header & Title (Avatar removed, pushed together) */}
          <div className="border border-black rounded-xl p-4 mb-2">
            <h1 className="text-3xl font-extrabold uppercase tracking-tight leading-none mb-1">Mary Smith</h1>
            <h2 className="text-sm font-medium tracking-wide">Graphic Designer</h2>
          </div>

          {/* Contact Section */}
          <div className="flex flex-col gap-3">
            <SectionHeader title="Contact" />
            <div className="flex items-center gap-3 text-[10px]">
              <div className="w-6 h-6 rounded-full bg-black text-white flex items-center justify-center shrink-0">
                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z"/></svg>
              </div>
              <span>+00 123 4567A890</span>
            </div>
            <div className="flex items-center gap-3 text-[10px]">
              <div className="w-6 h-6 rounded-full bg-black text-white flex items-center justify-center shrink-0">
                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z"/><path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z"/></svg>
              </div>
              <span>user@example.com</span>
            </div>
            <div className="flex items-center gap-3 text-[10px]">
              <div className="w-6 h-6 rounded-full bg-black text-white flex items-center justify-center shrink-0">
                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z"/></svg>
              </div>
              <span className="leading-tight">123 Street Name City<br/>Name, Country, 12345</span>
            </div>
          </div>

          {/* Education */}
          <div>
            <SectionHeader title="Education" />
            <div className="mb-4 text-[10px]">
              <h3 className="font-bold mb-1">BACHELOR'S DEGREE IN<br/>GRAPHIC DESIGN</h3>
              <p className="text-gray-600">2000 - 2004</p>
              <p>Cabrini University</p>
            </div>
            <div className="text-[10px]">
              <h3 className="font-bold mb-1">BACHELOR'S DEGREE IN<br/>BUSINESS MANAGMENT</h3>
              <p className="text-gray-600">2005 - 2009</p>
              <p>The Ohio State University</p>
            </div>
          </div>

          {/* Languages */}
          <div>
            <SectionHeader title="Languages" />
            <div className="mb-3 text-[10px]">
              <div className="flex justify-between mb-1">
                <span>English</span>
              </div>
              <div className="w-full h-[1px] bg-black relative">
                <div className="absolute right-6 -top-1.5 w-3 h-3 border border-black bg-white"></div>
              </div>
            </div>
            <div className="text-[10px]">
              <div className="flex justify-between mb-1">
                <span>German</span>
              </div>
              <div className="w-full h-[1px] bg-black relative">
                <div className="absolute right-12 -top-1.5 w-3 h-3 border border-black bg-white"></div>
              </div>
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN - PAGE 1 */}
        <div className="w-[65%] flex flex-col gap-6 pt-2">
          
          {/* Summary */}
          <div>
            <SectionHeader title="Summary" />
            <p className="text-[10.5px] leading-relaxed text-justify">
              Highly creative and detail-oriented Graphic Designer with 5+ years of experience in designing and delivering visually compelling graphics and branding materials. Proficient in Adobe Creative Suite, skilled in typography, color theory, and layout design. Excellent communicator and collaborator, able to work efficiently in fast-paced environments while meeting tight deadlines.
            </p>
          </div>

          {/* Expertise */}
          <div>
            <SectionHeader title="Expertise" />
            <ul className="text-[10.5px] leading-relaxed list-disc pl-4 space-y-1">
              <li>Creating logos, brochures, flyers, social media</li>
              <li>Conducting market research to identify design</li>
              <li>Collaborating with cross-functional teams</li>
              <li>Managing multiple design projects simultaneously</li>
              <li>Developing and maintaining positive relationships</li>
              <li>Maintaining design consistency and accuracy across</li>
            </ul>
          </div>

          {/* Work Experience */}
          <div>
            <SectionHeader title="Work Experience" />
            
            <div className="mb-5">
              <h3 className="font-bold text-[11px]">GRAPHIC DESIGNER, SENIOR</h3>
              <p className="text-[10px] text-gray-600 mb-2">11/2017 - Present<br/>Company Name\City, State</p>
              <ul className="text-[10.5px] list-disc pl-4 space-y-1">
                <li>Presents ideas and concepts to internal business</li>
                <li>Meet deadlines and ensure prints are completed on time and to the brand's standards</li>
                <li>Work with the buyer's team overseeing the development of the sample, and working different</li>
                <li>Applied graphic and print digital design experience</li>
              </ul>
            </div>

            <div>
              <h3 className="font-bold text-[11px]">SENIOR GRAPHIC DESIGNER, INSTORE</h3>
              <p className="text-[10px] text-gray-600 mb-2">02/2012 - 07/2017<br/>Company Name\City, State</p>
              <ul className="text-[10.5px] list-disc pl-4 space-y-1">
                <li>Creative and collaborative and a great listener</li>
                <li>Convey visual design ideas in tangible forms like concepts, annotated comps and cut assets</li>
                <li>Handles major new projects in parallel, organizes and manages assignments in an agile manner in support</li>
                <li>Maintain a high level of knowledge on tools and resources used by the firm and constantly evaluates</li>
              </ul>
            </div>
          </div>

        </div>
      </div>

      {/* PAGE BREAK FOR PDF */}
      <div className="break-before-page"></div>

      {/* PAGE 2 */}
      <div className="w-[210mm] h-[297mm] bg-white mx-auto shadow-2xl print:shadow-none p-[12mm] flex gap-[8mm] box-border relative overflow-hidden">
        
        {/* LEFT COLUMN - PAGE 2 */}
        <div className="w-[35%] flex flex-col gap-6 pt-2">
          
          {/* Skills */}
          <div className="border border-black rounded-xl p-4">
            <SectionHeader title="Skills" className="mt-0" />
            <ul className="text-[10px] list-disc pl-3 space-y-1.5 leading-tight mt-3">
              <li>Adobe Creative Suite (Illustrator)</li>
              <li>Typography</li>
              <li>Layout Design</li>
              <li>Branding and Identity</li>
              <li>Color Theory</li>
              <li>Print and Digital Design</li>
              <li>HTML and CSS</li>
              <li>Project Management</li>
              <li>Communication & Collaboration</li>
            </ul>
          </div>

          {/* Certification */}
          <div>
            <SectionHeader title="Certification" />
            <div className="mb-4 text-[10px]">
              <h3 className="font-bold mb-1 leading-tight">CERTIFIED CREATIVE<br/>PROFESSIONAL (CCP)</h3>
              <p className="text-gray-600">2017</p>
              <p>American Institute of<br/>Graphic Arts</p>
            </div>
            <div className="text-[10px]">
              <h3 className="font-bold mb-1">ADOBE CERTIFIED EXPERT</h3>
              <p className="text-gray-600">2018</p>
              <p>Adobe</p>
            </div>
          </div>

          {/* Awards */}
          <div>
            <SectionHeader title="Awards" />
            <div className="mb-4 text-[10px]">
              <h3 className="font-bold mb-1 leading-tight">AMERICAN<br/>GRAPHIC DESIGN AWARD</h3>
              <p className="text-gray-600">2018</p>
              <p>Packaging Design</p>
            </div>
            <div className="text-[10px]">
              <h3 className="font-bold mb-1 leading-tight">ADOBE DESIGN<br/>ACHIEVEMENT AWARDS</h3>
              <p className="text-gray-600">2019</p>
              <p>Web and App Design</p>
            </div>
          </div>

          {/* Hobbies */}
          <div>
            <SectionHeader title="Hobbies" />
            <div className="flex gap-2 mt-2">
              <div className="w-10 h-10 border-2 border-black rounded-md flex items-center justify-center">
                {/* Book Icon */}
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path></svg>
              </div>
              <div className="w-10 h-10 bg-black rounded-md flex items-center justify-center text-white">
                {/* Camera Icon */}
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"></path><path strokeLinecap="round" strokeLinejoin="round" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
              </div>
              <div className="w-10 h-10 border-2 border-black rounded-md flex items-center justify-center bg-black text-white">
                {/* Running Icon (Approximation) */}
                 <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M13 5a2 2 0 11-4 0 2 2 0 014 0zM12 7v5l3 3M8 21l3-6 2 2 3-3"></path></svg>
              </div>
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN - PAGE 2 */}
        <div className="w-[65%] flex flex-col gap-6 pt-2">
          
          <div>
            <SectionHeader title="Work Experience Continued" />
            
            <div className="mb-5">
              <h3 className="font-bold text-[11px]">GRAPHIC DESIGNER, SENIOR</h3>
              <p className="text-[10px] text-gray-600 mb-2">11/2017 - 12/2022<br/>Company Name\City, State</p>
              <ul className="text-[10.5px] list-disc pl-4 space-y-1">
                <li>Presents ideas and concepts to internal business</li>
                <li>Meet deadlines and ensure prints are completed on time and to the brand's standards</li>
                <li>Work with the buyer's team overseeing the development of the sample, and working different</li>
                <li>Applied graphic and print digital design experience</li>
              </ul>
            </div>

            <div className="mb-5">
              <h3 className="font-bold text-[11px]">SENIOR GRAPHIC DESIGNER, INSTORE</h3>
              <p className="text-[10px] text-gray-600 mb-2">02/2012 - 07/2017<br/>Company Name\City, State</p>
              <ul className="text-[10.5px] list-disc pl-4 space-y-1">
                <li>Creative and collaborative and a great listener</li>
                <li>Convey visual design ideas in tangible forms like concepts, annotated comps and cut assets</li>
                <li>Handles major new projects in parallel, organizes and manages assignments in an agile manner in support</li>
                <li>Maintain a high level of knowledge on tools and resources used by the firm and constantly evaluates</li>
              </ul>
            </div>

            <div>
              <h3 className="font-bold text-[11px]">CONSULTANT SENIOR GRAPHIC DESIGNER</h3>
              <p className="text-[10px] text-gray-600 mb-2">05/2008 - 12/2011<br/>Company Name\City, State</p>
              <ul className="text-[10.5px] list-disc pl-4 space-y-1.5">
                <li>Critical thinker who is comfortable asking questions about project requirements</li>
                <li>A highly developed eye for detail, with ability to express a creative point of view</li>
                <li>Lifelong learner who stays current on presentation and design technology and trends</li>
                <li>Professional experience within advertising, branding, direct marketing, retail and editorial design</li>
                <li>Maintain composure and productivity in a fast-paced</li>
                <li>Collaborated with clients to create branding materials, including logos, business cards, and brochures</li>
                <li>Developed social media graphics and email newsletters that aligned with clients' brand guidelines</li>
                <li>Managed multiple design projects simultaneously, prioritizing tasks and meeting tight deadlines.</li>
                <li>Designed packaging for a new product line, resulting</li>
              </ul>
            </div>

          </div>

        </div>
      </div>
    </div>
  );
}

// Reusable Sub-component for strict section headers
function SectionHeader({ title, className = '' }: { title: string; className?: string }) {
  return (
    <h2 className={`border-y-2 border-black py-1 font-bold uppercase tracking-[0.2em] text-[11px] mb-3 ${className}`}>
      {title}
    </h2>
  );
}