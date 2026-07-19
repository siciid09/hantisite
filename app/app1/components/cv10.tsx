import React from 'react';

export default function cv10() {
  const skills = [
    "Flutter Development",
    "Next.js Integration",
    "Node.js Ecosystem",
    "PHP & Laravel",
    "Tailwind CSS",
    "UI/UX Design",
    "Digital Marketing",
    "DB Schema Design",
    "Adobe After Effects",
    "Copywriting"
  ];

  return (
    <div className="min-h-screen bg-neutral-200 py-12 flex flex-col items-center gap-12 font-sans selection:bg-blue-600 selection:text-white">
      
      {/* ==================== PAGE 1 ==================== */}
      <div className="w-[210mm] h-[297mm] bg-white relative shadow-2xl overflow-hidden box-border">
        
        {/* Leftmost Margin Line */}
        <div className="absolute left-[40px] top-0 bottom-0 w-[1px] bg-gray-300"></div>

        {/* Header Section */}
        <div className="pl-[80px] pr-[45px] pt-[55px] pb-[40px] flex justify-between items-center">
          <div className="flex-1">
            <h1 className="text-[46px] leading-[1.1] tracking-[0.1em] text-[#111]">
              <span className="font-light">MUBARIK</span><br />
              <span className="font-bold">OSMAN</span>
            </h1>
            
            {/* The Blue Ribbon (Replaced Orange) */}
            <div className="bg-blue-600 text-white text-[11px] font-bold tracking-[0.15em] uppercase py-2.5 px-6 mt-5 relative -ml-[60px] inline-block">
              Full-Stack Developer
            </div>
          </div>
          
          {/* Profile Picture Placeholder */}
          <div className="w-[130px] h-[130px] rounded-full bg-[#e5e7eb] flex-shrink-0 flex items-center justify-center text-gray-400 text-xs shadow-inner">
            [Photo]
          </div>
        </div>

        {/* Full Width Horizontal Line */}
        <div className="w-full h-[1px] bg-gray-300"></div>

        {/* Row 1: Profile & Contact */}
        <div className="flex w-full">
          {/* Left Column (Profile) */}
          <div className="w-[62%] pl-[80px] pr-[35px] py-[35px]">
            <h2 className="text-[13px] font-bold tracking-[0.15em] uppercase text-[#111] mb-5">
              Profile
            </h2>
            <p className="text-[10.5px] text-gray-600 leading-[1.8] text-justify">
              Dynamic Technology Entrepreneur and Professional Software Engineer with extensive experience in architecting and deploying comprehensive full-stack web and mobile applications. Specialized in crafting functional business management systems, intuitive UI/UX design, and scalable databases. Proven ability to spearhead end-to-end product development, from complex technical conception to high-impact digital marketing execution, ensuring robust functionality and user engagement.
            </p>
          </div>

          {/* Vertical Divider */}
          <div className="w-[1px] bg-gray-300"></div>

          {/* Right Column (Contact) */}
          <div className="w-[38%] pl-[35px] pr-[45px] py-[35px]">
            <h2 className="text-[13px] font-bold tracking-[0.15em] uppercase text-[#111] mb-5">
              Contact
            </h2>
            <div className="space-y-4 text-[10.5px] text-gray-600">
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 rounded-full bg-blue-600 flex items-center justify-center text-white shrink-0">
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                </div>
                <span>Hargeisa, Somalia</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 rounded-full bg-blue-600 flex items-center justify-center text-white shrink-0">
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"></path></svg>
                </div>
                <span>+252 63 XXX XXXX</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 rounded-full bg-blue-600 flex items-center justify-center text-white shrink-0">
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
                </div>
                <span>contact@hiigsitech.com</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 rounded-full bg-blue-600 flex items-center justify-center text-white shrink-0">
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9"></path></svg>
                </div>
                <span>hiigsitech.com</span>
              </div>
            </div>
          </div>
        </div>

        {/* Full Width Horizontal Line */}
        <div className="w-full h-[1px] bg-gray-300"></div>

        {/* Row 2: Experience & Education */}
        <div className="flex w-full h-full">
          
          {/* Left Column (Experience) */}
          <div className="w-[62%] pl-[80px] pr-[35px] py-[35px]">
            <h2 className="text-[13px] font-bold tracking-[0.15em] uppercase text-[#111] mb-8">
              Experience
            </h2>
            
            <div className="mb-8">
              <div className="flex justify-between items-baseline mb-1">
                <h3 className="text-[11px] font-bold uppercase text-[#111] tracking-wide">Owner & CEO</h3>
                <span className="text-[9.5px] font-bold text-gray-500 uppercase">2023 To Present</span>
              </div>
              <p className="text-[10px] text-blue-600 font-medium mb-2 uppercase tracking-wide">Hiigsi Tech // Hargeisa</p>
              <p className="text-[10.5px] text-gray-600 leading-[1.6] text-justify mb-2">
                Established and operating a premier digital solutions and software company. Overseeing end-to-end operations from conceptualizing technical architectures to strategic project management.
              </p>
              <ul className="text-[10.5px] text-gray-600 space-y-1 mt-2">
                <li className="flex gap-2"><span className="text-blue-600 mt-[4px] text-[14px] leading-none">•</span> Direct comprehensive business logic and database structuring.</li>
                <li className="flex gap-2"><span className="text-blue-600 mt-[4px] text-[14px] leading-none">•</span> Implement dynamic digital marketing and copywriting campaigns.</li>
              </ul>
            </div>

            <div className="mb-8">
              <div className="flex justify-between items-baseline mb-1">
                <h3 className="text-[11px] font-bold uppercase text-[#111] tracking-wide">Lead Developer</h3>
                <span className="text-[9.5px] font-bold text-gray-500 uppercase">2023 To Present</span>
              </div>
              <p className="text-[10px] text-blue-600 font-medium mb-2 uppercase tracking-wide">GuriUp // Hargeisa</p>
              <p className="text-[10.5px] text-gray-600 leading-[1.6] text-justify mb-2">
                Engineered a comprehensive property rental and hospitality application. Focused on drafting rigorous system overviews, optimizing interfaces, and structuring cohesive environments.
              </p>
              <ul className="text-[10.5px] text-gray-600 space-y-1 mt-2">
                <li className="flex gap-2"><span className="text-blue-600 mt-[4px] text-[14px] leading-none">•</span> Designed sophisticated UI/UX layouts utilizing modern design tools.</li>
                <li className="flex gap-2"><span className="text-blue-600 mt-[4px] text-[14px] leading-none">•</span> Drafted promotional materials and formulated core booking logic.</li>
              </ul>
            </div>

            <div>
              <div className="flex justify-between items-baseline mb-1">
                <h3 className="text-[11px] font-bold uppercase text-[#111] tracking-wide">Software Engineer</h3>
                <span className="text-[9.5px] font-bold text-gray-500 uppercase">2023</span>
              </div>
              <p className="text-[10px] text-blue-600 font-medium mb-2 uppercase tracking-wide">Hantikaab // Remote</p>
              <p className="text-[10.5px] text-gray-600 leading-[1.6] text-justify">
                Created a robust business management and invoicing point-of-sale software application designed to handle complex retail environments with precision and reliability. Enhancing secure database schemas and reporting.
              </p>
            </div>

          </div>

          {/* Vertical Divider */}
          <div className="w-[1px] bg-gray-300"></div>

          {/* Right Column (Education) */}
          <div className="w-[38%]">
            <div className="pl-[35px] pr-[45px] py-[35px]">
              <h2 className="text-[13px] font-bold tracking-[0.15em] uppercase text-[#111] mb-8">
                Education
              </h2>
              
              <div className="mb-6">
                <h3 className="text-[10px] font-bold uppercase text-[#111] mb-1">B.Sc. In Software Engineering</h3>
                <p className="text-[10px] text-gray-600 mb-0.5">Golis University // Hargeisa</p>
                <p className="text-[9.5px] text-gray-500 italic">Sep 2022 - Present</p>
              </div>

              <div>
                <h3 className="text-[10px] font-bold uppercase text-[#111] mb-1">Diploma In Computer Science</h3>
                <p className="text-[10px] text-gray-600 mb-0.5">Tisqaad College // Hargeisa</p>
                <p className="text-[9.5px] text-gray-500 italic">2020 - 2022</p>
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* ==================== PAGE 2 ==================== */}
      <div className="w-[210mm] h-[297mm] bg-white relative shadow-2xl overflow-hidden box-border">
        
        {/* Leftmost Margin Line */}
        <div className="absolute left-[40px] top-0 bottom-0 w-[1px] bg-gray-300"></div>

        {/* Minimal Header Line to maintain grid continuity */}
        <div className="h-[40px] w-full border-b border-gray-300 flex items-center pl-[80px]">
          <span className="text-[9px] font-bold tracking-widest text-gray-400 uppercase">Mubarik Osman // Page 2</span>
        </div>

        {/* Full layout columns */}
        <div className="flex w-full h-[calc(100%-40px)]">
          
          {/* Left Column (Experience Continued & Projects) */}
          <div className="w-[62%] pl-[80px] pr-[35px] py-[35px]">
            <h2 className="text-[13px] font-bold tracking-[0.15em] uppercase text-[#111] mb-8">
              Experience (Cont.)
            </h2>
            
            <div className="mb-8">
              <div className="flex justify-between items-baseline mb-1">
                <h3 className="text-[11px] font-bold uppercase text-[#111] tracking-wide">Developer</h3>
                <span className="text-[9.5px] font-bold text-gray-500 uppercase">2022</span>
              </div>
              <p className="text-[10px] text-blue-600 font-medium mb-2 uppercase tracking-wide">Arday Caawiye // Education</p>
              <p className="text-[10.5px] text-gray-600 leading-[1.6] text-justify mb-2">
                Designed and deployed a highly specific educational mobile application built to assist secondary students in critical examination preparation.
              </p>
              <ul className="text-[10.5px] text-gray-600 space-y-1 mt-2">
                <li className="flex gap-2"><span className="text-blue-600 mt-[4px] text-[14px] leading-none">•</span> Architected the application explicitly as a smart exam engine strictly utilizing structured curriculum assets.</li>
                <li className="flex gap-2"><span className="text-blue-600 mt-[4px] text-[14px] leading-none">•</span> Structured referral mechanics, comprehensive marketing plans, and store deployment parameters.</li>
              </ul>
            </div>

            <div className="mb-8">
              <div className="flex justify-between items-baseline mb-1">
                <h3 className="text-[11px] font-bold uppercase text-[#111] tracking-wide">System Architect</h3>
                <span className="text-[9.5px] font-bold text-gray-500 uppercase">2026</span>
              </div>
              <p className="text-[10px] text-blue-600 font-medium mb-2 uppercase tracking-wide">TailorOS // B2B Software</p>
              <p className="text-[10.5px] text-gray-600 leading-[1.6] text-justify">
                Built tailored business management application frontend layouts, specialized dynamic customer forms, and highly tuned database configurations utilizing Next.js for maximum performance.
              </p>
            </div>

            <div className="mb-8">
              <div className="flex justify-between items-baseline mb-1">
                <h3 className="text-[11px] font-bold uppercase text-[#111] tracking-wide">Innovation Competitor</h3>
                <span className="text-[9.5px] font-bold text-gray-500 uppercase">2025</span>
              </div>
              <p className="text-[10px] text-blue-600 font-medium mb-2 uppercase tracking-wide">Biyo Kaab Platform // Tech Innovation</p>
              <p className="text-[10.5px] text-gray-600 leading-[1.6] text-justify">
                Developed a comprehensive multi-slide pitch deck and hardware specifications for an automated water management utility aimed at solving localized resource challenges.
              </p>
            </div>

            <div>
              <div className="flex justify-between items-baseline mb-1">
                <h3 className="text-[11px] font-bold uppercase text-[#111] tracking-wide">Lead Developer</h3>
                <span className="text-[9.5px] font-bold text-gray-500 uppercase">2026</span>
              </div>
              <p className="text-[10px] text-blue-600 font-medium mb-2 uppercase tracking-wide">Diplomatic & News Portal // Web</p>
              <p className="text-[10.5px] text-gray-600 leading-[1.6] text-justify">
                Designed sophisticated web layouts and database schemas for a high-profile diplomatic platform aimed at showcasing public relations, trade development, and media alignment.
              </p>
            </div>

          </div>

          {/* Vertical Divider */}
          <div className="w-[1px] bg-gray-300"></div>

          {/* Right Column (Expertise & Awards/Projects) */}
          <div className="w-[38%] flex flex-col">
            
            <div className="pl-[35px] pr-[45px] py-[35px] border-b border-gray-300">
              <h2 className="text-[13px] font-bold tracking-[0.15em] uppercase text-[#111] mb-8">
                Expertise
              </h2>
              
              <ul className="space-y-3.5">
                {skills.map((skill, index) => (
                  <li key={index} className="flex items-center gap-3 text-[10.5px] text-[#111] font-semibold tracking-wide">
                    <div className="w-1.5 h-1.5 bg-blue-600 rounded-full shrink-0"></div>
                    {skill}
                  </li>
                ))}
              </ul>
            </div>

            <div className="pl-[35px] pr-[45px] py-[35px]">
              <h2 className="text-[13px] font-bold tracking-[0.15em] uppercase text-[#111] mb-8">
                Capabilities
              </h2>

              <div className="mb-6">
                <h3 className="text-[10px] font-bold uppercase text-[#111] mb-1">Motion Graphics</h3>
                <p className="text-[10.5px] text-gray-600 leading-[1.5] mt-1">
                  Proficient in designing motion graphics and application promo animations. Experience with animation workflows, expression scripts, and asset preparation techniques.
                </p>
              </div>

              <div>
                <h3 className="text-[10px] font-bold uppercase text-[#111] mb-1">Classical Poetry Translation</h3>
                <p className="text-[10.5px] text-gray-600 leading-[1.5] mt-1">
                  Strong engagement with Somali poetry, specifically classical poetic forms, maintaining structural and stylistic formatting refinement.
                </p>
              </div>

            </div>

          </div>
        </div>
      </div>
    </div>
  );
}