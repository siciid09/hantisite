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

// --- Reusable Section Header ---
function SectionHeader({ title, className = '' }: { title: string; className?: string }) {
  return (
    <h2 className={`border-b-[3px] border-black pb-1.5 font-extrabold uppercase tracking-[0.25em] text-[12px] mb-5 text-black ${className}`}>
      <EditableText text={title} />
    </h2>
  );
}

export default function MubarikSalesCoverLetter() {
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
      <div className="w-[210mm] h-[297mm] bg-white mx-auto shadow-2xl print:shadow-none p-[12mm] box-border relative print-page flex flex-col mb-10 print:mb-0">
        
        {/* HEADER AREA - Exact match to the Sales CV template */}
        <div className="w-full flex flex-row items-center border-b-4 border-black pb-6 mb-8 shrink-0">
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
            <EditableText as="h2" text="SALES MANAGER | BUSINESS DEVELOPMENT MANAGER" className="text-[10px] font-bold tracking-[0.2em] uppercase text-gray-600 leading-snug mb-4 block" />
            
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
            </div>
          </div>
        </div>

        {/* TWO-COLUMN LAYOUT FOR LETTER BODY */}
        <div className="flex gap-[12mm] flex-1">
          
          {/* LEFT COLUMN - Metadata */}
          <div className="w-[35%] flex flex-col gap-6">
            
            <div className="bg-gray-50 p-5 rounded-lg border border-gray-200">
              <SectionHeader title="Application Details" className="!mb-4" />
              <div className="space-y-4 text-[11px] font-semibold text-gray-800">
                <div>
                  <h3 className="text-[9px] font-extrabold uppercase tracking-widest text-gray-500 mb-1"><EditableText text="Date" /></h3>
                  <EditableText text="July 18, 2026" />
                </div>
                <div>
                  <h3 className="text-[9px] font-extrabold uppercase tracking-widest text-gray-500 mb-1"><EditableText text="Target Role" /></h3>
                  <EditableText text="Sales Manager" />
                </div>
                <div>
                  <h3 className="text-[9px] font-extrabold uppercase tracking-widest text-gray-500 mb-1"><EditableText text="Addressed To" /></h3>
                  <p className="font-extrabold text-black"><EditableText text="Head of Commercial" /></p>
                  <p><EditableText text="Commercial Department" /></p>
                  <p><EditableText text="Dahabshiil Motors" /></p>
                  <p><EditableText text="Hargeisa, Somaliland" /></p>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN - Letter Content */}
          <div className="w-[65%] flex flex-col">
            
            <div className="mb-5">
              <EditableText text="Dear Head of Commercial," className="font-extrabold text-black text-[13px]" />
            </div>

            <div className="space-y-4 text-[11.5px] leading-[1.75] text-justify font-medium text-gray-800 flex-grow">
              <p>
                <EditableText text="I am writing to express my strong interest in the Sales Manager position at Dahabshiil Motors. With over 6 years of continuous leadership experience in business growth, customer relationship management, and commercial operations, I am highly equipped to develop effective sales strategies, manage your sales teams, and drive significant revenue growth for your automotive portfolio." />
              </p>
              
              <p>
                <EditableText text="In my current role as Founder and Business Development Manager at Hantikaab Online, I have successfully partnered with over 76 businesses to optimize their sales processes and improve operational efficiency. I have extensive experience managing the complete sales cycle—from initial lead generation and negotiations to complex B2B closings and post-sale retention. This background directly aligns with your requirement for a candidate possessing strong business development and strategic planning skills." />
              </p>

              <p>
                <EditableText text="A key component of your job requirement is proficiency in CRM systems and data analysis. I have spearheaded digital sales transformations and delivered over 50 ERP/CRM implementations, ensuring sales teams transition from manual tracking to automated pipeline management. This expertise allows me to accurately forecast sales, monitor team productivity, and present reliable performance reports to executive management." />
              </p>

              <p>
                <EditableText text="Furthermore, during my tenure at Waaheen Group, I managed over 100 client relationships and consistently negotiated successful agreements to achieve ambitious revenue targets. I am passionate about coaching sales teams, establishing strict service quality guidelines, and maintaining the high professional standards expected at Dahabshiil Motors." />
              </p>

              <p>
                <EditableText text="I have attached my resume and credentials in a single PDF document per your application instructions. I welcome the opportunity to discuss how my analytical abilities, sales leadership, and commercial acumen can increase your market share and customer satisfaction." />
              </p>
            </div>

            {/* Sign-off */}
            <div className="mt-8 pt-6 border-t-[3px] border-black">
              <EditableText text="Sincerely," className="block mb-4 text-gray-600 font-bold text-[11.5px]" />
              <EditableText text="MUBARIK OSMAN ABDI" className="block font-black text-[16px] text-black uppercase tracking-widest" />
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