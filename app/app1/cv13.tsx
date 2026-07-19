import React, { useState } from 'react';

export default function ApplicationEmailSender() {
  const targetEmail = "hr.recruitment@dahabshiilmotors.com";

  // State for Email 1: Customer Support / Receptionist
  const [email1, setEmail1] = useState({
    subject: "Application for Customer Support Officer / Receptionist - Mubarik Osman Abdi",
    body: `Dear HR Team,

Please find attached my combined CV and Cover Letter for the Customer Support Officer / Receptionist position. 

With over 4 years of experience in front desk operations, IT support, and customer relationship management, I am highly eager to bring my organizational skills and professional etiquette to Dahabshiil Motors.

Thank you for your time and consideration.

Best regards,

Mubarik Osman Abdi
+252 65 3227084
zamaier372@gmail.com`
  });

  // State for Email 2: IT & HR Support Officer
  const [email2, setEmail2] = useState({
    subject: "Application for IT & HR Support Officer - Mubarik Osman Abdi",
    body: `Dear HR Team,

I am writing to submit my application for the IT & HR Support Officer position. Please find my combined resume and cover letter attached.

With 3+ years of experience managing IT infrastructure and administering ERP/HRIS systems (including Odoo equivalents), I am confident in my ability to ensure the secure and efficient operation of your technology environment while directly supporting the HR & Administration department.

I look forward to the possibility of discussing this role further.

Sincerely,

Mubarik Osman Abdi
+252 65 3227084
zamaier372@gmail.com`
  });

  // State for Email 3: Sales Manager
  const [email3, setEmail3] = useState({
    subject: "Application for Sales Manager - Mubarik Osman Abdi",
    body: `Dear Hiring Manager,

Please find attached my application for the Sales Manager position at Dahabshiil Motors. 

With over 6 years of experience in commercial operations, business development, and B2B partnership expansion, along with a strong track record of utilizing CRM systems to optimize sales pipelines, I am excited about the opportunity to drive vehicle sales and revenue growth for your team.

Thank you for reviewing my application.

Best regards,

Mubarik Osman Abdi
+252 65 3227084
zamaier372@gmail.com`
  });

  // Function to generate the direct Gmail compose URL
  const generateGmailLink = (subject: string, body: string) => {
    const encodedSubject = encodeURIComponent(subject);
    const encodedBody = encodeURIComponent(body);
    return `https://mail.google.com/mail/u/5/?view=cm&fs=1&to=${targetEmail}&su=${encodedSubject}&body=${encodedBody}`;
  };

  return (
    <div className="min-h-screen bg-gray-100 py-12 px-4 font-sans">
      <div className="max-w-5xl mx-auto">
        
        <div className="text-center mb-10">
          <h1 className="text-3xl font-black text-gray-900 tracking-tight mb-2 uppercase">Application Email Sender</h1>
          <p className="text-sm text-gray-500 font-medium">Edit your messages below and click to open directly in Gmail. <br/><strong className="text-red-500">Remember to attach your PDF manually before sending!</strong></p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Email 1 Card */}
          <div className="bg-white rounded-xl shadow-md border border-gray-200 flex flex-col overflow-hidden">
            <div className="bg-slate-900 text-white px-5 py-4 shrink-0">
              <h2 className="text-[11px] font-bold tracking-widest uppercase">Customer Support Officer</h2>
            </div>
            <div className="p-5 flex-1 flex flex-col gap-4">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">Subject</label>
                <input 
                  type="text" 
                  value={email1.subject}
                  onChange={(e) => setEmail1({...email1, subject: e.target.value})}
                  className="w-full text-sm p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                />
              </div>
              <div className="flex-1 flex flex-col">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">Message Body</label>
                <textarea 
                  value={email1.body}
                  onChange={(e) => setEmail1({...email1, body: e.target.value})}
                  className="w-full flex-1 min-h-[250px] text-sm p-3 border border-gray-300 rounded resize-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                />
              </div>
            </div>
            <div className="p-5 bg-gray-50 border-t border-gray-200 shrink-0">
              <a 
                href={generateGmailLink(email1.subject, email1.body)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full block text-center bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-4 rounded text-sm tracking-widest uppercase transition-colors"
              >
                Open in Gmail
              </a>
            </div>
          </div>

          {/* Email 2 Card */}
          <div className="bg-white rounded-xl shadow-md border border-gray-200 flex flex-col overflow-hidden">
            <div className="bg-blue-900 text-white px-5 py-4 shrink-0">
              <h2 className="text-[11px] font-bold tracking-widest uppercase">IT & HR Support Officer</h2>
            </div>
            <div className="p-5 flex-1 flex flex-col gap-4">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">Subject</label>
                <input 
                  type="text" 
                  value={email2.subject}
                  onChange={(e) => setEmail2({...email2, subject: e.target.value})}
                  className="w-full text-sm p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                />
              </div>
              <div className="flex-1 flex flex-col">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">Message Body</label>
                <textarea 
                  value={email2.body}
                  onChange={(e) => setEmail2({...email2, body: e.target.value})}
                  className="w-full flex-1 min-h-[250px] text-sm p-3 border border-gray-300 rounded resize-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                />
              </div>
            </div>
            <div className="p-5 bg-gray-50 border-t border-gray-200 shrink-0">
              <a 
                href={generateGmailLink(email2.subject, email2.body)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full block text-center bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-4 rounded text-sm tracking-widest uppercase transition-colors"
              >
                Open in Gmail
              </a>
            </div>
          </div>

          {/* Email 3 Card */}
          <div className="bg-white rounded-xl shadow-md border border-gray-200 flex flex-col overflow-hidden">
            <div className="bg-emerald-900 text-white px-5 py-4 shrink-0">
              <h2 className="text-[11px] font-bold tracking-widest uppercase">Sales Manager</h2>
            </div>
            <div className="p-5 flex-1 flex flex-col gap-4">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">Subject</label>
                <input 
                  type="text" 
                  value={email3.subject}
                  onChange={(e) => setEmail3({...email3, subject: e.target.value})}
                  className="w-full text-sm p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                />
              </div>
              <div className="flex-1 flex flex-col">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">Message Body</label>
                <textarea 
                  value={email3.body}
                  onChange={(e) => setEmail3({...email3, body: e.target.value})}
                  className="w-full flex-1 min-h-[250px] text-sm p-3 border border-gray-300 rounded resize-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                />
              </div>
            </div>
            <div className="p-5 bg-gray-50 border-t border-gray-200 shrink-0">
              <a 
                href={generateGmailLink(email3.subject, email3.body)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full block text-center bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-4 rounded text-sm tracking-widest uppercase transition-colors"
              >
                Open in Gmail
              </a>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}