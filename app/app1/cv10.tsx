import React, { useState, useRef } from 'react';

// --- Editable Text Component ---
const EditableText = ({ text, as: Tag = 'span', className = '' }: any) => {
  return (
    <Tag
      contentEditable
      suppressContentEditableWarning
      className={`outline-none hover:bg-gray-100 focus:bg-blue-50 transition-colors cursor-text editable-field ${className}`}
    >
      {text}
    </Tag>
  );
};

const CVTemplate: React.FC = () => {
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const url = URL.createObjectURL(e.target.files[0]);
      setImageSrc(url);
    }
  };

  const handleDownloadPDF = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-gray-200 py-10 flex flex-col items-center gap-10 font-sans print:py-0 print:bg-white print:gap-0">
      
      {/* Floating Download Button (Hidden in PDF) */}
      <button 
        onClick={handleDownloadPDF}
        className="fixed top-6 right-6 bg-slate-900 hover:bg-slate-800 text-white font-bold py-3 px-6 rounded-xl shadow-lg print:hidden z-50 flex items-center gap-2 transition-all uppercase tracking-widest text-[11px]"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path>
        </svg>
        Save as PDF
      </button>

      {/* --- PAGE 1 (Strictly A4 Dimension) --- */}
      <div className="w-[210mm] h-[297mm] bg-white shadow-2xl relative flex flex-col print:shadow-none print:m-0 overflow-hidden box-border">
        
        {/* Header Section */}
        <div className="flex justify-between items-center px-10 py-10 bg-slate-50 border-b-4 border-slate-900 shrink-0">
          <div className="flex flex-col items-start flex-1 pr-6">
            <EditableText as="h1" text="MUBARIK" className="text-[2.75rem] leading-none font-light text-slate-900 tracking-widest uppercase" />
            <EditableText as="h1" text="OSMAN ABDI" className="text-[2.75rem] leading-none font-black text-slate-900 tracking-widest mt-1 uppercase" />
            <div className="bg-slate-900 text-white text-[10.5px] font-bold tracking-[0.2em] uppercase py-2.5 px-5 mt-5 inline-block shadow-sm">
              <EditableText text="Customer Support Officer | Receptionist | IT Support" />
            </div>
          </div>
          
          {/* Profile Picture Placeholder */}
          <div 
            className="w-[125px] h-[125px] bg-slate-200 rounded-full shrink-0 relative cursor-pointer group overflow-hidden border-4 border-white shadow-md"
            onClick={() => fileInputRef.current?.click()}
          >
            {imageSrc ? (
              <img src={imageSrc} alt="Profile" className="w-full h-full object-cover" />
            ) : (
              <svg className="w-full h-full text-slate-400 p-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
              </svg>
            )}
            <div className="absolute inset-0 bg-black/60 hidden group-hover:flex items-center justify-center text-white text-[10px] font-bold text-center p-1 transition-all print:hidden">
              Upload Photo
            </div>
            <input type="file" ref={fileInputRef} onChange={handleImageChange} className="hidden" accept="image/*" />
          </div>
        </div>

        {/* Main Content Split Page 1 */}
        <div className="flex flex-grow border-t border-gray-200 bg-white h-full overflow-hidden">
          
          {/* LEFT COLUMN PAGE 1 (62%) */}
          <div className="w-[62%] border-r border-gray-200 flex flex-col h-full">
            
            {/* Profile */}
            <div className="border-b border-gray-200 px-10 py-8 shrink-0">
              <h2 className="text-sm font-black tracking-[0.2em] uppercase text-slate-900 mb-4 flex items-center gap-2">
                <div className="w-2 h-2 bg-slate-900 rounded-full"></div>
                <EditableText text="Professional Profile" />
              </h2>
              <div className="text-[11px] leading-[1.7] text-gray-600 text-justify space-y-3 font-medium">
                <p>
                  <EditableText text="Professional and customer-focused IT Support Specialist with experience providing technical assistance, business software support, customer communication, and administrative coordination. Skilled in handling customer inquiries, managing digital records, supporting office operations, and delivering professional service experiences." />
                </p>
                <p>
                  <EditableText text="Experienced in Microsoft Office applications, CRM/database management, email communication, troubleshooting, and business technology solutions. Strong ability to communicate with customers professionally, coordinate requests, maintain accurate records, and support operational teams." />
                </p>
                <p>
                  <EditableText text="Certified in Google Digital Marketing & E-commerce, with knowledge of customer engagement, digital communication, analytics, and customer relationship management. Seeking to contribute strong communication, organization, and technology skills as a Customer Support Officer / Receptionist at Dahabshiil Motors." />
                </p>
              </div>
            </div>

            {/* Experience Part 1 */}
            <div className="px-10 py-8 flex-grow">
              <h2 className="text-sm font-black tracking-[0.2em] uppercase text-slate-900 mb-5 flex items-center gap-2">
                <div className="w-2 h-2 bg-slate-900 rounded-full"></div>
                <EditableText text="Professional Experience" />
              </h2>
              
              {/* Job 1 */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center w-full">
                    <h4 className="text-[11.5px] font-black text-slate-900 uppercase tracking-wide"><EditableText text="IT Support & Software Engineer" /></h4>
                    <div className="flex-grow border-b border-dashed border-gray-300 mx-3"></div>
                  </div>
                  <div className="text-[10px] font-bold text-blue-700 whitespace-nowrap text-right uppercase tracking-wider bg-blue-50 px-2 py-0.5 rounded">
                    <EditableText text="2022 – Present" />
                  </div>
                </div>
                <div className="text-[10.5px] text-slate-500 mb-3 font-bold uppercase tracking-wide">
                  <EditableText text="Self-Employed / Freelance | Hargeisa" />
                </div>
                
                <h5 className="text-[10.5px] font-bold text-slate-800 mb-2 underline decoration-gray-300 underline-offset-4"><EditableText text="Key Responsibilities:" /></h5>
                <ul className="list-none text-[11px] text-gray-600 space-y-1.5 ml-1 mb-3 leading-relaxed font-medium">
                  <li className="flex items-start"><span className="text-blue-600 mr-2.5 text-sm leading-none">•</span> <EditableText text="Provided technical support and customer assistance for business clients." /></li>
                  <li className="flex items-start"><span className="text-blue-600 mr-2.5 text-sm leading-none">•</span> <EditableText text="Installed, configured, and maintained Windows operating systems and business applications." /></li>
                  <li className="flex items-start"><span className="text-blue-600 mr-2.5 text-sm leading-none">•</span> <EditableText text="Supported Microsoft Office and Microsoft 365 users with daily technical issues." /></li>
                  <li className="flex items-start"><span className="text-blue-600 mr-2.5 text-sm leading-none">•</span> <EditableText text="Configured email accounts, user permissions, and business communication tools." /></li>
                  <li className="flex items-start"><span className="text-blue-600 mr-2.5 text-sm leading-none">•</span> <EditableText text="Diagnosed hardware and software problems and provided timely solutions." /></li>
                  <li className="flex items-start"><span className="text-blue-600 mr-2.5 text-sm leading-none">•</span> <EditableText text="Installed and configured printers, scanners, and office equipment." /></li>
                  <li className="flex items-start"><span className="text-blue-600 mr-2.5 text-sm leading-none">•</span> <EditableText text="Assisted organizations with software implementation and digital workflow improvements." /></li>
                  <li className="flex items-start"><span className="text-blue-600 mr-2.5 text-sm leading-none">•</span> <EditableText text="Maintained customer records, tracked requests, and followed up on technical issues." /></li>
                  <li className="flex items-start"><span className="text-blue-600 mr-2.5 text-sm leading-none">•</span> <EditableText text="Communicated directly with clients to understand problems and deliver professional solutions." /></li>
                  <li className="flex items-start"><span className="text-blue-600 mr-2.5 text-sm leading-none">•</span> <EditableText text="Supported business operations through technology and administrative assistance." /></li>
                </ul>

                <h5 className="text-[10.5px] font-bold text-slate-800 mb-2 underline decoration-gray-300 underline-offset-4"><EditableText text="Key Achievements:" /></h5>
                <ul className="list-none text-[11px] text-gray-600 space-y-1.5 ml-1 leading-relaxed font-medium">
                  <li className="flex items-start"><span className="text-blue-600 mr-2.5 text-sm leading-none">•</span> <EditableText text="Improved business efficiency by implementing reliable software solutions." /></li>
                  <li className="flex items-start"><span className="text-blue-600 mr-2.5 text-sm leading-none">•</span> <EditableText text="Successfully supported multiple clients with different technical requirements." /></li>
                  <li className="flex items-start"><span className="text-blue-600 mr-2.5 text-sm leading-none">•</span> <EditableText text="Developed strong customer communication and problem-solving skills." /></li>
                </ul>
              </div>

            </div>
          </div>

          {/* RIGHT COLUMN PAGE 1 (38%) */}
          <div className="w-[38%] flex flex-col bg-slate-50 h-full">
            
            {/* Contact */}
            <div className="border-b border-gray-200 px-8 py-8 shrink-0">
              <h2 className="text-[11px] font-black tracking-[0.2em] uppercase text-slate-900 mb-5 flex items-center gap-2">
                <EditableText text="Contact Info" />
              </h2>
              <div className="flex flex-col space-y-4 text-[11px] text-slate-700 font-medium">
                <div className="flex items-center gap-3">
                  <div className="w-5 flex justify-center text-blue-700 shrink-0">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                  </div>
                  <EditableText text="Hargeisa, Somaliland" />
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-5 flex justify-center text-blue-700 shrink-0">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
                  </div>
                  <EditableText text="+252 65 322 7084" />
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-5 flex justify-center text-blue-700 shrink-0">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><rect x="2" y="4" width="20" height="16" rx="2"></rect><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"></path></svg>
                  </div>
                  <span className="break-all"><EditableText text="zamaier372@gmail.com" /></span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-5 flex justify-center text-blue-700 shrink-0">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>
                  </div>
                  <EditableText text="mubarikosman.com" />
                </div>
              </div>
            </div>

            {/* Customer Service & Reception Skills */}
            <div className="border-b border-gray-200 px-8 py-7 shrink-0">
              <h2 className="text-[11px] font-black tracking-[0.15em] uppercase text-slate-900 mb-4"><EditableText text="Customer Service & Reception" /></h2>
              <ul className="list-none text-[10px] text-slate-700 space-y-2 ml-1 font-medium">
                <li className="flex items-start leading-tight"><span className="text-blue-700 mr-2 font-bold">✓</span> <EditableText text="Customer Relationship Management (CRM)" /></li>
                <li className="flex items-start leading-tight"><span className="text-blue-700 mr-2 font-bold">✓</span> <EditableText text="Front Desk Operations" /></li>
                <li className="flex items-start leading-tight"><span className="text-blue-700 mr-2 font-bold">✓</span> <EditableText text="Visitor Reception & Management" /></li>
                <li className="flex items-start leading-tight"><span className="text-blue-700 mr-2 font-bold">✓</span> <EditableText text="Customer Inquiry Handling" /></li>
                <li className="flex items-start leading-tight"><span className="text-blue-700 mr-2 font-bold">✓</span> <EditableText text="Appointment Scheduling" /></li>
                <li className="flex items-start leading-tight"><span className="text-blue-700 mr-2 font-bold">✓</span> <EditableText text="Complaint Handling & Resolution" /></li>
                <li className="flex items-start leading-tight"><span className="text-blue-700 mr-2 font-bold">✓</span> <EditableText text="Customer Follow-up" /></li>
                <li className="flex items-start leading-tight"><span className="text-blue-700 mr-2 font-bold">✓</span> <EditableText text="Professional Telephone Communication" /></li>
                <li className="flex items-start leading-tight"><span className="text-blue-700 mr-2 font-bold">✓</span> <EditableText text="Meeting Room Coordination" /></li>
              </ul>
            </div>

            {/* Administrative Skills */}
            <div className="px-8 py-7 shrink-0 flex-grow">
              <h2 className="text-[11px] font-black tracking-[0.15em] uppercase text-slate-900 mb-4"><EditableText text="Administrative Coordination" /></h2>
              <ul className="list-none text-[10px] text-slate-700 space-y-2 ml-1 font-medium">
                <li className="flex items-start leading-tight"><span className="text-blue-700 mr-2 font-bold">✓</span> <EditableText text="Data Entry & Customer Record Mgmt" /></li>
                <li className="flex items-start leading-tight"><span className="text-blue-700 mr-2 font-bold">✓</span> <EditableText text="Document & Correspondence Mgmt" /></li>
                <li className="flex items-start leading-tight"><span className="text-blue-700 mr-2 font-bold">✓</span> <EditableText text="Report Preparation" /></li>
                <li className="flex items-start leading-tight"><span className="text-blue-700 mr-2 font-bold">✓</span> <EditableText text="Office Coordination & Filing" /></li>
                <li className="flex items-start leading-tight"><span className="text-blue-700 mr-2 font-bold">✓</span> <EditableText text="Email Management" /></li>
                <li className="flex items-start leading-tight"><span className="text-blue-700 mr-2 font-bold">✓</span> <EditableText text="Calendar Scheduling" /></li>
                <li className="flex items-start leading-tight"><span className="text-blue-700 mr-2 font-bold">✓</span> <EditableText text="Confidential Information Handling" /></li>
              </ul>
            </div>

          </div>
        </div>
      </div>

      {/* PAGE BREAK FOR PRINT */}
      <div className="break-before-page print:block hidden"></div>

      {/* --- PAGE 2 (Strictly A4 Dimension) --- */}
      <div className="w-[210mm] h-[297mm] bg-white shadow-2xl relative flex flex-col print:shadow-none print:m-0 overflow-hidden box-border">
        
        {/* Subtle continued header line to tie the design together */}
        <div className="w-full h-3 bg-slate-900 border-b border-blue-700 shrink-0"></div>

        <div className="flex flex-grow h-full overflow-hidden">
          {/* LEFT COLUMN PAGE 2 (62%) */}
          <div className="w-[62%] border-r border-gray-200 flex flex-col h-full">
            
            {/* Continued Experience */}
            <div className="px-10 py-8 border-b border-gray-200 shrink-0">
              
              {/* Job 2 */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center w-full">
                    <h4 className="text-[11.5px] font-black text-slate-900 uppercase tracking-wide"><EditableText text="Digital Marketing & Customer Engagement" /></h4>
                    <div className="flex-grow border-b border-dashed border-gray-300 mx-3"></div>
                  </div>
                </div>
                <div className="text-[10.5px] text-slate-500 mb-3 font-bold uppercase tracking-wide">
                  <EditableText text="Freelance Projects" />
                </div>
                <h5 className="text-[10.5px] font-bold text-slate-800 mb-2 underline decoration-gray-300 underline-offset-4"><EditableText text="Key Responsibilities:" /></h5>
                <ul className="list-none text-[11px] text-gray-600 space-y-1.5 ml-1 leading-relaxed font-medium">
                  <li className="flex items-start"><span className="text-blue-600 mr-2.5 text-sm leading-none">•</span> <EditableText text="Managed online customer communication and engagement activities." /></li>
                  <li className="flex items-start"><span className="text-blue-600 mr-2.5 text-sm leading-none">•</span> <EditableText text="Created digital campaigns focused on customer awareness and interaction." /></li>
                  <li className="flex items-start"><span className="text-blue-600 mr-2.5 text-sm leading-none">•</span> <EditableText text="Analyzed marketing performance and customer behavior data." /></li>
                  <li className="flex items-start"><span className="text-blue-600 mr-2.5 text-sm leading-none">•</span> <EditableText text="Applied email marketing and customer loyalty strategies." /></li>
                  <li className="flex items-start"><span className="text-blue-600 mr-2.5 text-sm leading-none">•</span> <EditableText text="Used digital platforms to communicate with customers and improve engagement." /></li>
                </ul>
              </div>
            </div>

            {/* Certifications */}
            <div className="px-10 py-6 shrink-0">
              <h2 className="text-sm font-black tracking-[0.2em] uppercase text-slate-900 mb-4 flex items-center gap-2">
                <div className="w-2 h-2 bg-slate-900 rounded-full"></div>
                <EditableText text="Professional Certifications" />
              </h2>
              
              {/* Cert 1 */}
              <div className="mb-5">
                 <h4 className="text-[11px] font-black text-slate-900 uppercase mb-0.5"><EditableText text="Google Digital Marketing & E-commerce" /></h4>
                 <div className="text-[10px] text-blue-700 font-bold mb-0.5"><EditableText text="Google | Coursera (Nov 2025)" /></div>
                 <div className="text-[9px] text-gray-400 mb-2 uppercase tracking-wider"><EditableText text="Credential ID: U10MP14CQ6K6" /></div>
                 
                 <ul className="list-disc text-[10px] text-gray-600 space-y-1 ml-4 font-medium">
                   <li><EditableText text="Foundations of Digital Marketing & E-commerce" /></li>
                   <li><EditableText text="Attract and Engage Customers with Digital Marketing" /></li>
                   <li><EditableText text="From Likes to Leads: Interact with Customers Online" /></li>
                   <li><EditableText text="Think Outside the Inbox: Email Marketing" /></li>
                   <li><EditableText text="Assess for Success: Marketing Analytics" /></li>
                   <li><EditableText text="Make the Sale: Build, Launch, and Manage Stores" /></li>
                   <li><EditableText text="Satisfaction Guaranteed: Develop Customer Loyalty" /></li>
                 </ul>
              </div>

              {/* Cert 2 */}
              <div>
                 <h4 className="text-[11px] font-black text-slate-900 uppercase mb-0.5"><EditableText text="IT & Computer Science Certifications" /></h4>
                 <div className="text-[10px] text-blue-700 font-bold mb-1.5"><EditableText text="Tisqaad College" /></div>
                 
                 <ul className="list-disc text-[10px] text-gray-600 space-y-1 ml-4 font-medium">
                   <li><EditableText text="IT and Computer Science Program (2020 – 2022)" /></li>
                   <li><EditableText text="Computer Fundamentals & Microsoft Cert (2017 – 2018)" /></li>
                 </ul>
              </div>
            </div>

            {/* NEW: Customer Experience & Relationship Mgmt */}
            <div className="border-t border-gray-200 px-10 py-5 shrink-0">
              <h2 className="text-[11px] font-black tracking-[0.15em] uppercase text-slate-900 mb-3 flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-slate-900 rounded-full"></div>
                <EditableText text="Customer Experience & Relationship Mgmt" />
              </h2>
              <ul className="list-none text-[10px] text-slate-700 space-y-1.5 ml-1 font-medium">
                <li className="flex items-start leading-tight"><span className="text-blue-700 mr-2 font-bold">✓</span> <EditableText text="Building trust and positive relationships with customers" /></li>
                <li className="flex items-start leading-tight"><span className="text-blue-700 mr-2 font-bold">✓</span> <EditableText text="Understanding customer needs and providing suitable support" /></li>
                <li className="flex items-start leading-tight"><span className="text-blue-700 mr-2 font-bold">✓</span> <EditableText text="Following up on customer requests and service updates" /></li>
                <li className="flex items-start leading-tight"><span className="text-blue-700 mr-2 font-bold">✓</span> <EditableText text="Collecting customer feedback to improve service quality" /></li>
                <li className="flex items-start leading-tight"><span className="text-blue-700 mr-2 font-bold">✓</span> <EditableText text="Maintaining professionalism when handling difficult situations" /></li>
              </ul>
            </div>

            {/* NEW: Organizational & Administrative Support */}
            <div className="border-t border-gray-200 px-10 py-5 shrink-0 flex-grow">
              <h2 className="text-[11px] font-black tracking-[0.15em] uppercase text-slate-900 mb-3 flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-slate-900 rounded-full"></div>
                <EditableText text="Organizational & Admin Support" />
              </h2>
              <ul className="list-none text-[10px] text-slate-700 space-y-1.5 ml-1 font-medium">
                <li className="flex items-start leading-tight"><span className="text-blue-700 mr-2 font-bold">✓</span> <EditableText text="Managing daily tasks and priorities efficiently" /></li>
                <li className="flex items-start leading-tight"><span className="text-blue-700 mr-2 font-bold">✓</span> <EditableText text="Coordinating between customers and internal departments" /></li>
                <li className="flex items-start leading-tight"><span className="text-blue-700 mr-2 font-bold">✓</span> <EditableText text="Preparing basic reports and operational updates" /></li>
                <li className="flex items-start leading-tight"><span className="text-blue-700 mr-2 font-bold">✓</span> <EditableText text="Maintaining accurate files, records, and documentation" /></li>
                <li className="flex items-start leading-tight"><span className="text-blue-700 mr-2 font-bold">✓</span> <EditableText text="Supporting smooth office workflow and team activities" /></li>
              </ul>
            </div>

          </div>

          {/* RIGHT COLUMN PAGE 2 (38%) */}
          <div className="w-[38%] flex flex-col bg-slate-50 h-full">
            
            {/* Technical Skills */}
            <div className="border-b border-gray-200 px-8 py-5 mt-1 shrink-0">
              <h2 className="text-[11px] font-black tracking-[0.15em] uppercase text-slate-900 mb-3"><EditableText text="Technical Support Skills" /></h2>
              <ul className="list-none text-[10px] text-slate-700 space-y-1.5 ml-1 font-medium">
                <li className="flex items-start leading-tight"><span className="text-blue-700 mr-2 font-bold">✓</span> <EditableText text="Microsoft Word, Excel, PowerPoint" /></li>
                <li className="flex items-start leading-tight"><span className="text-blue-700 mr-2 font-bold">✓</span> <EditableText text="Microsoft 365 Support & Outlook" /></li>
                <li className="flex items-start leading-tight"><span className="text-blue-700 mr-2 font-bold">✓</span> <EditableText text="Windows Installation & Config" /></li>
                <li className="flex items-start leading-tight"><span className="text-blue-700 mr-2 font-bold">✓</span> <EditableText text="Business Software Installation" /></li>
                <li className="flex items-start leading-tight"><span className="text-blue-700 mr-2 font-bold">✓</span> <EditableText text="Hardware & Software Troubleshooting" /></li>
                <li className="flex items-start leading-tight"><span className="text-blue-700 mr-2 font-bold">✓</span> <EditableText text="Printer & Office Device Configuration" /></li>
                <li className="flex items-start leading-tight"><span className="text-blue-700 mr-2 font-bold">✓</span> <EditableText text="Email Account Setup & Config" /></li>
                <li className="flex items-start leading-tight"><span className="text-blue-700 mr-2 font-bold">✓</span> <EditableText text="Basic Network Support" /></li>
                <li className="flex items-start leading-tight"><span className="text-blue-700 mr-2 font-bold">✓</span> <EditableText text="CRM & Business Systems Integration" /></li>
              </ul>
            </div>

            {/* Education */}
            <div className="border-b border-gray-200 px-8 py-4 shrink-0">
              <h2 className="text-[11px] font-black tracking-[0.15em] uppercase text-slate-900 mb-3"><EditableText text="Education" /></h2>
              
              <div className="mb-2.5">
                <h4 className="text-[10px] font-bold text-slate-900 uppercase leading-tight"><EditableText text="Bachelor of Software Engineering" /></h4>
                <div className="text-[9px] text-blue-700 font-semibold mt-0.5"><EditableText text="Golis University" /></div>
                <div className="text-[8.5px] text-gray-500 mt-0.5"><EditableText text="Current Studies" /></div>
              </div>
              
              <div className="mb-2.5">
                <h4 className="text-[10px] font-bold text-slate-900 uppercase leading-tight"><EditableText text="Computer Science" /></h4>
                <div className="text-[9px] text-blue-700 font-semibold mt-0.5"><EditableText text="Tisqaad College" /></div>
                <div className="text-[8.5px] text-gray-500 mt-0.5"><EditableText text="2020 – 2022" /></div>
              </div>
              
              <div>
                <h4 className="text-[10px] font-bold text-slate-900 uppercase leading-tight"><EditableText text="High School Certificate" /></h4>
                <div className="text-[9px] text-blue-700 font-semibold mt-0.5"><EditableText text="Hamdan High School" /></div>
                <div className="text-[8.5px] text-gray-500 mt-0.5"><EditableText text="2019 – 2022" /></div>
              </div>
            </div>

            {/* Personal Competencies */}
            <div className="border-b border-gray-200 px-8 py-4 shrink-0">
              <h2 className="text-[11px] font-black tracking-[0.15em] uppercase text-slate-900 mb-3"><EditableText text="Personal Competencies" /></h2>
              <div className="flex flex-wrap gap-1.5 text-[9px] font-bold text-slate-700">
                {['Customer-Oriented', 'Excellent Communicator', 'Work Under Pressure', 'Fast Learner', 'Highly Organized', 'Problem Solver', 'Attention to Detail', 'Team Collaboration', 'High Confidentiality'].map((skill, i) => (
                  <span key={i} className="bg-white border border-gray-300 px-1.5 py-1 rounded shadow-sm"><EditableText text={skill} /></span>
                ))}
              </div>
            </div>

            

            {/* Languages & References */}
            <div className="px-8 py-4 shrink-0 flex-grow">
              <div className="flex justify-between items-end mb-2">
                <h2 className="text-[10px] font-black tracking-[0.15em] uppercase text-slate-900"><EditableText text="Languages" /></h2>
                <h2 className="text-[10px] font-black tracking-[0.15em] uppercase text-slate-900"><EditableText text="References" /></h2>
              </div>
              
              <div className="flex justify-between">
                <div className="space-y-1 text-[9px] font-bold text-slate-800 w-1/2 pr-2 border-r border-gray-300">
                  <div className="flex justify-between items-center">
                    <span><EditableText text="English" /></span>
                    <span className="text-blue-600 font-semibold text-[8px] uppercase tracking-wider"><EditableText text="Proficient" /></span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span><EditableText text="Somali" /></span>
                    <span className="text-blue-600 font-semibold text-[8px] uppercase tracking-wider"><EditableText text="Native" /></span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span><EditableText text="Arabic" /></span>
                    <span className="text-blue-600 font-semibold text-[8px] uppercase tracking-wider"><EditableText text="Basic" /></span>
                  </div>
                </div>
                
                <div className="w-1/2 pl-3 flex items-center">
                  <p className="text-[8.5px] text-gray-500 italic font-medium leading-tight">
                    <EditableText text="Professional references and credentials available upon request." />
                  </p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* Critical Print & Layout CSS */}
      <style dangerouslySetInnerHTML={{__html: `
        @media print {
          body { 
            -webkit-print-color-adjust: exact !important; 
            print-color-adjust: exact !important; 
            background: white !important;
            margin: 0 !important;
            padding: 0 !important;
          }
          @page { 
            size: A4 portrait !important; 
            margin: 0mm !important; 
          }
          .editable-field {
            outline: none !important;
            background: transparent !important;
          }
        }
      `}} />
    </div>
  );
};

export default CVTemplate;