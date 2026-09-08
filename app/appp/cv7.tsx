import React, { useRef, useState } from "react";

/*
  MUBARIK OSMAN ABDI
  PROFESSIONAL CV
  Somaliland Civil Service Commission – Grade "A"

  Requirements:
  - React
  - Tailwind CSS
  - Browser print -> Save as PDF
*/

const Editable = ({
  children,
  className = "",
  as: Tag = "span",
}: {
  children: React.ReactNode;
  className?: string;
  as?: any;
}) => {
  return (
    <Tag
      contentEditable
      suppressContentEditableWarning
      className={`editable ${className}`}
    >
      {children}
    </Tag>
  );
};

const SectionTitle = ({
  children,
  number,
}: {
  children: React.ReactNode;
  number?: string;
}) => (
  <div className="section-title">
    {number && <span className="section-number">{number}</span>}
    <h2>
      <Editable>{children}</Editable>
    </h2>
  </div>
);

const Experience = ({
  title,
  organization,
  period,
  description,
  bullets,
}: {
  title: string;
  organization: string;
  period: string;
  description?: string;
  bullets: string[];
}) => (
  <article className="experience">
    <div className="experience-header">
      <div>
        <h3>
          <Editable>{title}</Editable>
        </h3>
        <div className="organization">
          <Editable>{organization}</Editable>
        </div>
      </div>

      <div className="period">
        <Editable>{period}</Editable>
      </div>
    </div>

    {description && (
      <p className="experience-description">
        <Editable>{description}</Editable>
      </p>
    )}

    <ul>
      {bullets.map((bullet, index) => (
        <li key={index}>
          <Editable>{bullet}</Editable>
        </li>
      ))}
    </ul>
  </article>
);

const Project = ({
  name,
  description,
  achievement,
}: {
  name: string;
  description: string;
  achievement?: string;
}) => (
  <article className="project">
    <h3>
      <Editable>{name}</Editable>
    </h3>

    <p>
      <Editable>{description}</Editable>
    </p>

    {achievement && (
      <div className="project-achievement">
        <strong>Achievement:</strong>{" "}
        <Editable>{achievement}</Editable>
      </div>
    )}
  </article>
);

