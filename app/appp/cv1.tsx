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

// --- Reusable Section Header (Modernized CV1 Style) ---
function SectionHeader({ title, className = '' }: { title: string; className?: string }) {
  return (
    <h2 className={`border-b-[3px] border-black pb-1.5 font-extrabold uppercase tracking-[0.25em] text-[12px] mb-5 text-black ${className}`}>
      <EditableText text={title} />
    </h2>
  );
}

export default function MubarikCVSalesTwoPages() {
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
    <div className="min-h-screen bg-gray-200 py-10 print:bg-white print:py-0 text-gray-900 font-sans">
      
      {/* Floating Download Button (Hidden in PDF) */}
      <button 
        onClick={handleDownloadPDF}
        className="fixed top-6 right-6 bg-black hover:bg-gray-800 text-white font-bold py-3 px-6 rounded-xl shadow-lg print:hidden z-50 flex items-center gap-2 transition-all uppercase tracking-widest text-[11px]"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path>
        </svg>
        Save as PDF
      </button>

      {/* =========================================
          PAGE 1 (Exactly A4 Dimensions)
          ========================================= */}
      <div className="w-[210mm] min-h-[297mm] bg-white mx-auto shadow-2xl print:shadow-none p-[12mm] box-border relative print-page flex flex-col mb-10 print:mb-0">
        
        {/* HEADER AREA - Highly visible, modern layout */}
        <div className="w-full flex flex-row items-center border-b-4 border-black pb-6 mb-6 shrink-0">
          {/* Profile Image */}
          <div 
            className="w-28 h-28 mr-6 rounded-full bg-gray-100 overflow-hidden border-2 border-black relative cursor-pointer group shrink-0"
            onClick={() => fileInputRef.current?.click()}
          >
            {imageSrc ? (
              <img src={imageSrc} alt="Profile" className="w-full h-full object-cover" />
            ) : (
              <svg className="w-full h-full text-gray-300 p-3" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
              </svg>
            )}
            <div className="absolute inset-0 bg-black/60 hidden group-hover:flex items-center justify-center text-white text-[10px] font-bold text-center p-1 transition-all print:hidden">
              Upload Photo
            </div>
            <input type="file" ref={fileInputRef} onChange={handleImageChange} className="hidden" accept="image/*" />
          </div>

          {/* Name, Title & Contact Info */}
          <div className="flex-1">
            <EditableText as="h1" text="MUBARIK OSMAN ABDI" className="text-4xl font-black uppercase tracking-tighter leading-none mb-2 text-black" />
            <EditableText as="h2" text="SALES MANAGER | BUSINESS DEVELOPMENT MANAGER | COMMERCIAL OPERATIONS" className="text-[10px] font-bold tracking-[0.2em] uppercase text-gray-600 leading-snug mb-4 block" />
            
            {/* Horizontal Contact Bar */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[10.5px] font-semibold text-gray-700">
              <div className="flex items-center gap-1.5">
                <svg className="w-3.5 h-3.5 text-black" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd"/></svg>
                <EditableText text="Hargeisa, Somaliland" />
              </div>
              <div className="flex items-center gap-1.5">
                <svg className="w-3.5 h-3.5 text-black" fill="currentColor" viewBox="0 0 20 20"><path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z"/></svg>
                <EditableText text="+252 65 3227084" />
              </div>
              <div className="flex items-center gap-1.5">
                <svg className="w-3.5 h-3.5 text-black" fill="currentColor" viewBox="0 0 20 20"><path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z"/><path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z"/></svg>
                <EditableText text="zamaier372@gmail.com" />
              </div>
              <div className="flex items-center gap-1.5">
                <svg className="w-3.5 h-3.5 text-black" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9"></path></svg>
                <EditableText text="mubarikosman.com" />
              </div>
              <div className="flex items-center gap-1.5">
                <svg className="w-3.5 h-3.5 text-black" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.338 16.338H13.67V12.16c0-.995-.017-2.277-1.387-2.277-1.39 0-1.601 1.086-1.601 2.207v4.248H8.014v-8.59h2.559v1.174h.037c.356-.675 1.227-1.387 2.526-1.387 2.703 0 3.203 1.778 3.203 4.092v4.71zM5.005 6.575a1.548 1.548 0 11-.003-3.096 1.548 1.548 0 01.003 3.096zm-1.337 9.763H6.34v-8.59H3.667v8.59zM17.668 1H2.328C1.595 1 1 1.581 1 2.298v15.403C1 18.418 1.595 19 2.328 19h15.34c.734 0 1.332-.582 1.332-1.299V2.298C19 1.581 18.402 1 17.668 1z" clipRule="evenodd"/></svg>
                <EditableText text="linkedin.com/in/mubarik-osman-abdi" />
              </div>
            </div>
          </div>
        </div>

        {/* TWO-COLUMN LAYOUT PAGE 1 */}
        <div className="flex gap-[12mm] flex-1">
          
          {/* LEFT COLUMN PAGE 1 (60% Width for emphasis) */}
          <div className="w-[60%] flex flex-col gap-6">
            
           {/* 1. Professional Profile */}
            <div>
              <SectionHeader title="Professional Profile" />
              <div className="text-[11px] leading-[1.65] text-justify space-y-2.5 font-medium text-gray-800">
                <p>
                  <EditableText text="Results-driven Sales and Business Development professional with 10 years of sales experience, including 6 years of continuous experience in business growth, customer relationship management, and commercial operations." />
                </p>
                <p>
                  <EditableText text="Founder of Hantikaab Online, helping 76+ businesses improve operational efficiency, optimize sales processes, strengthen customer management, and drive business growth. Successfully partnered with businesses across multiple industries to improve sales performance, customer engagement, and operational efficiency." />
                </p>
                <p>
                  <EditableText text="Known for strong leadership, negotiation, commercial acumen, and strategic thinking, delivering customer-focused solutions that increase revenue, productivity, and long-term business success." />
                </p>
              </div>
            </div>

            {/* 2. Key Achievements */}
            <div>
              <SectionHeader title="Key Achievements" />
              <ul className="text-[11px] leading-[1.6] list-disc pl-4 space-y-1.5 font-semibold text-black">
                <li><EditableText text="Helped 76+ businesses improve operational efficiency, productivity, and business performance through tailored solutions." /></li>
                <li><EditableText text="Built long-term relationships with 76+ business owners and decision-makers through consultative selling and service." /></li>
                <li><EditableText text="Developed customer acquisition strategies that expanded the client base across multiple industries." /></li>
                <li><EditableText text="Delivered 50+ ERP implementations and conducted 200+ business consultations to optimize commercial workflows." /></li>
              </ul>
            </div>

            {/* 3. Professional Experience (Part 1 - Hantikaab) */}
            <div>
              <SectionHeader title="Professional Experience" />
              <div className="mb-2">
                <div className="flex justify-between items-end mb-1">
                  <h3 className="font-extrabold text-[12.5px] uppercase tracking-wide text-black"><EditableText text="Founder & Business Development Manager" /></h3>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 whitespace-nowrap"><EditableText text="2023 - Present" /></span>
                </div>
                <p className="text-[11.5px] font-bold text-gray-800 mb-1.5"><EditableText text="Hantikaab Online" /></p>
                <p className="text-[10.5px] mb-2 leading-relaxed font-medium italic text-gray-600">
                  <EditableText text="Founder and business leader of Hantikaab Online, a business management and ERP platform supporting 76+ businesses across the region by improving their operational processes, customer management, sales tracking, and business efficiency." />
                </p>
                <ul className="text-[10.5px] list-disc pl-4 space-y-1.5 leading-[1.55] font-medium text-gray-800">
                  <li><EditableText text="Built and managed a business solution platform, successfully delivering 50+ ERP implementations to help organizations grow." /></li>
                  <li><EditableText text="Conducted 200+ business consultations, analyzing client challenges and implementing solutions to improve productivity." /></li>
                  <li><EditableText text="Developed customer acquisition strategies that expanded the client base across multiple industries." /></li>
                  <li><EditableText text="Managed the complete sales cycle including lead generation, customer meetings, presentations, negotiations, onboarding, and after-sales support." /></li>
                </ul>
              </div>
            </div>

          </div>

          {/* RIGHT COLUMN PAGE 1 (40% Width) */}
          <div className="w-[40%] flex flex-col gap-6">
            
            {/* 4. Core Competencies */}
            <div className="bg-gray-50 p-5 rounded-lg border border-gray-200">
              <SectionHeader title="Core Competencies" className="!mb-4" />
              <div className="space-y-4">
                <div>
                  <h3 className="text-[10.5px] font-extrabold uppercase tracking-widest text-black mb-1.5"><EditableText text="Sales Leadership" /></h3>
                  <div className="flex flex-wrap gap-1 text-[9px] font-semibold text-gray-700">
                    {['Sales Strategy', 'Sales Team Leadership', 'Target Achievement', 'Performance Monitoring', 'Sales Forecasting', 'Pipeline Management', 'Revenue Growth'].map((skill, i) => (
                      <span key={i} className="bg-white border border-gray-300 px-1.5 py-1 rounded"><EditableText text={skill} /></span>
                    ))}
                  </div>
                </div>
                <div>
                  <h3 className="text-[10.5px] font-extrabold uppercase tracking-widest text-black mb-1.5"><EditableText text="Business Development" /></h3>
                  <div className="flex flex-wrap gap-1 text-[9px] font-semibold text-gray-700">
                    {['Lead Generation', 'Customer Acquisition', 'Market Expansion', 'Corporate Client Mgmt', 'Partnership Development', 'Market Research'].map((skill, i) => (
                      <span key={i} className="bg-white border border-gray-300 px-1.5 py-1 rounded"><EditableText text={skill} /></span>
                    ))}
                  </div>
                </div>
                <div>
                  <h3 className="text-[10.5px] font-extrabold uppercase tracking-widest text-black mb-1.5"><EditableText text="Customer Relationship" /></h3>
                  <div className="flex flex-wrap gap-1 text-[9px] font-semibold text-gray-700">
                    {['CRM Management', 'Customer Success', 'Account Management', 'Customer Retention', 'Business Negotiation', 'Closing Sales'].map((skill, i) => (
                      <span key={i} className="bg-white border border-gray-300 px-1.5 py-1 rounded"><EditableText text={skill} /></span>
                    ))}
                  </div>
                </div>
                <div>
                  <h3 className="text-[10.5px] font-extrabold uppercase tracking-widest text-black mb-1.5"><EditableText text="Commercial Operations" /></h3>
                  <div className="flex flex-wrap gap-1 text-[9px] font-semibold text-gray-700">
                    {['Sales Reporting', 'Business Analysis', 'Budget Planning', 'Business Process Improvement'].map((skill, i) => (
                      <span key={i} className="bg-white border border-gray-300 px-1.5 py-1 rounded"><EditableText text={skill} /></span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* 5. Software & Business Tools */}
            <div>
              <SectionHeader title="Business Tools" />
              <ul className="text-[10.5px] list-none space-y-2 font-medium text-gray-800">
                <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-black rounded-full shrink-0"></div><EditableText text="CRM & ERP Systems (Odoo, Hantikaab)" /></li>
                <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-black rounded-full shrink-0"></div><EditableText text="Microsoft Office Suite (Advanced)" /></li>
                <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-black rounded-full shrink-0"></div><EditableText text="Excel Reporting & Sales Analytics" /></li>
                <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-black rounded-full shrink-0"></div><EditableText text="Digital Marketing Platforms" /></li>
                <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-black rounded-full shrink-0"></div><EditableText text="E-commerce Platforms" /></li>
              </ul>
            </div>
          </div>

        </div>
      </div>

      {/* PAGE BREAK FOR PRINT */}
      <div className="break-before-page print:block hidden"></div>

      {/* =========================================
          PAGE 2 (Exactly A4 Dimensions)
          ========================================= */}
      <div className="w-[210mm] min-h-[297mm] bg-white mx-auto shadow-2xl print:shadow-none p-[12mm] box-border relative print-page flex flex-col pb-10">
        
        {/* TWO-COLUMN LAYOUT PAGE 2 */}
        <div className="flex gap-[12mm] flex-1">
          
          {/* LEFT COLUMN PAGE 2 */}
          <div className="w-[60%] flex flex-col gap-7">
            
            {/* Experience Continued */}
            <div>
              <SectionHeader title="Experience Continued" />
              
              {/* Hantikaab Continued from Page 1 */}
              <div className="mb-6">
                <p className="text-[11.5px] font-bold text-gray-800 mb-1.5"><EditableText text="Hantikaab Online (Continued)" /></p>
                <ul className="text-[10.5px] list-disc pl-4 space-y-1.5 leading-[1.55] font-medium text-gray-800">
                  <li><EditableText text="Consulted business owners on improving sales workflows, inventory management, customer relationships, and operational processes." /></li>
                  <li><EditableText text="Helped businesses reduce manual processes, improve efficiency, and make data-driven decisions through digital solutions." /></li>
                  <li><EditableText text="Built long-term relationships with 76+ business owners and decision-makers." /></li>
                  <li><EditableText text="Managed CRM activities, customer follow-ups, and sales pipeline development." /></li>
                  <li><EditableText text="Prepared business reports, performance analysis, and growth strategies." /></li>
                  <li><EditableText text="Led product demonstrations and trained 80+ business users on system optimization." /></li>
                </ul>
              </div>

              {/* Experience 2 - Waaheen Group */}
              <div className="mb-6">
                <div className="flex justify-between items-end mb-1">
                  <h3 className="font-extrabold text-[12.5px] uppercase tracking-wide text-black"><EditableText text="Sales & Business Development Professional" /></h3>
                </div>
                <p className="text-[11.5px] font-bold text-gray-800 mb-1.5"><EditableText text="Waaheen Group" /></p>
                <p className="text-[10.5px] mb-2 leading-relaxed font-medium italic text-gray-600">
                  <EditableText text="Managed 100+ client relationships while supporting business growth and achieving commercial objectives." />
                </p>
                <ul className="text-[10.5px] list-disc pl-4 space-y-1.5 leading-[1.55] font-medium text-gray-800">
                  <li><EditableText text="Developed relationships with customers and business clients to identify needs and provide targeted solutions." /></li>
                  <li><EditableText text="Managed customer communication and structured follow-up activities to ensure consistent engagement." /></li>
                  <li><EditableText text="Supported sales growth through highly effective customer engagement and pipeline tracking." /></li>
                  <li><EditableText text="Negotiated successfully with customers, maintaining strict professional relationships and closing deals." /></li>
                  <li><EditableText text="Assisted leadership in consistently achieving outlined business sales objectives and revenue targets." /></li>
                  <li><EditableText text="Monitored customer satisfaction metrics and enforced strict service quality guidelines across the board." /></li>
                </ul>
              </div>

              {/* Experience 3 - Alkhayraate */}
              <div className="mb-6">
                <div className="flex justify-between items-end mb-1">
                  <h3 className="font-extrabold text-[12.5px] uppercase tracking-wide text-black"><EditableText text="Sales & Customer Relations Officer" /></h3>
                </div>
                <p className="text-[11.5px] font-bold text-gray-800 mb-1.5"><EditableText text="Alkhayraate Business Center" /></p>
                <p className="text-[10.5px] mb-2 leading-relaxed font-medium italic text-gray-600">
                  <EditableText text="Supported critical sales operations, new customer acquisition, and comprehensive business development activities." />
                </p>
                <ul className="text-[10.5px] list-disc pl-4 space-y-1.5 leading-[1.55] font-medium text-gray-800">
                  <li><EditableText text="Actively managed customer interactions, addressed incoming sales inquiries, and mitigated operational bottlenecks." /></li>
                  <li><EditableText text="Built and nurtured highly positive, long-lasting relationships with corporate and individual clients." /></li>
                  <li><EditableText text="Supported daily sales operations, ensuring smooth transactional flow and accurate record-keeping." /></li>
                  <li><EditableText text="Maintained deeply organized customer records and updated sales information logs within the company system." /></li>
                  <li><EditableText text="Assisted commercial teams with executing broad marketing and promotional activities for product launches." /></li>
                  <li><EditableText text="Helped design processes to continuously improve the end-to-end customer experience and drive retention." /></li>
                </ul>
              </div>
            </div>

           

          </div>

          {/* RIGHT COLUMN PAGE 2 */}
          <div className="w-[40%] flex flex-col gap-7">
            
            {/* 6. Education */}
            <div>
              <SectionHeader title="Education" />
              <div className="space-y-4 text-[10.5px]">
                <div>
                  <h3 className="font-bold text-black uppercase leading-tight mb-0.5"><EditableText text="Bachelor of Software Engineering (BSE)" /></h3>
                  <p className="text-gray-600 font-medium"><EditableText text="2022 – Present | Golis University" /></p>
                </div>
                <div>
                  <h3 className="font-bold text-black uppercase leading-tight mb-0.5"><EditableText text="Diploma in IT & Computer Science" /></h3>
                  <p className="text-gray-600 font-medium"><EditableText text="2020 – 2022 | Tisqaad College" /></p>
                </div>
                <div>
                  <h3 className="font-bold text-black uppercase leading-tight mb-0.5"><EditableText text="High School Certificate" /></h3>
                  <p className="text-gray-600 font-medium"><EditableText text="2019 – 2022 | Hamdan High School" /></p>
                </div>
                <div>
                  <h3 className="font-bold text-black uppercase leading-tight mb-0.5"><EditableText text="Computer Fundamentals & MS Apps" /></h3>
                  <p className="text-gray-600 font-medium"><EditableText text="2017 – 2018 | Tisqaad College" /></p>
                </div>
              </div>
            </div>

            {/* 7. Certifications */}
            <div>
              <SectionHeader title="Certifications" />
              <div className="space-y-4 text-[10.5px]">
                <div>
                  <h3 className="font-bold text-black uppercase leading-tight mb-0.5"><EditableText text="Digital Marketing Certification" /></h3>
                  <p className="text-gray-500 text-[9.5px] italic leading-[1.4]"><EditableText text="Digital marketing strategies, Social media marketing, Customer acquisition, Marketing analytics" /></p>
                </div>
                <div>
                  <h3 className="font-bold text-black uppercase leading-tight mb-0.5"><EditableText text="E-commerce Certification" /></h3>
                  <p className="text-gray-500 text-[9.5px] italic leading-[1.4]"><EditableText text="Online business management, Digital sales channels, Customer experience optimization" /></p>
                </div>
                <div>
                  <h3 className="font-bold text-black uppercase leading-tight mb-0.5"><EditableText text="Microsoft IT Support Professional" /></h3>
                  <p className="text-gray-500 text-[9.5px] italic leading-[1.4]"><EditableText text="Microsoft Office, Business technology solutions" /></p>
                </div>
                <div>
                  <h3 className="font-bold text-black uppercase leading-tight mb-0.5"><EditableText text="Google Cybersecurity Professional" /></h3>
                  <p className="text-gray-500 text-[9.5px] italic leading-[1.4]"><EditableText text="Data protection, Security awareness" /></p>
                </div>
              </div>
            </div>

            {/* 8. Languages */}
            <div>
              <SectionHeader title="Languages" />
              <div className="space-y-2.5 text-[10.5px] font-bold">
                <div className="flex justify-between items-center border-b border-dashed border-gray-300 pb-1">
                  <span className="uppercase tracking-wide text-black"><EditableText text="Somali" /></span>
                  <span className="text-gray-500 uppercase text-[9px]"><EditableText text="Native" /></span>
                </div>
                <div className="flex justify-between items-center border-b border-dashed border-gray-300 pb-1">
                  <span className="uppercase tracking-wide text-black"><EditableText text="English" /></span>
                  <span className="text-gray-500 uppercase text-[9px]"><EditableText text="Fluent" /></span>
                </div>
                <div className="flex justify-between items-center pb-1">
                  <span className="uppercase tracking-wide text-black"><EditableText text="Arabic" /></span>
                  <span className="text-gray-500 uppercase text-[9px]"><EditableText text="Basic" /></span>
                </div>
              </div>
            </div>

            {/* NEW SECTION: Strategic Sales & Commercial Initiatives */}
            <div className="mt-7">
              <SectionHeader title="Strategic Commercial Initiatives" />
              <div className="space-y-4">
                <div>
                  <h3 className="text-[11px] font-extrabold text-black uppercase mb-1"><EditableText text="B2B Partnership Expansion" /></h3>
                  <p className="text-[10.5px] leading-relaxed text-gray-800 font-medium">
                    <EditableText text="Led B2B partnership initiatives that expanded commercial opportunities and strengthened long-term client relationships. Formulated targeted enterprise outreach strategies, resulting in sustainable service agreements." />
                  </p>
                </div>
                <div>
                  <h3 className="text-[11px] font-extrabold text-black uppercase mb-1"><EditableText text="Digital Sales Transformation" /></h3>
                  <p className="text-[10.5px] leading-relaxed text-gray-800 font-medium">
                    <EditableText text="Spearheaded CRM tool integration across sales teams, transitioning operations from manual to automated tracking. This drastically reduced lead response times and provided real-time conversion visibility." />
                  </p>
                </div>
              </div>
            </div>

            {/* 9. References */}
            <div className="mt-auto pb-4">
              <SectionHeader title="References" />
              <p className="text-[10.5px] font-medium text-gray-600 italic">
                <EditableText text="Professional references and commercial performance metrics available upon request." />
              </p>
            </div>

          </div>

        </div>
      </div>

      {/* Critical Print & Layout CSS */}
      <style dangerouslySetInnerHTML={{__html: `
        @media print {
          /* Force exact colors & layout rendering */
          body { 
            -webkit-print-color-adjust: exact !important; 
            print-color-adjust: exact !important; 
            background: white !important;
            margin: 0 !important;
            padding: 0 !important;
          }
          /* Standard A4 layout handling */
          @page { 
            size: A4 portrait !important; 
            margin: 0mm !important; 
          }
          .print-page { 
            box-shadow: none !important; 
            margin: 0 !important;
            border: none !important;
          }
          /* Remove editing highlights in PDF */
          .editable-field {
            outline: none !important;
            background: transparent !important;
          }
        }
      `}} />
    </div>
  );
}