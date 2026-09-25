import React, { useRef, useState } from "react";

const EditableText = ({
  children,
  as: Tag = "span",
  className = "",
}: {
  children: React.ReactNode;
  as?: React.ElementType;
  className?: string;
}) => (
  <Tag
    contentEditable
    suppressContentEditableWarning
    className={`outline-none hover:bg-gray-100 focus:bg-blue-50 transition-colors cursor-text editable-field ${className}`}
  >
    {children}
  </Tag>
);

const SectionTitle = ({ children }: { children: React.ReactNode }) => (
  <h2 className="text-[11px] font-black tracking-[0.18em] uppercase text-slate-900 mb-4 flex items-center gap-2">
    <span className="w-2 h-2 bg-slate-900 rounded-full shrink-0" />
    <EditableText>{children}</EditableText>
  </h2>
);

const SmallSectionTitle = ({ children }: { children: React.ReactNode }) => (
  <h2 className="text-[10px] font-black tracking-[0.14em] uppercase text-slate-900 mb-3">
    <EditableText>{children}</EditableText>
  </h2>
);

const BulletList = ({
  items,
  compact = false,
}: {
  items: string[];
  compact?: boolean;
}) => (
  <ul
    className={`list-none text-gray-600 ${
      compact ? "text-[9.5px] space-y-1" : "text-[10px] space-y-1.5"
    } ml-1 leading-relaxed font-medium`}
  >
    {items.map((item, i) => (
      <li key={i} className="flex items-start">
        <span className="text-blue-600 mr-2 text-sm leading-none">•</span>
        <EditableText>{item}</EditableText>
      </li>
    ))}
  </ul>
);

const CheckList = ({ items }: { items: string[] }) => (
  <ul className="list-none text-[9.5px] text-slate-700 space-y-1.5 ml-1 font-medium">
    {items.map((item, i) => (
      <li key={i} className="flex items-start leading-tight">
        <span className="text-blue-700 mr-2 font-bold">✓</span>
        <EditableText>{item}</EditableText>
      </li>
    ))}
  </ul>
);