export default function MubarikProfessionalCV() {
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const imageUrl = URL.createObjectURL(file);
    setImageSrc(imageUrl);
  };

  const printCV = () => {
    window.print();
  };

  return (
    <>
      {/* =========================================================
          PRINT / GLOBAL STYLES
      ========================================================= */}
      <style>{`

        @page {
          size: A4 portrait;
          margin: 0;
        }

        * {
          box-sizing: border-box;
        }

        html,
        body {
          margin: 0;
          padding: 0;
          background: #e9e9e9;
        }

        body {
          font-family:
            Inter,
            "Segoe UI",
            Roboto,
            Helvetica,
            Arial,
            sans-serif;
          color: #111111;
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
        }

        .cv-wrapper {
          padding: 42px 0;
        }

        .cv-page {
          width: 210mm;
          min-height: 297mm;
          height: 297mm;
          background: #ffffff;
          margin: 0 auto 32px auto;
          padding: 15mm 15mm 12mm 15mm;
          position: relative;
          overflow: hidden;
          box-shadow: 0 12px 40px rgba(0,0,0,0.12);
        }

        .editable {
          outline: none;
          border-radius: 3px;
          transition: background 0.15s ease;
        }

        .editable:hover {
          background: #f4f4f4;
        }

        .editable:focus {
          background: #eef4ff;
        }

        /* =========================================================
           HEADER
        ========================================================= */

        .header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          padding-bottom: 18px;
          border-bottom: 2px solid #111;
        }

        .identity {
          flex: 1;
          padding-right: 20px;
        }

        .name {
          font-size: 31px;
          line-height: 0.98;
          font-weight: 850;
          letter-spacing: -1.5px;
          margin: 0;
          color: #080808;
        }

        .professional-title {
          margin-top: 8px;
          font-size: 10px;
          font-weight: 750;
          letter-spacing: 2.2px;
          text-transform: uppercase;
          color: #555;
          line-height: 1.5;
        }

        .contact-grid {
          margin-top: 15px;
          display: grid;
          grid-template-columns: repeat(2, max-content);
          column-gap: 18px;
          row-gap: 7px;
          font-size: 9px;
          font-weight: 550;
          color: #333;
        }

        .contact-item {
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .contact-icon {
          width: 14px;
          height: 14px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-size: 9px;
          font-weight: 800;
          border: 1px solid #222;
          border-radius: 50%;
          flex-shrink: 0;
        }

        .photo-container {
          width: 78px;
          height: 96px;
          border: 1px solid #111;
          background: #f4f4f4;
          position: relative;
          flex-shrink: 0;
          cursor: pointer;
          overflow: hidden;
        }

        .photo-container img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .photo-placeholder {
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          text-align: center;
          color: #777;
          font-size: 8px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 1px;
          padding: 10px;
        }

        .photo-overlay {
          position: absolute;
          inset: 0;
          display: none;
          align-items: center;
          justify-content: center;
          background: rgba(0,0,0,0.7);
          color: white;
          font-size: 8px;
          font-weight: 700;
          text-align: center;
        }

        .photo-container:hover .photo-overlay {
          display: flex;
        }

        /* =========================================================
           SECTION
        ========================================================= */

        .section {
          margin-top: 20px;
        }

        .section-title {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 10px;
          padding-bottom: 5px;
          border-bottom: 1.5px solid #111;
        }

        .section-title h2 {
          margin: 0;
          font-size: 10px;
          line-height: 1;
          text-transform: uppercase;
          letter-spacing: 2px;
          font-weight: 850;
          color: #111;
        }

        .section-number {
          font-size: 8px;
          font-weight: 850;
          color: #777;
          letter-spacing: 1px;
        }

        /* =========================================================
           PROFILE
        ========================================================= */

        .profile {
          font-size: 10px;
          line-height: 1.68;
          color: #2b2b2b;
          font-weight: 450;
          text-align: justify;
          margin: 0;
        }

        .profile strong {
          color: #111;
        }

        /* =========================================================
           TWO COLUMN GRID
        ========================================================= */

        .grid-main {
          display: grid;
          grid-template-columns: minmax(0, 1.62fr) minmax(0, 0.88fr);
          gap: 11mm;
        }

        .left-column,
        .right-column {
          min-width: 0;
        }

        /* =========================================================
           EXPERIENCE
        ========================================================= */

        .experience {
          margin-bottom: 19px;
        }

        .experience-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 15px;
        }

        .experience h3 {
          margin: 0;
          font-size: 11px;
          line-height: 1.3;
          font-weight: 800;
          color: #111;
        }

        .organization {
          margin-top: 3px;
          font-size: 9.5px;
          font-weight: 700;
          color: #555;
        }

        .period {
          white-space: nowrap;
          font-size: 8.5px;
          font-weight: 750;
          color: #666;
          letter-spacing: 0.5px;
        }

        .experience-description {
          margin: 7px 0 7px;
          font-size: 9px;
          line-height: 1.55;
          color: #555;
          font-style: italic;
        }

        .experience ul {
          margin: 0;
          padding-left: 15px;
        }

        .experience li {
          margin-bottom: 4px;
          padding-left: 2px;
          font-size: 9px;
          line-height: 1.52;
          color: #252525;
        }

        /* =========================================================
           SIDEBAR CARDS
        ========================================================= */

        .sidebar-box {
          border: 1px solid #d5d5d5;
          padding: 13px;
          margin-bottom: 17px;
        }

        .sidebar-box .section-title {
          margin-top: 0;
        }

        .skill-group {
          margin-bottom: 13px;
        }

        .skill-group:last-child {
          margin-bottom: 0;
        }

        .skill-group-title {
          font-size: 8px;
          font-weight: 850;
          letter-spacing: 1.2px;
          text-transform: uppercase;
          margin-bottom: 6px;
        }

        .skill-list {
          display: flex;
          flex-wrap: wrap;
          gap: 4px;
        }

        .skill {
          padding: 4px 6px;
          border: 1px solid #d3d3d3;
          background: #fafafa;
          font-size: 7.5px;
          font-weight: 600;
          color: #444;
        }

        /* =========================================================
           EDUCATION
        ========================================================= */

        .education-item {
          margin-bottom: 14px;
        }

        .education-item:last-child {
          margin-bottom: 0;
        }

        .education-degree {
          font-size: 9px;
          line-height: 1.35;
          font-weight: 800;
          color: #111;
        }

        .education-school {
          margin-top: 3px;
          font-size: 8.5px;
          color: #555;
          font-weight: 600;
        }

        .education-detail {
          margin-top: 4px;
          font-size: 8px;
          line-height: 1.45;
          color: #666;
        }

        /* =========================================================
           CERTIFICATIONS
        ========================================================= */

        .certification {
          padding-bottom: 10px;
          margin-bottom: 10px;
          border-bottom: 1px dotted #cfcfcf;
        }

        .certification:last-child {
          border-bottom: none;
          margin-bottom: 0;
          padding-bottom: 0;
        }

        .certification-title {
          font-size: 8.8px;
          line-height: 1.35;
          font-weight: 800;
          color: #111;
        }

        .certification-meta {
          margin-top: 2px;
          font-size: 7.8px;
          font-weight: 650;
          color: #666;
        }

        .certification-description {
          margin-top: 4px;
          font-size: 7.8px;
          line-height: 1.45;
          color: #555;
        }

        /* =========================================================
           PROJECTS
        ========================================================= */

        .project {
          margin-bottom: 15px;
        }

        .project h3 {
          margin: 0 0 4px;
          font-size: 9.5px;
          font-weight: 800;
        }

        .project p {
          margin: 0;
          font-size: 8.8px;
          line-height: 1.55;
          color: #444;
        }

        .project-achievement {
          margin-top: 5px;
          font-size: 8px;
          line-height: 1.45;
          color: #333;
        }

        /* =========================================================
           LANGUAGES
        ========================================================= */

        .language {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 6px 0;
          border-bottom: 1px dotted #ccc;
          font-size: 8.5px;
        }

        .language:last-child {
          border-bottom: none;
        }

        .language-name {
          font-weight: 750;
        }

        .language-level {
          color: #666;
          font-size: 7.5px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.7px;
        }

        /* =========================================================
           STRENGTHS
        ========================================================= */

        .strengths {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 7px 15px;
        }

        .strength {
          display: flex;
          gap: 6px;
          font-size: 8.5px;
          line-height: 1.4;
          color: #333;
        }

        .strength-dot {
          width: 5px;
          height: 5px;
          background: #111;
          margin-top: 4px;
          flex-shrink: 0;
        }

        /* =========================================================
           REFERENCES
        ========================================================= */

        .reference {
          margin-bottom: 13px;
        }

        .reference-name {
          font-size: 9px;
          font-weight: 800;
        }

        .reference-position {
          margin-top: 2px;
          font-size: 8px;
          color: #555;
          font-weight: 600;
        }

        .reference-contact {
          margin-top: 4px;
          font-size: 7.8px;
          color: #555;
          line-height: 1.5;
        }

        /* =========================================================
           PAGE FOOTER
        ========================================================= */

        .page-footer {
          position: absolute;
          bottom: 7mm;
          left: 15mm;
          right: 15mm;
          padding-top: 6px;
          border-top: 1px solid #ddd;
          display: flex;
          justify-content: space-between;
          font-size: 7px;
          color: #777;
          font-weight: 600;
          letter-spacing: 0.5px;
        }

        /* =========================================================
           PAGE 2 / 3 HEADERS
        ========================================================= */

        .continuation-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          padding-bottom: 10px;
          border-bottom: 1.5px solid #111;
          margin-bottom: 20px;
        }

        .continuation-title {
          font-size: 18px;
          font-weight: 850;
          letter-spacing: -0.5px;
        }

        .continuation-subtitle {
          font-size: 7.5px;
          text-transform: uppercase;
          letter-spacing: 1.5px;
          color: #777;
          font-weight: 750;
        }

        /* =========================================================
           PRINT
        ========================================================= */

        @media print {

          html,
          body {
            width: 210mm;
            background: white !important;
          }

          .cv-wrapper {
            padding: 0 !important;
          }

          .cv-page {
            margin: 0 !important;
            box-shadow: none !important;
            page-break-after: always;
            break-after: page;
          }

          .cv-page:last-child {
            page-break-after: auto;
            break-after: auto;
          }

          .editable:hover,
          .editable:focus {
            background: transparent !important;
          }

          .print-hidden {
            display: none !important;
          }

          .photo-overlay {
            display: none !important;
          }
        }

      `}</style>

      {/* =========================================================
          FLOATING PRINT BUTTON
      ========================================================= */}
      <button
        onClick={printCV}
        className="print-hidden fixed right-7 top-7 z-50 bg-black text-white px-6 py-3 rounded-lg text-xs font-bold tracking-widest uppercase shadow-xl hover:bg-gray-800 transition"
      >
        Save / Print PDF
      </button>

      {/* =========================================================
          CV WRAPPER
      ========================================================= */}
      <main className="cv-wrapper">

        {/* =======================================================
            PAGE 1
        ======================================================= */}
        <section className="cv-page">

          {/* HEADER */}
          <header className="header">

            <div className="identity">

              <h1 className="name">
                <Editable>MUBARIK OSMAN ABDI</Editable>
              </h1>

              <div className="professional-title">
                <Editable>
                  SOFTWARE ENGINEERING | DIGITAL OPERATIONS | PROJECT MANAGEMENT
                </Editable>
              </div>

              <div className="contact-grid">

                <div className="contact-item">
                  <span className="contact-icon">L</span>
                  <Editable>Hargeisa, Somaliland</Editable>
                </div>

                <div className="contact-item">
                  <span className="contact-icon">P</span>
                  <Editable>+252 63 3227084</Editable>
                </div>

                <div className="contact-item">
                  <span className="contact-icon">@</span>
                  <Editable>info@mubarikosman.com</Editable>
                </div>

                <div className="contact-item">
                  <span className="contact-icon">W</span>
                  <Editable>mubarikosman.com</Editable>
                </div>

                <div className="contact-item">
                  <span className="contact-icon">in</span>
                  <Editable>
                    linkedin.com/in/mubarik-osman-abdi
                  </Editable>
                </div>

              </div>

            </div>

            {/* PHOTO */}
            <div
              className="photo-container"
              onClick={() => fileInputRef.current?.click()}
              title="Click to upload professional photo"
            >

              {imageSrc ? (
                <img src={imageSrc} alt="Professional profile" />
              ) : (
                <div className="photo-placeholder">
                  Professional
                  <br />
                  Photo
                </div>
              )}

              <div className="photo-overlay">
                Upload Photo
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />

            </div>

          </header>


          {/* PROFESSIONAL PROFILE */}
          <section className="section">

            <SectionTitle number="01">
              Professional Profile
            </SectionTitle>

            <p className="profile">
              <Editable>
                Results-oriented Software Engineering and Digital Operations
                Professional with over three years of experience delivering
                technology-driven projects, managing digital operations,
                analyzing organizational workflows, and implementing practical
                systems for institutions and businesses. Experienced in project
                management, systems analysis, digital transformation, workflow
                automation, data and reporting, and cross-functional
                coordination. Proven ability to translate organizational
                requirements into reliable digital solutions while coordinating
                technical teams, stakeholders, resources, and project
                deliverables. Experienced in developing and supporting systems
                across healthcare, government communications, national media,
                financial services, and education. Combines a strong technical
                foundation in software engineering with practical experience in
                operations, administration, project coordination, and
                institutional technology.
              </Editable>
            </p>

          </section>


          {/* TWO COLUMN CONTENT */}
          <div className="grid-main">

            {/* ===================================================
                LEFT
            =================================================== */}
            <div className="left-column">

              {/* EXPERIENCE */}
              <section className="section">

                <SectionTitle number="02">
                  Professional Experience
                </SectionTitle>

                <Experience
                  title="Operations & Project Lead"
                  organization="Hiigsi Tech Agency"
                  period="2024 – 2026"
                  description="Coordinated technology projects and digital operations, translating institutional requirements into practical technology solutions and supporting planning, implementation, stakeholder communication, and delivery."
                  bullets={[
                    "Directed the development of a comprehensive Hargeisa Hospital Operations Management System supporting patient scheduling, emergency ambulance workflows, administrative processes, resource allocation, and staff coordination.",
                    "Managed deployment of the official Madaxtooyada JSL Presidency mobile application supporting public relations, official statements, and citizen communications.",
                    "Led technical modernization of SLNTV's digital infrastructure, supporting live television, radio, and national news distribution.",
                    "Directed development of the official online presence and communications portal for the Somaliland–Israel Embassy.",
                    "Analyzed financial workflows for the E-Sarif system and designed automated withdrawal processes to reduce manual administrative errors and improve operational controls.",
                    "Deployed ArdayCaawiye, a structured digital testing and curriculum platform supporting Form Four students, educational resources, assessments, and grading analytics.",
                  ]}
                />

                <Experience
                  title="IT Manager"
                  organization="Hubqaad"
                  period="Professional Experience"
                  description="Managed organizational technology requirements and supported IT operations, systems, technical infrastructure, and digital workflows."
                  bullets={[
                    "Managed day-to-day IT operations and technology-related requirements.",
                    "Supported organizational systems, technical infrastructure, troubleshooting, and digital workflows.",
                    "Assisted staff with technical issues and technology adoption.",
                    "Contributed to operational efficiency through technology solutions and structured technical support.",
                  ]}
                />

              </section>

            </div>


            {/* ===================================================
                RIGHT SIDEBAR
            =================================================== */}
            <aside className="right-column">

              {/* CORE COMPETENCIES */}
              <div className="sidebar-box">

                <SectionTitle number="03">
                  Core Competencies
                </SectionTitle>

                <div className="skill-group">

                  <div className="skill-group-title">
                    Leadership & Operations
                  </div>

                  <div className="skill-list">
                    {[
                      "Project Management",
                      "Operations",
                      "Team Coordination",
                      "Process Improvement",
                      "Workflow Automation",
                    ].map((skill) => (
                      <span className="skill" key={skill}>
                        <Editable>{skill}</Editable>
                      </span>
                    ))}
                  </div>

                </div>

                <div className="skill-group">

                  <div className="skill-group-title">
                    Technology
                  </div>

                  <div className="skill-list">
                    {[
                      "Software Engineering",
                      "System Analysis",
                      "Database Management",
                      "Digital Platforms",
                      "IT Administration",
                      "Cybersecurity",
                    ].map((skill) => (
                      <span className="skill" key={skill}>
                        <Editable>{skill}</Editable>
                      </span>
                    ))}
                  </div>

                </div>

                <div className="skill-group">

                  <div className="skill-group-title">
                    Business & Reporting
                  </div>

                  <div className="skill-list">
                    {[
                      "Business Analysis",
                      "Data Reporting",
                      "Financial Systems",
                      "Technical Documentation",
                      "Stakeholder Management",
                    ].map((skill) => (
                      <span className="skill" key={skill}>
                        <Editable>{skill}</Editable>
                      </span>
                    ))}
                  </div>

                </div>

              </div>


              {/* EDUCATION */}
              <div className="sidebar-box">

                <SectionTitle number="04">
                  Education
                </SectionTitle>

                <div className="education-item">

                  <div className="education-degree">
                    <Editable>
                      Bachelor of Science in Software Engineering
                    </Editable>
                  </div>

                  <div className="education-school">
                    <Editable>
                      Golis University | 2023 – 2026
                    </Editable>
                  </div>

                  <div className="education-detail">
                    <Editable>
                      CGPA: 3.36 / 4.00
                    </Editable>
                  </div>

                </div>

                <div className="education-item">

                  <div className="education-degree">
                    <Editable>
                      Diploma in Information & Communication Technology
                    </Editable>
                  </div>

                  <div className="education-school">
                    <Editable>
                      Tisqaad Computer College | 2021 – 2022
                    </Editable>
                  </div>

                  <div className="education-detail">
                    <Editable>
                      Cumulative GPA: 3.4
                    </Editable>
                  </div>

                </div>

                <div className="education-item">

                  <div className="education-degree">
                    <Editable>
                      Somaliland Certificate of Secondary Education
                    </Editable>
                  </div>

                  <div className="education-school">
                    <Editable>
                      Hamdan Schools | 2018 – 2021
                    </Editable>
                  </div>

                  <div className="education-detail">
                    <Editable>
                      Overall Grade: C+
                    </Editable>
                  </div>

                </div>

              </div>


              {/* LANGUAGES */}
              <div className="sidebar-box">

                <SectionTitle number="05">
                  Languages
                </SectionTitle>

                <div className="language">
                  <span className="language-name">
                    <Editable>Somali</Editable>
                  </span>
                  <span className="language-level">
                    <Editable>Native</Editable>
                  </span>
                </div>

                <div className="language">
                  <span className="language-name">
                    <Editable>English</Editable>
                  </span>
                  <span className="language-level">
                    <Editable>Fluent</Editable>
                  </span>
                </div>

                <div className="language">
                  <span className="language-name">
                    <Editable>Arabic</Editable>
                  </span>
                  <span className="language-level">
                    <Editable>Professional</Editable>
                  </span>
                </div>

              </div>

            </aside>

          </div>


          {/* FOOTER */}
          <footer className="page-footer">
            <span>
              <Editable>MUBARIK OSMAN ABDI</Editable>
            </span>

            <span>
              <Editable>CURRICULUM VITAE</Editable>
            </span>

            <span>
              <Editable>01 / 03</Editable>
            </span>
          </footer>

        </section>


        {/* =======================================================
            PAGE 2
        ======================================================= */}
        <section className="cv-page">

          <div className="continuation-header">
            <div className="continuation-title">
              <Editable>Professional Experience & Qualifications</Editable>
            </div>

            <div className="continuation-subtitle">
              <Editable>Mubarik Osman Abdi</Editable>
            </div>
          </div>


          <div className="grid-main">

            {/* LEFT */}
            <div className="left-column">

              {/* EXPERIENCE CONTINUED */}
              <section className="section">

                <SectionTitle number="06">
                  Additional Professional Experience
                </SectionTitle>

                <Experience
                  title="Sales Manager"
                  organization="Waaheen Group"
                  period="February 2022 – June 2022"
                  description="Managed sales activities, customer relationships, business development, and commercial operations."
                  bullets={[
                    "Managed customer and business relationships while supporting commercial growth objectives.",
                    "Developed relationships with customers and business clients to identify needs and provide targeted solutions.",
                    "Managed customer communication and structured follow-up activities to maintain consistent engagement.",
                    "Supported sales growth through customer engagement, pipeline tracking, and business development activities.",
                    "Negotiated with customers while maintaining professional relationships and supporting successful deal closure.",
                    "Assisted leadership in achieving outlined sales objectives and revenue targets.",
                  ]}
                />

              </section>


              {/* SELECTED PROJECTS */}
              <section className="section">

                <SectionTitle number="07">
                  Selected Professional Projects
                </SectionTitle>

                <Project
                  name="Hantikaab — Business Management & POS Platform"
                  description="Multi-tenant business management and ERP platform supporting sales, inventory, purchasing, customers, suppliers, finance, debts, HR, reporting, and operational management. The platform has supported businesses in improving operational processes and digital management."
                />

                <Project
                  name="GuriUp — Real Estate & Tourism Platform"
                  description="Digital platform combining property listings, accommodation, tourism destinations, agencies, bookings, and related services, designed to connect users with property and tourism opportunities."
                />

                <Project
                  name="ArdayCaawiye — Digital Education Platform"
                  description="Educational platform supporting examinations, learning resources, quizzes, videos, digital assessments, and structured educational content for students."
                />

                <Project
                  name="BiyoHub — Community Water Intelligence System"
                  description="Technology solution addressing water scarcity and drought challenges through community intelligence, digital information, monitoring concepts, and early-action support."
                  achievement="2nd Place — Xalka Doon Hackathon."
                />

              </section>


              {/* KEY STRENGTHS */}
              <section className="section">

                <SectionTitle number="08">
                  Professional Strengths
                </SectionTitle>

                <div className="strengths">

                  {[
                    "Strong analytical and problem-solving ability",
                    "Technology-driven approach to organizational challenges",
                    "Effective project and stakeholder coordination",
                    "Strong written and verbal communication",
                    "Adaptability and continuous learning",
                    "Professional accountability",
                    "Attention to detail",
                    "Business and technical understanding",
                    "Ability to translate requirements into solutions",
                    "Commitment to operational improvement",
                  ].map((strength) => (
                    <div className="strength" key={strength}>
                      <span className="strength-dot"></span>

                      <Editable>{strength}</Editable>
                    </div>
                  ))}

                </div>

              </section>

            </div>


            {/* RIGHT */}
            <aside className="right-column">

              {/* CERTIFICATIONS */}
              <div className="sidebar-box">

                <SectionTitle number="09">
                  Professional Certifications
                </SectionTitle>

                <div className="certification">

                  <div className="certification-title">
                    <Editable>
                      Google Advanced Data Analytics
                    </Editable>
                  </div>

                  <div className="certification-meta">
                    <Editable>Google | 2025</Editable>
                  </div>

                  <div className="certification-description">
                    <Editable>
                      Data analysis, analytical techniques, forecasting,
                      business insights, and data-driven decision making.
                    </Editable>
                  </div>

                </div>


                <div className="certification">

                  <div className="certification-title">
                    <Editable>
                      Complete Commercial Banking Specialization
                    </Editable>
                  </div>

                  <div className="certification-meta">
                    <Editable>Coursera | 2026</Editable>
                  </div>

                  <div className="certification-description">
                    <Editable>
                      Banking operations, financial services, regulatory
                      considerations, and institutional risk management.
                    </Editable>
                  </div>

                </div>


                <div className="certification">

                  <div className="certification-title">
                    <Editable>
                      Microsoft IT Support Specialist
                    </Editable>
                  </div>

                  <div className="certification-meta">
                    <Editable>Microsoft | 2025</Editable>
                  </div>

                  <div className="certification-description">
                    <Editable>
                      IT support, troubleshooting, hardware and software
                      administration, and technical problem solving.
                    </Editable>
                  </div>

                </div>


                <div className="certification">

                  <div className="certification-title">
                    <Editable>
                      Google Cybersecurity Professional
                    </Editable>
                  </div>

                  <div className="certification-meta">
                    <Editable>Google | 2026</Editable>
                  </div>

                  <div className="certification-description">
                    <Editable>
                      Cybersecurity fundamentals, risk management, security
                      operations, threat identification, and mitigation.
                    </Editable>
                  </div>

                </div>

              </div>


              {/* TECHNICAL SKILLS */}
              <div className="sidebar-box">

                <SectionTitle number="10">
                  Technical Skills
                </SectionTitle>

                <div className="skill-group">

                  <div className="skill-group-title">
                    Programming
                  </div>

                  <div className="skill-list">

                    {[
                      "PHP",
                      "JavaScript",
                      "HTML5",
                      "CSS3",
                      "C#",
                      "C++",
                      "Dart",
                      "Flutter",
                    ].map((skill) => (
                      <span className="skill" key={skill}>
                        <Editable>{skill}</Editable>
                      </span>
                    ))}

                  </div>

                </div>


                <div className="skill-group">

                  <div className="skill-group-title">
                    Systems & Databases
                  </div>

                  <div className="skill-list">

                    {[
                      "Database Design",
                      "Database Management",
                      "API Integration",
                      "ERP Systems",
                      "POS Systems",
                      "Business Systems",
                      "System Design",
                    ].map((skill) => (
                      <span className="skill" key={skill}>
                        <Editable>{skill}</Editable>
                      </span>
                    ))}

                  </div>

                </div>


                <div className="skill-group">

                  <div className="skill-group-title">
                    Infrastructure
                  </div>

                  <div className="skill-list">

                    {[
                      "Cloud Systems",
                      "IT Support",
                      "System Administration",
                      "Cybersecurity",
                      "Digital Platforms",
                    ].map((skill) => (
                      <span className="skill" key={skill}>
                        <Editable>{skill}</Editable>
                      </span>
                    ))}

                  </div>

                </div>

              </div>


              {/* BUSINESS SKILLS */}
              <div className="sidebar-box">

                <SectionTitle number="11">
                  Business & Operations
                </SectionTitle>

                <div className="skill-list">

                  {[
                    "Project Coordination",
                    "Requirements Analysis",
                    "Business Analysis",
                    "Process Improvement",
                    "Workflow Automation",
                    "Stakeholder Management",
                    "Technical Documentation",
                    "Performance Reporting",
                    "Customer Relations",
                    "Business Development",
                  ].map((skill) => (
                    <span className="skill" key={skill}>
                      <Editable>{skill}</Editable>
                    </span>
                  ))}

                </div>

              </div>

            </aside>

          </div>


          <footer className="page-footer">
            <span>
              <Editable>MUBARIK OSMAN ABDI</Editable>
            </span>

            <span>
              <Editable>PROFESSIONAL EXPERIENCE & QUALIFICATIONS</Editable>
            </span>

            <span>
              <Editable>02 / 03</Editable>
            </span>
          </footer>

        </section>


        {/* =======================================================
            PAGE 3
        ======================================================= */}
        <section className="cv-page">

          <div className="continuation-header">
            <div className="continuation-title">
              <Editable>Education, Certifications & References</Editable>
            </div>

            <div className="continuation-subtitle">
              <Editable>Mubarik Osman Abdi</Editable>
            </div>
          </div>


          <div className="grid-main">

            {/* LEFT COLUMN */}
            <div className="left-column">

              {/* EDUCATION */}
              <section className="section">

                <SectionTitle number="12">
                  Education
                </SectionTitle>

                <div className="education-item">

                  <div className="education-degree">
                    <Editable>
                      Bachelor of Science in Software Engineering
                    </Editable>
                  </div>

                  <div className="education-school">
                    <Editable>
                      Golis University | 2023 – 2026
                    </Editable>
                  </div>

                  <div className="education-detail">
                    <Editable>
                      CGPA: 3.36 / 4.00
                    </Editable>
                  </div>

                  <div className="education-detail">
                    <Editable>
                      Relevant areas: Software Engineering, System Analysis &
                      Design, IT Project Management, Financial Accounting,
                      Principles of Management, Research Methodology, and
                      Report Writing.
                    </Editable>
                  </div>

                </div>


                <div className="education-item">

                  <div className="education-degree">
                    <Editable>
                      Diploma in Information & Communication Technology
                    </Editable>
                  </div>

                  <div className="education-school">
                    <Editable>
                      Tisqaad Computer College | 2021 – 2022
                    </Editable>
                  </div>

                  <div className="education-detail">
                    <Editable>
                      Cumulative GPA: 3.4
                    </Editable>
                  </div>

                </div>


                <div className="education-item">

                  <div className="education-degree">
                    <Editable>
                      Somaliland Certificate of Secondary Education
                    </Editable>
                  </div>

                  <div className="education-school">
                    <Editable>
                      Hamdan Schools | 2018 – 2021
                    </Editable>
                  </div>

                  <div className="education-detail">
                    <Editable>
                      Overall Grade: C+
                    </Editable>
                  </div>

                </div>

              </section>


              {/* CERTIFICATIONS FULL */}
              <section className="section">

                <SectionTitle number="13">
                  Professional Certifications
                </SectionTitle>

                <Experience
                  title="Google Advanced Data Analytics"
                  organization="Google | 2025"
                  period="Completed"
                  bullets={[
                    "Business trend analysis, analytical techniques, forecasting, and data-driven decision making.",
                  ]}
                />

                <Experience
                  title="Complete Commercial Banking Specialization"
                  organization="Coursera | 2026"
                  period="Completed"
                  bullets={[
                    "Banking operations, financial services, regulatory considerations, and institutional risk management.",
                  ]}
                />

                <Experience
                  title="Microsoft IT Support Specialist"
                  organization="Microsoft | 2025"
                  period="Completed"
                  bullets={[
                    "IT support, troubleshooting, hardware and software administration, and technical problem solving.",
                  ]}
                />

                <Experience
                  title="Google Cybersecurity Professional"
                  organization="Google | 2026"
                  period="Completed"
                  bullets={[
                    "Cybersecurity fundamentals, risk management, security operations, threat identification, and mitigation.",
                  ]}
                />

              </section>


              {/* ADDITIONAL PROJECT MANAGEMENT */}
              <section className="section">

                <SectionTitle number="14">
                  Project & Operational Capability
                </SectionTitle>

                <p className="profile">
                  <Editable>
                    Experienced in taking organizational requirements from
                    initial analysis through planning, system development,
                    implementation, testing, deployment, user support, and
                    operational improvement. Comfortable working with
                    technical teams, organizational leadership, clients,
                    business users, and institutional stakeholders to deliver
                    practical and sustainable digital solutions.
                  </Editable>
                </p>

              </section>

            </div>


            {/* RIGHT COLUMN */}
            <aside className="right-column">

              {/* CAREER FOCUS */}
              <div className="sidebar-box">

                <SectionTitle number="15">
                  Professional Focus
                </SectionTitle>

                <div className="skill-list">

                  {[
                    "Information Technology",
                    "Software Engineering",
                    "Digital Transformation",
                    "Systems Analysis",
                    "Project Management",
                    "Digital Operations",
                    "IT Administration",
                    "Business Systems",
                    "E-Government",
                    "Data & Reporting",
                    "Process Improvement",
                    "Technology Operations",
                  ].map((item) => (
                    <span className="skill" key={item}>
                      <Editable>{item}</Editable>
                    </span>
                  ))}

                </div>

              </div>


              {/* LANGUAGES */}
              <div className="sidebar-box">

                <SectionTitle number="16">
                  Languages
                </SectionTitle>

                <div className="language">
                  <span className="language-name">
                    <Editable>Somali</Editable>
                  </span>
                  <span className="language-level">
                    <Editable>Native</Editable>
                  </span>
                </div>

                <div className="language">
                  <span className="language-name">
                    <Editable>English</Editable>
                  </span>
                  <span className="language-level">
                    <Editable>Fluent</Editable>
                  </span>
                </div>

                <div className="language">
                  <span className="language-name">
                    <Editable>Arabic</Editable>
                  </span>
                  <span className="language-level">
                    <Editable>Professional</Editable>
                  </span>
                </div>

              </div>


              {/* REFERENCES */}
              <div className="sidebar-box">

                <SectionTitle number="17">
                  Professional References
                </SectionTitle>

                <div className="reference">

                  <div className="reference-name">
                    <Editable>[REFERENCE 1 FULL NAME]</Editable>
                  </div>

                  <div className="reference-position">
                    <Editable>
                      [Job Title] — [Organization / Institution]
                    </Editable>
                  </div>

                  <div className="reference-contact">
                    <Editable>
                      Phone: [Phone Number]
                      <br />
                      Email: [Email Address]
                    </Editable>
                  </div>

                </div>


                <div className="reference">

                  <div className="reference-name">
                    <Editable>[REFERENCE 2 FULL NAME]</Editable>
                  </div>

                  <div className="reference-position">
                    <Editable>
                      [Job Title] — [Organization / Institution]
                    </Editable>
                  </div>

                  <div className="reference-contact">
                    <Editable>
                      Phone: [Phone Number]
                      <br />
                      Email: [Email Address]
                    </Editable>
                  </div>

                </div>


                <div className="reference">

                  <div className="reference-name">
                    <Editable>[REFERENCE 3 FULL NAME]</Editable>
                  </div>

                  <div className="reference-position">
                    <Editable>
                      [Job Title] — [Organization / Institution]
                    </Editable>
                  </div>

                  <div className="reference-contact">
                    <Editable>
                      Phone: [Phone Number]
                      <br />
                      Email: [Email Address]
                    </Editable>
                  </div>

                </div>

              </div>


              {/* DECLARATION */}
              <div className="sidebar-box">

                <SectionTitle number="18">
                  Professional Statement
                </SectionTitle>

                <p
                  style={{
                    fontSize: "8.5px",
                    lineHeight: 1.6,
                    color: "#444",
                    margin: 0,
                  }}
                >
                  <Editable>
                    I am committed to applying my technical knowledge,
                    professional experience, problem-solving ability, and
                    organizational skills to contribute effectively to the
                    institution in which I serve. I value integrity,
                    accountability, professionalism, teamwork, and continuous
                    improvement.
                  </Editable>
                </p>

              </div>

            </aside>

          </div>


          {/* FINAL FOOTER */}
          <footer className="page-footer">
            <span>
              <Editable>MUBARIK OSMAN ABDI</Editable>
            </span>

            <span>
              <Editable>PROFESSIONAL REFERENCES AVAILABLE ABOVE</Editable>
            </span>

            <span>
              <Editable>03 / 03</Editable>
            </span>
          </footer>

        </section>

      </main>
    </>
  );
}
