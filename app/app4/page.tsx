"use client";
import React from 'react';

export default function ModernPrintableResume() {
  const handleDownloadPDF = () => {
    // Native print dialog ensures perfect, selectable vector text and precise layout
    window.print();
  };

  return (
    <div className="min-h-screen bg-gray-200 py-10 flex justify-center font-sans print:bg-white print:py-0 relative">
      
      {/* Floating Download Button (Hidden on Print) */}
      <button 
        onClick={handleDownloadPDF}
        className="fixed top-6 right-6 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded shadow-lg print:hidden z-50 flex items-center gap-2 transition-all uppercase tracking-widest text-[11px]"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
        Save as PDF
      </button>

      {/* A4 Document Container */}
      <div className="w-[210mm] min-h-[297mm] bg-white shadow-2xl print:shadow-none flex flex-row overflow-hidden text-sm print-page">
        
        {/* LEFT COLUMN: Dark Theme */}
        <div className="w-[35%] bg-slate-900 text-slate-200 p-8 flex flex-col gap-8">
          
          {/* Contact Info */}
          <section>
            <h2 className="text-white font-bold tracking-widest uppercase border-b border-slate-700 pb-2 mb-4 text-xs">Contact</h2>
            <ul className="space-y-3 text-[11px]">
              <li className="flex items-center gap-3">
                <svg className="w-4 h-4 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                Hargeisa, Somaliland
              </li>
              <li className="flex items-center gap-3">
                <svg className="w-4 h-4 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"></path></svg>
                +252 65 3227084
              </li>
              <li className="flex items-center gap-3">
                <svg className="w-4 h-4 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
                zamier372@gmail.com
              </li>
              <li className="flex items-center gap-3">
                <svg className="w-4 h-4 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9"></path></svg>
                mubarikosman.com
              </li>
              <li className="flex items-center gap-3">
                <svg className="w-4 h-4 text-blue-400" fill="currentColor" viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>
                /in/mubarik-osman-abdi
              </li>
            </ul>
          </section>

          {/* Technical Skills */}
          <section>
            <h2 className="text-white font-bold tracking-widest uppercase border-b border-slate-700 pb-2 mb-4 text-xs">Technical Skills</h2>
            <div className="space-y-4 text-[11px]">
              <div>
                <strong className="text-blue-400 block mb-1">Programming</strong>
                <p>Flutter, Dart, TypeScript, JavaScript, Python, PHP, SQL</p>
              </div>
              <div>
                <strong className="text-blue-400 block mb-1">Frameworks</strong>
                <p>React, Next.js, Firebase, Node.js, Tailwind CSS</p>
              </div>
              <div>
                <strong className="text-blue-400 block mb-1">Databases</strong>
                <p>PostgreSQL, MySQL, Firestore</p>
              </div>
              <div>
                <strong className="text-blue-400 block mb-1">Cloud & Tools</strong>
                <p>Firebase Cloud, Git, GitHub, CI/CD, REST APIs</p>
              </div>
            </div>
          </section>

          {/* Core Competencies */}
          <section>
            <h2 className="text-white font-bold tracking-widest uppercase border-b border-slate-700 pb-2 mb-4 text-xs">Competencies</h2>
            <div className="flex flex-wrap gap-2 text-[10px]">
              {['AI Automation', 'AI Agents', 'Prompt Engineering', 'Full Stack Dev', 'SaaS Platforms', 'System Architecture', 'Enterprise Software', 'Mobile Apps'].map(skill => (
                <span key={skill} className="bg-slate-800 px-2 py-1 rounded border border-slate-700">{skill}</span>
              ))}
            </div>
          </section>

          {/* Education */}
          <section>
            <h2 className="text-white font-bold tracking-widest uppercase border-b border-slate-700 pb-2 mb-4 text-xs">Education</h2>
            <div className="space-y-3 text-[11px]">
              <div>
                <h3 className="font-bold text-white">Bachelor of Software Engineering</h3>
                <p className="text-slate-400">Golis University | 2022 – Present</p>
              </div>
              <div>
                <h3 className="font-bold text-white">Diploma in IT & Computer Science</h3>
                <p className="text-slate-400">Tisqaad College | 2020 – 2022</p>
              </div>
              <div>
                <h3 className="font-bold text-white">High School Certificate</h3>
                <p className="text-slate-400">Hamdan High School | 2019 – 2022</p>
              </div>
            </div>
          </section>

          {/* Languages */}
          <section>
            <h2 className="text-white font-bold tracking-widest uppercase border-b border-slate-700 pb-2 mb-4 text-xs">Languages</h2>
            <ul className="text-[11px] space-y-1">
              <li className="flex justify-between"><span>Somali</span> <span className="text-blue-400">Native</span></li>
              <li className="flex justify-between"><span>English</span> <span className="text-blue-400">Fluent</span></li>
              <li className="flex justify-between"><span>Arabic</span> <span className="text-blue-400">Fluent</span></li>
            </ul>
          </section>
        </div>

        {/* RIGHT COLUMN: Light Theme */}
        <div className="w-[65%] bg-white text-slate-800 p-8 flex flex-col gap-6">
          
          {/* Header */}
          <header className="border-b border-gray-200 pb-6">
            <h1 className="text-3xl font-black text-slate-900 tracking-tight mb-2">MUBARIK OSMAN ABDI</h1>
            <h2 className="text-xs font-bold tracking-widest text-blue-600 uppercase leading-relaxed">
              AI Automation Engineer | Full Stack Software Engineer <br/> SaaS Founder | AI Solutions Architect
            </h2>
          </header>

          {/* Profile */}
          <section>
            <h2 className="text-sm font-black tracking-widest text-slate-900 uppercase mb-2">Professional Profile</h2>
            <p className="text-[11px] leading-relaxed text-slate-600 text-justify">
              Innovative AI Automation Engineer and Full Stack Software Engineer with over 3 years of experience designing and developing AI-powered applications, cloud platforms, SaaS products, ERP systems, and intelligent automation solutions. Passionate about transforming business processes through artificial intelligence, workflow automation, scalable cloud architecture, and modern software engineering. 
              <br/><br/>
              Founder and Lead Developer of multiple technology platforms including HantiKaab ERP, GuriUp, and ArdayCaawiye AI, delivering innovative digital solutions across business management, real estate technology, hospitality, and education.
            </p>
          </section>

          {/* Experience */}
          <section>
            <h2 className="text-sm font-black tracking-widest text-slate-900 uppercase mb-4 border-b border-gray-200 pb-1">Professional Experience</h2>
            
            <div className="mb-5">
              <div className="flex justify-between items-baseline mb-1">
                <h3 className="font-bold text-slate-900 text-xs">Founder & Lead Software Engineer</h3>
                <span className="text-[10px] font-bold text-blue-600">2023 – Present</span>
              </div>
              <p className="text-[11px] font-medium text-slate-500 mb-2">HantiKaab ERP</p>
              <ul className="list-disc list-inside text-[11px] text-slate-600 space-y-1 ml-1">
                <li>Designed complete ERP architecture including Sales, Inventory, and Financial Reporting.</li>
                <li>Built Business Analytics Dashboards and Customer Management (CRM) tools.</li>
                <li>Implemented secure role-based user management and automated business workflows.</li>
                <li>Developed responsive mobile and web apps while optimizing database performance.</li>
              </ul>
            </div>

            <div>
              <div className="flex justify-between items-baseline mb-1">
                <h3 className="font-bold text-slate-900 text-xs">AI Automation Engineer & Full Stack Developer</h3>
                <span className="text-[10px] font-bold text-blue-600">2022 – Present</span>
              </div>
              <p className="text-[11px] font-medium text-slate-500 mb-2">Freelance / Self Employed</p>
              <ul className="list-disc list-inside text-[11px] text-slate-600 space-y-1 ml-1">
                <li>Designed AI-powered applications, automation systems, and enterprise dashboards.</li>
                <li>Developed Flutter Mobile Apps and Next.js applications integrated with Firebase.</li>
                <li>Engineered AI workflow automation, API integrations, and cloud deployments.</li>
              </ul>
            </div>
          </section>

          {/* Featured Projects */}
          <section>
            <h2 className="text-sm font-black tracking-widest text-slate-900 uppercase mb-4 border-b border-gray-200 pb-1">Featured Projects</h2>
            
            <div className="space-y-4">
              <div>
                <h3 className="font-bold text-slate-900 text-xs">GuriUp <span className="font-normal text-slate-500">| Founder & Full Stack Developer</span></h3>
                <p className="text-[11px] text-slate-600 mt-1 mb-1">AI-powered real estate and hospitality platform connecting buyers, sellers, landlords, hotels, and travelers across the Horn of Africa.</p>
                <p className="text-[10px] text-slate-500 font-medium"><span className="text-slate-800">Tech:</span> Flutter, Firebase, Google Maps API, Next.js, AI Services.</p>
              </div>

              <div>
                <h3 className="font-bold text-slate-900 text-xs">ArdayCaawiye AI <span className="font-normal text-slate-500">| Founder & AI Software Engineer</span></h3>
                <p className="text-[11px] text-slate-600 mt-1 mb-1">AI-powered educational platform helping Somali students prepare for exams with Smart Quiz Systems, AI Study Assistants, and Learning Analytics.</p>
                <p className="text-[10px] text-slate-500 font-medium"><span className="text-slate-800">Tech:</span> Flutter, Firebase, Next.js, React, AI APIs.</p>
              </div>
            </div>
          </section>

          {/* Certifications & Why Hire Me */}
          <section className="grid grid-cols-2 gap-4 mt-auto">
            <div>
              <h2 className="text-sm font-black tracking-widest text-slate-900 uppercase mb-2 border-b border-gray-200 pb-1">Certifications</h2>
              <ul className="text-[10px] text-slate-600 space-y-1">
                <li>• Microsoft IT Support Professional</li>
                <li>• Google Cybersecurity Professional</li>
                <li>• Google Digital Marketing & E-Commerce</li>
              </ul>
            </div>
            <div>
              <h2 className="text-sm font-black tracking-widest text-slate-900 uppercase mb-2 border-b border-gray-200 pb-1">Why Hire Me</h2>
              <ul className="text-[10px] text-slate-600 space-y-1">
                <li>• Built multiple real-world SaaS platforms.</li>
                <li>• Expertise in AI integration & workflows.</li>
                <li>• Scalable, secure, user-focused solutions.</li>
              </ul>
            </div>
          </section>

        </div>
      </div>

      {/* Critical CSS for PERFECT native A4 printing without browser margins */}
      <style dangerouslySetInnerHTML={{__html: `
        @media print {
          /* Force colors to print exactly as seen (crucial for the dark column) */
          body { 
            -webkit-print-color-adjust: exact !important; 
            print-color-adjust: exact !important; 
            background: white !important;
            margin: 0 !important;
            padding: 0 !important;
          }
          /* Strictly enforce A4 size and remove browser headers/footers */
          @page { 
            size: A4 portrait !important; 
            margin: 0mm !important; 
          }
          /* Force exact A4 dimensions on the container */
          .print-page { 
            width: 210mm !important;
            height: 297mm !important;
            box-shadow: none !important; 
            margin: 0 !important;
          }
        }
      `}} />
    </div>
  );
}