const CVTemplate: React.FC = () => {
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setImageSrc(URL.createObjectURL(file));
  };

  const handleDownloadPDF = () => window.print();

  return (
    <div className="min-h-screen bg-gray-200 py-8 flex flex-col items-center gap-8 font-sans print:py-0 print:bg-white print:gap-0">
      <button
        onClick={handleDownloadPDF}
        className="fixed top-6 right-6 bg-slate-900 hover:bg-slate-800 text-white font-bold py-3 px-6 rounded-xl shadow-lg print:hidden z-50 uppercase tracking-widest text-[11px]"
      >
        Save as PDF
      </button>

      {/* PAGE 1 */}
      <div className="w-[210mm] h-[297mm] bg-white shadow-2xl relative flex flex-col print:shadow-none print:m-0 overflow-hidden box-border">
        <header className="flex justify-between items-center px-10 py-8 bg-slate-50 border-b-4 border-slate-900 shrink-0">
          <div className="flex flex-col items-start flex-1 pr-6">
            <EditableText as="h1" className="text-[2.35rem] leading-none font-light text-slate-900 tracking-[0.13em] uppercase">
              MUBARIK
            </EditableText>
            <EditableText as="h1" className="text-[2.35rem] leading-none font-black text-slate-900 tracking-[0.09em] mt-1 uppercase">
              OSMAN ABDIRAHMAN
            </EditableText>
            <div className="bg-slate-900 text-white text-[9px] font-bold tracking-[0.17em] uppercase py-2 px-4 mt-4">
              <EditableText>
                Banking & Financial Services | Finance | Sales & Marketing | Digital Banking | IT
              </EditableText>
            </div>
          </div>

          <div
            className="w-[112px] h-[112px] bg-slate-200 rounded-full shrink-0 relative cursor-pointer group overflow-hidden border-4 border-white shadow-md"
            onClick={() => fileInputRef.current?.click()}
          >
            {imageSrc ? (
              <img src={imageSrc} alt="Profile" className="w-full h-full object-cover" />
            ) : (
              <svg className="w-full h-full text-slate-400 p-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
              </svg>
            )}
            <div className="absolute inset-0 bg-black/60 hidden group-hover:flex items-center justify-center text-white text-[9px] font-bold text-center print:hidden">
              Upload Photo
            </div>
            <input ref={fileInputRef} type="file" onChange={handleImageChange} className="hidden" accept="image/*" />
          </div>
        </header>

        <div className="flex flex-grow border-t border-gray-200 h-full overflow-hidden">
          <main className="w-[64%] border-r border-gray-200 flex flex-col h-full">
            <section className="border-b border-gray-200 px-9 py-6 shrink-0">
              <SectionTitle>Professional Profile</SectionTitle>
              <div className="text-[9.8px] leading-[1.65] text-gray-600 text-justify space-y-2.5 font-medium">
                <p>
                  <EditableText>
                    Multidisciplinary banking, finance, business operations, sales, marketing, and technology professional with practical experience as a Finance Manager and Marketing & Sales Officer, supported by specialized professional training in Commercial Banking, Digital Banking, FinTech Transformation, Banking Payments, Financial Services, Banking Operations, Compliance, and Cybersecurity Risks in Financial Systems.
                  </EditableText>
                </p>
                <p>
                  <EditableText>
                    Combines business and financial-services knowledge with strong technical capabilities in information systems, databases, software development, cybersecurity, digital platforms, data, IT support, and business-management systems.
                  </EditableText>
                </p>
                <p>
                  <EditableText>
                    Experienced in financial and administrative operations, customer relationships, sales and business development, marketing, documentation, reporting, payment-related processes, and technology-enabled business operations.
                  </EditableText>
                </p>
              </div>
            </section>

            <section className="px-9 py-6 flex-grow overflow-hidden">
              <SectionTitle>Professional Experience</SectionTitle>

              <div className="mb-6">
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center w-full">
                    <h3 className="text-[11px] font-black text-slate-900 uppercase tracking-wide">
                      <EditableText>Finance Manager</EditableText>
                    </h3>
                    <div className="flex-grow border-b border-dashed border-gray-300 mx-3" />
                  </div>
                  <span className="text-[9px] font-bold text-blue-700 whitespace-nowrap bg-blue-50 px-2 py-0.5 rounded">
                    <EditableText>2023 – 2024</EditableText>
                  </span>
                </div>
                <div className="text-[9px] text-slate-500 mb-2 font-bold uppercase tracking-wide">
                  <EditableText>Gargaar Group / Gargaar Integrated Logistics | Hargeisa</EditableText>
                </div>
                <BulletList
                  items={[
                    "Managed and coordinated day-to-day financial and administrative activities supporting business operations.",
                    "Maintained financial records, transaction documentation, invoices, payment records, and supporting financial documents.",
                    "Monitored business expenses, operational costs, and financial transactions to support accurate financial reporting.",
                    "Assisted management with financial information, budgeting, expenditure monitoring, and business planning.",
                    "Coordinated payment follow-ups and maintained organized records of financial obligations and receivables.",
                    "Reviewed financial documentation for completeness and accuracy and supported reconciliation of business transactions.",
                    "Worked with management and operational teams to ensure financial information supported business decisions.",
                    "Maintained confidentiality and professional handling of financial and business information.",
                  ]}
                />
              </div>

              <div className="mb-5">
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center w-full">
                    <h3 className="text-[11px] font-black text-slate-900 uppercase tracking-wide">
                      <EditableText>Marketing & Sales Officer</EditableText>
                    </h3>
                    <div className="flex-grow border-b border-dashed border-gray-300 mx-3" />
                  </div>
                  <span className="text-[9px] font-bold text-blue-700 whitespace-nowrap bg-blue-50 px-2 py-0.5 rounded">
                    <EditableText>2021 – 2023</EditableText>
                  </span>
                </div>
                <div className="text-[9px] text-slate-500 mb-2 font-bold uppercase tracking-wide">
                  <EditableText>Gargaar Group / Gargaar Integrated Logistics | Hargeisa</EditableText>
                </div>
                <BulletList
                  items={[
                    "Supported marketing, sales, customer-development, and business-promotion activities.",
                    "Identified and followed up with prospective customers and business opportunities.",
                    "Communicated company services to existing and prospective clients and maintained professional customer relationships.",
                    "Assisted with quotations, proposals, customer inquiries, sales follow-ups, and commercial documentation.",
                    "Supported marketing campaigns and promotional activities and communicated customer requirements to operational teams.",
                    "Supported business-development activities and relationships with clients, suppliers, and business partners.",
                    "Prepared and maintained sales, marketing, correspondence, and business records.",
                  ]}
                />
              </div>

              <div className="border-t border-gray-200 pt-5">
                <SectionTitle>Selected Business & Technology Projects</SectionTitle>

                <div className="mb-4">
                  <h3 className="text-[10.5px] font-black uppercase text-slate-900">
                    <EditableText>Hargeisa Group Hospital — Management System</EditableText>
                  </h3>
                  <p className="text-[9.5px] text-gray-600 leading-relaxed mt-1">
                    <EditableText>
                      Hospital-management platform covering patient and appointment management, staff/providers, departments, facilities, authentication, administrative dashboards, audit/activity tracking, database records, and operational workflows.
                    </EditableText>
                  </p>
                </div>

                <div className="mb-4">
                  <h3 className="text-[10.5px] font-black uppercase text-slate-900">
                    <EditableText>Hargeisa Group Hospital — Appointment Application</EditableText>
                  </h3>
                  <p className="text-[9.5px] text-gray-600 leading-relaxed mt-1">
                    <EditableText>
                      Digital appointment application with scheduling, patient-facing workflows, provider information, authentication, database integration, and customer-facing digital services.
                    </EditableText>
                  </p>
                </div>

                <div>
                  <h3 className="text-[10.5px] font-black uppercase text-slate-900">
                    <EditableText>Hantikaab — POS & Business Management Platform</EditableText>
                  </h3>
                  <p className="text-[9.5px] text-gray-600 leading-relaxed mt-1">
                    <EditableText>
                      Multi-tenant POS/business platform covering sales, inventory, purchases, customers, suppliers, income and expenses, financial reporting, debt tracking, multiple currencies, payment methods, accounting concepts, analytics, HR, and offline POS.
                    </EditableText>
                  </p>
                </div>
              </div>
            </section>
          </main>

          <aside className="w-[36%] flex flex-col bg-slate-50 h-full">
            <section className="border-b border-gray-200 px-7 py-6">
              <SmallSectionTitle>Contact Information</SmallSectionTitle>
              <div className="space-y-3 text-[9.5px] text-slate-700 font-medium">
                <EditableText>Hargeisa, Somaliland</EditableText>
                <EditableText>[Your Phone Number]</EditableText>
                <EditableText>[Your Professional Email]</EditableText>
                <EditableText>[Your LinkedIn]</EditableText>
                <EditableText>mubarikosman.com</EditableText>
              </div>
            </section>

            <section className="border-b border-gray-200 px-7 py-5">
              <SmallSectionTitle>Banking & Finance</SmallSectionTitle>
              <CheckList items={[
                "Commercial Banking",
                "Retail Banking",
                "Corporate Banking",
                "Digital Banking",
                "FinTech",
                "Banking Operations",
                "Banking Payments",
                "Financial Administration",
                "Financial Records & Documentation",
                "Budgeting & Expense Monitoring",
                "Customer Banking Services",
                "Financial-System Risk Awareness",
              ]} />
            </section>

            <section className="border-b border-gray-200 px-7 py-5">
              <SmallSectionTitle>Sales, Marketing & Business</SmallSectionTitle>
              <CheckList items={[
                "Sales & Business Development",
                "Customer Relationship Management",
                "Customer Service",
                "Sales Follow-Up",
                "Quotations & Proposals",
                "Market Research",
                "Marketing & Promotion",
                "Commercial Communication",
                "Supplier & Partner Coordination",
              ]} />
            </section>

            <section className="px-7 py-5 flex-grow">
              <SmallSectionTitle>Risk, Security & Technology</SmallSectionTitle>
              <CheckList items={[
                "Banking Compliance Fundamentals",
                "Financial-System Cybersecurity",
                "Information Security",
                "Customer Data Protection",
                "Access & Authentication",
                "Information Systems",
                "Database Management",
                "Digital Transformation",
                "IT Support",
                "Business Automation",
                "POS / ERP Systems",
                "Data Analysis Fundamentals",
              ]} />
            </section>
          </aside>
        </div>
      </div>

      {/* PAGE 2 */}
      <div className="w-[210mm] h-[297mm] bg-white shadow-2xl relative flex flex-col print:shadow-none print:m-0 overflow-hidden box-border">
        <div className="w-full h-3 bg-slate-900 border-b border-blue-700 shrink-0" />
        <div className="flex flex-grow h-full overflow-hidden">
          <main className="w-[64%] border-r border-gray-200 flex flex-col h-full">
            <section className="px-9 py-6 border-b border-gray-200">
              <SectionTitle>More Selected Projects</SectionTitle>

              <div className="mb-5">
                <h3 className="text-[10.5px] font-black uppercase text-slate-900">
                  <EditableText>SLNTV — News & Media Application</EditableText>
                </h3>
                <p className="text-[9.5px] text-gray-600 leading-relaxed mt-1">
                  <EditableText>
                    Digital television/news platform covering news content, TV/media content, radio broadcasting, digital content delivery, mobile application experience, content organization, and user-facing services.
                  </EditableText>
                </p>
              </div>

              <div className="mb-5">
                <h3 className="text-[10.5px] font-black uppercase text-slate-900">
                  <EditableText>GuriUp — Digital Property Platform</EditableText>
                </h3>
                <p className="text-[9.5px] text-gray-600 leading-relaxed mt-1">
                  <EditableText>
                    Real-estate digital platform supporting property discovery, search and filtering, listings, user accounts, agent profiles, digital forms, database integration, location/map functionality, cloud storage, and customer-facing services.
                  </EditableText>
                </p>
              </div>

              <div>
                <h3 className="text-[10.5px] font-black uppercase text-slate-900">
                  <EditableText>ArdayCaawiye — Education Technology Platform</EditableText>
                </h3>
                <p className="text-[9.5px] text-gray-600 leading-relaxed mt-1">
                  <EditableText>
                    Student education platform with examination resources, quizzes, educational videos, tutorials, courses, offline learning, digital content management, and mobile application functionality.
                  </EditableText>
                </p>
              </div>
            </section>

            <section className="px-9 py-6 border-b border-gray-200">
              <SectionTitle>Banking & Financial Services Training</SectionTitle>
              <div className="space-y-2 text-[9.5px]">
                {[
                  ["Digital Banking & FinTech Transformation Specialization", "EDUCBA | September 2026"],
                  ["Complete Commercial Banking Specialization", "EDUCBA | September 2026"],
                  ["Banking Payments and Financial Services", "EDUCBA | September 2026"],
                  ["Analyze Digital Banking and FinTech Transformation", "EDUCBA | September 2026"],
                  ["Analyze Commercial Banking & Customer Strategy", "EDUCBA | September 2026"],
                  ["Analyze & Apply Commercial Banking Operations", "EDUCBA | September 2026"],
                  ["Analyze & Evaluate Retail Banking Operations & Compliance", "EDUCBA | September 2026"],
                  ["Analyze Corporate Banking Products & Strategies", "EDUCBA | September 2026"],
                  ["Analyze Corporate Banking Liability Products", "EDUCBA | September 2026"],
                  ["Analyze Cybersecurity Risks in Financial Systems", "EDUCBA | September 2026"],
                ].map(([name, meta]) => (
                  <div key={name} className="flex items-start gap-2">
                    <span className="text-blue-700 font-bold">•</span>
                    <div>
                      <div className="font-black text-slate-900"><EditableText>{name}</EditableText></div>
                      <div className="text-blue-700 font-semibold"><EditableText>{meta}</EditableText></div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="px-9 py-6 border-b border-gray-200">
              <SectionTitle>Professional Certifications</SectionTitle>
              <div className="grid grid-cols-1 gap-3 text-[9.5px]">
                <div>
                  <div className="font-black text-slate-900 uppercase"><EditableText>Google Cybersecurity Professional Certificate</EditableText></div>
                  <div className="text-blue-700 font-semibold"><EditableText>Google | July 2026</EditableText></div>
                </div>
                <div>
                  <div className="font-black text-slate-900 uppercase"><EditableText>Google Digital Marketing & E-commerce Professional Certificate</EditableText></div>
                  <div className="text-blue-700 font-semibold"><EditableText>Google | November 2025</EditableText></div>
                </div>
                <div>
                  <div className="font-black text-slate-900 uppercase"><EditableText>Microsoft IT Support Specialist Professional Certificate</EditableText></div>
                  <div className="text-blue-700 font-semibold"><EditableText>Microsoft | December 2025</EditableText></div>
                </div>
                <div><div className="font-black text-slate-900 uppercase"><EditableText>IBM Full Stack Software Developer Professional Certificate</EditableText></div></div>
                <div><div className="font-black text-slate-900 uppercase"><EditableText>Meta Intro to Social Media Marketing</EditableText></div></div>
                <div><div className="font-black text-slate-900 uppercase"><EditableText>Adobe Design Fundamentals with AI</EditableText></div></div>
                <div><div className="font-black text-slate-900 uppercase"><EditableText>Google Technical Support Fundamentals</EditableText></div></div>
              </div>
            </section>

            <section className="px-9 py-6 flex-grow">
              <SectionTitle>Education</SectionTitle>
              <div className="mb-5">
                <h3 className="text-[10.5px] font-black uppercase text-slate-900"><EditableText>Gollis University</EditableText></h3>
                <div className="text-blue-700 font-bold text-[9.5px]"><EditableText>Bachelor's Degree — Digital Media & Communication and ICT | Expected 2026</EditableText></div>
                <p className="text-[9px] text-gray-600 mt-1"><EditableText>Information & Communication Technology, digital systems, technology, digital communication, information systems, and digital media.</EditableText></p>
              </div>

              <div className="mb-5">
                <h3 className="text-[10.5px] font-black uppercase text-slate-900"><EditableText>Tisqaad College</EditableText></h3>
                <div className="text-blue-700 font-bold text-[9.5px]"><EditableText>Information Technology Studies / Professional Training | Completed 2022</EditableText></div>
                <p className="text-[9px] text-gray-600 mt-1"><EditableText>Web design, multimedia, computer hardware, networking, databases, programming, and IT fundamentals.</EditableText></p>
              </div>

              <div>
                <h3 className="text-[10.5px] font-black uppercase text-slate-900"><EditableText>Tisqaad Hamdan School</EditableText></h3>
                <div className="text-blue-700 font-bold text-[9.5px]"><EditableText>High School Education | Completed 2020</EditableText></div>
              </div>
            </section>
          </main>

          <aside className="w-[36%] bg-slate-50 flex flex-col h-full">
            <section className="border-b border-gray-200 px-7 py-6">
              <SmallSectionTitle>Technical Skills</SmallSectionTitle>
              <div className="space-y-2 text-[9px] text-slate-700 font-medium">
                <div><b>Programming:</b> JavaScript, PHP, C#, C++, Java, Dart, HTML, CSS</div>
                <div><b>Frameworks:</b> Next.js, React, Flutter, Node.js, WordPress, Tailwind CSS</div>
                <div><b>Databases:</b> PostgreSQL, MySQL, MongoDB, Supabase, Firebase / Firestore</div>
                <div><b>Cloud:</b> Google Cloud, Firebase, Vercel, GitHub, Git</div>
                <div><b>Systems:</b> Android Studio, Visual Studio, Windows, IT Support</div>
              </div>
            </section>

            <section className="border-b border-gray-200 px-7 py-6">
              <SmallSectionTitle>Business Technology</SmallSectionTitle>
              <CheckList items={[
                "POS Systems",
                "ERP Concepts",
                "CRM Concepts",
                "Payment Systems",
                "Financial-Management Systems",
                "Business Dashboards",
                "Database Systems",
                "REST APIs",
                "Authentication Systems",
                "Digital Platforms",
              ]} />
            </section>

            <section className="border-b border-gray-200 px-7 py-6">
              <SmallSectionTitle>Data & Analytics</SmallSectionTitle>
              <CheckList items={[
                "Database Management",
                "Data Organization",
                "Business Reporting",
                "Data Interpretation",
                "Business Analytics Concepts",
                "Operational Data",
                "Financial Data Awareness",
                "Data-Driven Decision Support",
              ]} />
            </section>

            <section className="border-b border-gray-200 px-7 py-6">
              <SmallSectionTitle>Cybersecurity</SmallSectionTitle>
              <CheckList items={[
                "Cybersecurity Fundamentals",
                "Financial-System Cybersecurity",
                "Information Security",
                "Digital-System Risks",
                "Customer-Data Protection",
                "Authentication & Access Control",
                "Secure Application Concepts",
                "Cybersecurity Awareness",
              ]} />
            </section>

            <section className="px-7 py-6 flex-grow">
              <SmallSectionTitle>Languages</SmallSectionTitle>
              <div className="space-y-2 text-[9.5px]">
                <div className="flex justify-between"><b>Somali</b><span className="text-blue-700 font-bold">Native</span></div>
                <div className="flex justify-between"><b>English</b><span className="text-blue-700 font-bold">Professional</span></div>
                <div className="flex justify-between"><b>Arabic</b><span className="text-blue-700 font-bold">Professional</span></div>
              </div>
            </section>
          </aside>
        </div>
      </div>

      {/* PAGE 3 */}
      <div className="w-[210mm] h-[297mm] bg-white shadow-2xl relative flex flex-col print:shadow-none print:m-0 overflow-hidden box-border">
        <div className="w-full h-3 bg-slate-900 border-b border-blue-700 shrink-0" />
        <div className="flex flex-grow h-full overflow-hidden">
          <main className="w-[64%] border-r border-gray-200 flex flex-col h-full">
            <section className="px-9 py-7 border-b border-gray-200">
              <SectionTitle>Data, Cybersecurity & Digital Business</SectionTitle>

              <div className="mb-5">
                <h3 className="text-[10px] font-black uppercase text-slate-900 mb-2"><EditableText>Data & Analytics</EditableText></h3>
                <CheckList items={[
                  "Database management",
                  "Data organization",
                  "Business reporting",
                  "Data interpretation",
                  "Business analytics concepts",
                  "Operational and financial data awareness",
                  "Data-driven decision support",
                ]} />
              </div>

              <div className="mb-5">
                <h3 className="text-[10px] font-black uppercase text-slate-900 mb-2"><EditableText>Cybersecurity</EditableText></h3>
                <CheckList items={[
                  "Cybersecurity fundamentals",
                  "Financial-system cybersecurity",
                  "Information security",
                  "Digital-system risks",
                  "Customer-data protection",
                  "Authentication and access control",
                  "Secure application concepts",
                ]} />
              </div>

              <div>
                <h3 className="text-[10px] font-black uppercase text-slate-900 mb-2"><EditableText>Digital Business</EditableText></h3>
                <CheckList items={[
                  "Digital transformation",
                  "Digital marketing",
                  "E-commerce",
                  "Customer engagement",
                  "Digital platforms",
                  "Business process automation",
                  "Technology-enabled business operations",
                ]} />
              </div>
            </section>

            <section className="px-9 py-7 border-b border-gray-200">
              <SectionTitle>Additional Professional Skills</SectionTitle>
              <div className="grid grid-cols-2 gap-x-7 gap-y-2 text-[9.5px] text-slate-700 font-medium">
                {[
                  "Financial Administration",
                  "Business Administration",
                  "Customer Service",
                  "Sales",
                  "Marketing",
                  "Business Development",
                  "Procurement Awareness",
                  "Project Coordination",
                  "Documentation",
                  "Reporting",
                  "Communication",
                  "Negotiation",
                  "Problem Solving",
                  "Team Collaboration",
                  "Technical Support",
                  "Graphic Design",
                  "Motion Graphics",
                  "Video Editing",
                  "SEO",
                  "Digital Content Creation",
                ].map((x) => <div key={x} className="flex gap-2"><span className="text-blue-700 font-bold">✓</span><EditableText>{x}</EditableText></div>)}
              </div>
            </section>

            <section className="px-9 py-7 border-b border-gray-200">
              <SectionTitle>Career Target</SectionTitle>
              <p className="text-[9.7px] text-gray-600 leading-relaxed mb-3">
                <EditableText>
                  Seeking professional opportunities within banks, financial institutions, fintech companies, payment-service providers, logistics organizations, technology companies, and other business institutions.
                </EditableText>
              </p>
              <div className="grid grid-cols-2 gap-x-7 gap-y-2 text-[9.5px] text-slate-700 font-medium">
                {[
                  "Banking Operations",
                  "Finance",
                  "Banking Administration",
                  "Customer Service",
                  "Commercial Banking",
                  "Retail Banking",
                  "Digital Banking",
                  "FinTech",
                  "Sales & Business Development",
                  "Marketing",
                  "IT & Banking Technology",
                  "Cybersecurity",
                  "Data & Business Analytics",
                  "Technology Consulting",
                  "IT Project Management",
                ].map((x) => <div key={x} className="flex gap-2"><span className="text-blue-700 font-bold">•</span><EditableText>{x}</EditableText></div>)}
              </div>
            </section>

            <section className="px-9 py-7 flex-grow">
              <SectionTitle>Professional Value</SectionTitle>
              <div className="text-[9.8px] leading-[1.65] text-gray-600 space-y-3">
                <p><EditableText><b className="text-slate-900">Finance + Technology:</b> Combines practical finance and business experience with technology skills that support modern financial institutions.</EditableText></p>
                <p><EditableText><b className="text-slate-900">Customer + Commercial:</b> Brings experience across customer relationships, sales, marketing, business development, documentation, and operational coordination.</EditableText></p>
                <p><EditableText><b className="text-slate-900">Digital Banking + Security:</b> Specialized banking and cybersecurity training supports an understanding of digital financial services, payment environments, customer information, and technology risk.</EditableText></p>
                <p><EditableText><b className="text-slate-900">Adaptable:</b> Comfortable working across finance, operations, technology, business systems, and customer-facing environments.</EditableText></p>
              </div>
            </section>
          </main>

          <aside className="w-[36%] bg-slate-50 flex flex-col h-full">
            <section className="px-7 py-7 border-b border-gray-200">
              <SmallSectionTitle>Professional References</SmallSectionTitle>

              <div className="mb-6">
                <h3 className="text-[10px] font-black uppercase text-slate-900"><EditableText>Ahmed Abdi Shire</EditableText></h3>
                <p className="text-[9px] text-blue-700 font-bold mt-1"><EditableText>Chief Executive Officer — Gargaar Group</EditableText></p>
                <p className="text-[8.5px] text-gray-500"><EditableText>Somaliland</EditableText></p>
              </div>

              <div className="mb-6">
                <h3 className="text-[10px] font-black uppercase text-slate-900"><EditableText>Yousuf Kayse Guuuxa</EditableText></h3>
                <p className="text-[9px] text-blue-700 font-bold mt-1"><EditableText>Deputy Minister of Aviation and Airports Development</EditableText></p>
                <p className="text-[8.5px] text-gray-500"><EditableText>Government of Somaliland</EditableText></p>
              </div>

              <div>
                <h3 className="text-[10px] font-black uppercase text-slate-900"><EditableText>Mohamed Ahmed Guleid</EditableText></h3>
                <p className="text-[9px] text-blue-700 font-bold mt-1"><EditableText>Chief of Field Office — UNICEF</EditableText></p>
                <p className="text-[8.5px] text-gray-500"><EditableText>Hargeisa, Somaliland</EditableText></p>
              </div>
            </section>

            <section className="px-7 py-7 border-b border-gray-200">
              <SmallSectionTitle>Professional Strengths</SmallSectionTitle>
              <div className="flex flex-wrap gap-1.5 text-[8.5px] font-bold text-slate-700">
                {[
                  "Analytical Thinking",
                  "Professional Communication",
                  "Attention to Detail",
                  "Customer Focus",
                  "Confidentiality",
                  "Problem Solving",
                  "Team Collaboration",
                  "Adaptability",
                  "Continuous Learning",
                  "Business Awareness",
                  "Technology Awareness",
                ].map((skill) => (
                  <span key={skill} className="bg-white border border-gray-300 px-1.5 py-1 rounded shadow-sm">
                    <EditableText>{skill}</EditableText>
                  </span>
                ))}
              </div>
            </section>

            <section className="px-7 py-7 border-b border-gray-200">
              <SmallSectionTitle>Career Direction</SmallSectionTitle>
              <p className="text-[9px] text-gray-600 leading-relaxed">
                <EditableText>
                  Current professional-development interests include Data Science, IT Project Management, Technology Consulting, Banking Technology, Digital Banking, FinTech, Cybersecurity, and Financial Services.
                </EditableText>
              </p>
            </section>

            <section className="px-7 py-7 flex-grow">
              <SmallSectionTitle>Declaration</SmallSectionTitle>
              <p className="text-[9px] text-gray-600 leading-relaxed">
                <EditableText>
                  I certify that the information presented in this CV is provided for professional consideration and can be supported by relevant certificates, project work, and professional references.
                </EditableText>
              </p>
            </section>
          </aside>
        </div>

        <footer className="absolute bottom-0 left-0 right-0 px-9 py-2 border-t border-gray-200 bg-white text-[7.5px] text-gray-400 flex justify-between uppercase tracking-widest">
          <span>Mubarik Osman Abdirahman</span>
          <span>Banking & Financial Services CV</span>
        </footer>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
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
