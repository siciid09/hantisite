"use client";

import React, { useRef, useState } from "react";
  
const EditableText = ({
  children,
  as: Tag = "span",
  className = "",
  style,
}: {
  children: React.ReactNode;
  as?: React.ElementType;
  className?: string;
  style?: React.CSSProperties;
}) => (
  <Tag
    contentEditable
    suppressContentEditableWarning
    className={`editable-field ${className}`}
    style={style}
  >
    {children}
  </Tag>
);

const SectionTitle = ({
  children,
}: {
  children: React.ReactNode;
}) => (
  <div className="section-heading">
    <span className="section-dot" />
    <EditableText>{children}</EditableText>
  </div>
);

const SideTitle = ({
  children,
}: {
  children: React.ReactNode;
}) => (
  <h3 className="side-title">
    <EditableText>{children}</EditableText>
  </h3>
);

const BulletList = ({
  items,
}: {
  items: string[];
}) => (
  <ul className="bullet-list">
    {items.map((item, index) => (
      <li key={index}>
        <span className="bullet">+</span>
        <EditableText>{item}</EditableText>
      </li>
    ))}
  </ul>
);

const SkillGrid = ({
  items,
}: {
  items: string[];
}) => (
  <div className="skill-grid">
    {items.map((item) => (
      <div className="skill-item" key={item}>
        <span className="check">✓</span>
        <EditableText>{item}</EditableText>
      </div>
    ))}
  </div>
);

export default function CVTemplate() {
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];

    if (file) {
      setImageSrc(URL.createObjectURL(file));
    }
  };

  return (
    <div className="cv-screen">

      {/* =====================================================
          FLOATING PDF BUTTON
      ===================================================== */}

      <button
        className="pdf-button"
        onClick={() => window.print()}
      >
        <span>↓</span>
        SAVE AS PDF
      </button>


      {/* =====================================================
          PAGE 1
      ===================================================== */}

      <div className="page-frame">
        <div className="cv-page">

          <div className="accent-bar">
            <span />
            <span />
            <span />
          </div>


          {/* HEADER */}

          <header className="header">

            <div className="header-content">

              <div className="eyebrow">
                <EditableText>
                  SOFTWARE ENGINEERING • DIGITAL TECHNOLOGY • INNOVATION
                </EditableText>
              </div>

              <EditableText
                as="h1"
                className="name-light"
              >
                MUBARIK
              </EditableText>

              <EditableText
                as="h1"
                className="name-bold"
              >
                OSMAN ABDIRAHMAN
              </EditableText>

              <div className="headline">
                <EditableText>
                  SOFTWARE ENGINEER
                </EditableText>

                <span>•</span>

                <EditableText>
                  DIGITAL TECHNOLOGY
                </EditableText>

                <span>•</span>

                <EditableText>
                  CYBERSECURITY
                </EditableText>

                <span>•</span>

                <EditableText>
                  DIGITAL PRODUCTS
                </EditableText>
              </div>

            </div>


            {/* PHOTO */}

            <div
              className="photo"
              onClick={() =>
                fileInputRef.current?.click()
              }
            >

              {imageSrc ? (
                <img
                  src={imageSrc}
                  alt="Mubarik Osman Abdirahman"
                />
              ) : (
                <div className="photo-empty">

                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.4"
                  >
                    <circle
                      cx="12"
                      cy="8"
                      r="3.5"
                    />

                    <path
                      d="M5 21c.8-4 3.1-6 7-6s6.2 2 7 6"
                    />
                  </svg>

                  <small>
                    UPLOAD PHOTO
                  </small>

                </div>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageChange}
              />

            </div>

          </header>


          {/* CONTACT */}

          <div className="contact-bar">

            <div className="contact">
              <small>LOCATION</small>
              <EditableText>
                Hargeisa, Somaliland
              </EditableText>
            </div>

            <div className="contact">
              <small>PHONE</small>
              <EditableText>
                +252 63 322 7084
              </EditableText>
            </div>

            <div className="contact">
              <small>EMAIL</small>
              <EditableText>
                mier372@gmail.com
              </EditableText>
            </div>

            <div className="contact">
              <small>PORTFOLIO</small>
              <EditableText>
                mubarikosman.com
              </EditableText>
            </div>

          </div>


          {/* BODY */}

          <div className="body">


            {/* =================================================
                MAIN
            ================================================= */}

            <main className="main">

              {/* PROFILE */}

              <section className="section">

                <SectionTitle>
                  PROFESSIONAL PROFILE
                </SectionTitle>

                <p className="profile">

                  <EditableText>
                    Software Engineering graduate and multidisciplinary technology professional with experience across software development, digital platforms, IT, cybersecurity, digital marketing, business systems, and customer-facing technology work. Experienced in modern web and mobile applications, databases, cloud platforms, APIs, business-management systems, and digital services.
                  </EditableText>

                </p>

                <p className="profile">

                  <EditableText>
                    Combines technical problem-solving with business and communication experience, with a strong interest in digital transformation, innovation, technology-enabled public services, data, cybersecurity, and digital products that solve practical problems.
                  </EditableText>

                </p>

                <p className="profile">

                  <EditableText>
                    Particularly interested in contributing to development-focused technology initiatives through software engineering, digital product development, research, data-informed problem solving, strategic communication, and continuous learning.
                  </EditableText>

                </p>

              </section>


              {/* EXPERIENCE */}

              <section className="section">

                <SectionTitle>
                  PROFESSIONAL EXPERIENCE
                </SectionTitle>


                <div className="experience">

                  <div className="experience-head">

                    <div>

                      <EditableText
                        as="h3"
                        className="job"
                      >
                        MARKETING & SALES OFFICER
                      </EditableText>

                      <EditableText className="company">
                        HIIGSI TECH
                      </EditableText>

                    </div>

                    <EditableText className="date">
                      2022 — 2024
                    </EditableText>

                  </div>

                  <BulletList
                    items={[
                      "Supported marketing, sales, customer engagement, and business-development activities within a technology-focused environment.",
                      "Communicated digital and technology-related services to customers and prospective clients.",
                      "Supported digital marketing, social media communication, promotional activities, and content creation.",
                      "Maintained professional relationships with customers and followed up on business opportunities.",
                      "Prepared customer-facing communication and supported commercial and marketing activities.",
                      "Worked across business and technology contexts, translating customer needs into clear communication and practical follow-up.",
                    ]}
                  />

                </div>


                <div className="experience">

                  <div className="experience-head">

                    <div>

                      <EditableText
                        as="h3"
                        className="job"
                      >
                        OFFICE RECEPTION • CUSTOMER SERVICE • SALES
                      </EditableText>

                      <EditableText className="company">
                        GARGAAR MULTI SERVICE
                      </EditableText>

                    </div>

                    <EditableText className="date">
                      2024 — 2025
                    </EditableText>

                  </div>

                  <BulletList
                    items={[
                      "Welcomed customers and visitors and provided professional front-office support.",
                      "Handled customer inquiries and communicated service information clearly and professionally.",
                      "Supported sales activities, customer follow-up, and day-to-day business communication.",
                      "Assisted with documentation, office records, correspondence, and administrative activities.",
                      "Worked across multiple responsibilities while maintaining customer service and professional standards.",
                      "Collaborated with colleagues to resolve customer needs and support operational activities.",
                    ]}
                  />

                </div>

              </section>


              {/* PROJECTS */}

              <section className="section">

                <SectionTitle>
                  SELECTED DIGITAL PRODUCTS
                </SectionTitle>


                <div className="project">

                  <div className="project-no">
                    01
                  </div>

                  <div>

                    <EditableText
                      as="h3"
                      className="project-title"
                    >
                      HARGEISA GROUP HOSPITAL MANAGEMENT SYSTEM
                    </EditableText>

                    <p className="project-text">

                      <EditableText>
                        Hospital-management platform involving authentication, organizations, users, roles and permissions, patients, staff, appointments, departments, facilities, dashboards, database workflows, inventory and requisition concepts, and audit/activity tracking.
                      </EditableText>

                    </p>

                  </div>

                </div>


                <div className="project">

                  <div className="project-no">
                    02
                  </div>

                  <div>

                    <EditableText
                      as="h3"
                      className="project-title"
                    >
                      HOSPITAL APPOINTMENT APPLICATION
                    </EditableText>

                    <p className="project-text">

                      <EditableText>
                        Digital appointment platform supporting patient-facing scheduling, provider information, authentication, database integration, and digital service delivery.
                      </EditableText>

                    </p>

                  </div>

                </div>


                <div className="project">

                  <div className="project-no">
                    03
                  </div>

                  <div>

                    <EditableText
                      as="h3"
                      className="project-title"
                    >
                      HANTIKAAB — POS & BUSINESS PLATFORM
                    </EditableText>

                    <p className="project-text">

                      <EditableText>
                        Multi-tenant business platform concept covering sales, inventory, purchases, CRM, accounting, expenses, reporting, customers, suppliers, payments, currencies, analytics, and business operations.
                      </EditableText>

                    </p>

                  </div>

                </div>

              </section>

            </main>


            {/* =================================================
                SIDEBAR
            ================================================= */}

            <aside className="sidebar">

              <section className="side-section">

                <SideTitle>
                  DEVELOPMENT TECHNOLOGY
                </SideTitle>


                <div className="focus-card">

                  <strong>
                    <EditableText>
                      DIGITAL PRODUCTS
                    </EditableText>
                  </strong>

                  <p>
                    <EditableText>
                      Web applications, mobile applications, digital platforms, user-focused technology solutions and business systems.
                    </EditableText>
                  </p>

                </div>


                <div className="focus-card">

                  <strong>
                    <EditableText>
                      DATA & SYSTEMS
                    </EditableText>
                  </strong>

                  <p>
                    <EditableText>
                      Databases, information systems, dashboards, structured data, operational systems and digital records.
                    </EditableText>
                  </p>

                </div>


                <div className="focus-card">

                  <strong>
                    <EditableText>
                      DIGITAL TRANSFORMATION
                    </EditableText>
                  </strong>

                  <p>
                    <EditableText>
                      Applying technology to improve processes, services, communication and organizational workflows.
                    </EditableText>
                  </p>

                </div>

              </section>


              <section className="side-section">

                <SideTitle>
                  TOOLS & TECHNOLOGIES
                </SideTitle>

                <div className="tool-cloud">

                  {[
                    "Next.js",
                    "React",
                    "Flutter",
                    "PHP",
                    "JavaScript",
                    "C#",
                    "C++",
                    "Dart",
                    "HTML",
                    "CSS",
                    "MySQL",
                    "PostgreSQL",
                    "MongoDB",
                    "Firebase",
                    "Supabase",
                    "Google Cloud",
                    "Vercel",
                    "GitHub",
                    "Node.js",
                    "Tailwind",
                  ].map((tool) => (
                    <span key={tool}>
                      <EditableText>
                        {tool}
                      </EditableText>
                    </span>
                  ))}

                </div>

              </section>


              <section className="side-section">

                <SideTitle>
                  CYBERSECURITY
                </SideTitle>

                <SkillGrid
                  items={[
                    "Cybersecurity Fundamentals",
                    "Information Security",
                    "Authentication",
                    "Access Control",
                    "Application Security",
                    "Digital-System Risks",
                    "Data Protection",
                    "Security Awareness",
                  ]}
                />

              </section>


              <section className="side-section">

                <SideTitle>
                  PROFESSIONAL STRENGTHS
                </SideTitle>

                <SkillGrid
                  items={[
                    "Analytical Thinking",
                    "Problem Solving",
                    "Continuous Learning",
                    "Communication",
                    "Collaboration",
                    "Adaptability",
                    "Creative Thinking",
                    "Customer Focus",
                    "Attention to Detail",
                    "Professional Writing",
                    "Multitasking",
                  ]}
                />

              </section>


              <section className="side-section">

                <SideTitle>
                  LANGUAGES
                </SideTitle>

                <div className="language">
                  <EditableText>
                    SOMALI
                  </EditableText>

                  <span>NATIVE</span>
                </div>

                <div className="language">
                  <EditableText>
                    ENGLISH
                  </EditableText>

                  <span>PROFESSIONAL</span>
                </div>

                <div className="language">
                  <EditableText>
                    ARABIC
                  </EditableText>

                  <span>PROFESSIONAL</span>
                </div>

              </section>

            </aside>

          </div>


          <footer className="footer">

            <EditableText>
              MUBARIK OSMAN ABDIRAHMAN
            </EditableText>

            <EditableText>
              DIGITAL TECHNOLOGY • INNOVATION • DEVELOPMENT
            </EditableText>

            <span>
              01 / 02
            </span>

          </footer>

        </div>
      </div>


      {/* =====================================================
          PAGE 2
      ===================================================== */}

      <div className="page-frame">
        <div className="cv-page">

          <div className="page-header">

            <div>

              <span className="page-eyebrow">
                PROFESSIONAL PORTFOLIO
              </span>

              <EditableText
                as="h2"
                className="page-heading"
              >
                TECHNOLOGY • INNOVATION • DIGITAL DEVELOPMENT
              </EditableText>

            </div>

            <strong className="page-number">
              02
            </strong>

          </div>


          <div className="body">

            <main className="main">

              {/* MORE PROJECTS */}

              <section className="section">

                <SectionTitle>
                  DIGITAL PRODUCTS & INNOVATION
                </SectionTitle>


                <div className="project">

                  <div className="project-no">
                    04
                  </div>

                  <div>

                    <EditableText
                      as="h3"
                      className="project-title"
                    >
                      GURIUP — DIGITAL PROPERTY PLATFORM
                    </EditableText>

                    <p className="project-text">

                      <EditableText>
                        Real-estate digital platform supporting property discovery, listings, search and filtering, agent profiles, user accounts, digital forms, database integration, cloud storage, and customer-facing digital services.
                      </EditableText>

                    </p>

                  </div>

                </div>


                <div className="project">

                  <div className="project-no">
                    05
                  </div>

                  <div>

                    <EditableText
                      as="h3"
                      className="project-title"
                    >
                      ARDAYCAAWIYE — EDUCATION TECHNOLOGY
                    </EditableText>

                    <p className="project-text">

                      <EditableText>
                        Education technology platform for Somaliland Form Four students featuring examination resources, quizzes, educational videos, tutorials, courses, digital content and offline-learning concepts.
                      </EditableText>

                    </p>

                  </div>

                </div>


                <div className="project">

                  <div className="project-no">
                    06
                  </div>

                  <div>

                    <EditableText
                      as="h3"
                      className="project-title"
                    >
                      SLNTV — DIGITAL MEDIA PLATFORM
                    </EditableText>

                    <p className="project-text">

                      <EditableText>
                        Digital media application concept bringing together news, television, radio, digital content and mobile user experiences.
                      </EditableText>

                    </p>

                  </div>

                </div>


                <div className="project">

                  <div className="project-no">
                    07
                  </div>

                  <div>

                    <EditableText
                      as="h3"
                      className="project-title"
                    >
                      HIIGSI TECH — DIGITAL BUSINESS
                    </EditableText>

                    <p className="project-text">

                      <EditableText>
                        Technology-focused professional environment combining digital services, marketing, sales, customer engagement and business communication.
                      </EditableText>

                    </p>

                  </div>

                </div>

              </section>


              {/* EDUCATION */}

              <section className="section">

                <SectionTitle>
                  EDUCATION
                </SectionTitle>


                <div className="education">

                  <strong>
                    2026
                  </strong>

                  <div>

                    <EditableText
                      as="h3"
                      className="education-title"
                    >
                      GOLLIS UNIVERSITY
                    </EditableText>

                    <EditableText className="education-degree">
                      Bachelor Degree — Software Engineering
                    </EditableText>

                    <p>
                      <EditableText>
                        Academic foundation in software engineering, programming, information systems, databases, digital technologies, application development and technology-based problem solving.
                      </EditableText>
                    </p>

                  </div>

                </div>


                <div className="education">

                  <strong>
                    2022
                  </strong>

                  <div>

                    <EditableText
                      as="h3"
                      className="education-title"
                    >
                      TISQAAD COLLEGE
                    </EditableText>

                    <EditableText className="education-degree">
                      Information Technology Training
                    </EditableText>

                    <p>
                      <EditableText>
                        Training covering multimedia, web design, computer support, networking, databases and programming.
                      </EditableText>
                    </p>

                  </div>

                </div>

              </section>


              {/* CERTIFICATES */}

              <section className="section">

                <SectionTitle>
                  PROFESSIONAL CERTIFICATIONS
                </SectionTitle>

                <div className="certificates">

                  <div className="certificate">
                    <b>G</b>
                    <div>
                      <EditableText>
                        Google Cybersecurity Professional Certificate
                      </EditableText>
                      <small>
                        Google • July 2026
                      </small>
                    </div>
                  </div>


                  <div className="certificate">
                    <b>M</b>
                    <div>
                      <EditableText>
                        Microsoft IT Support Specialist
                      </EditableText>
                      <small>
                        Microsoft • December 2025
                      </small>
                    </div>
                  </div>


                  <div className="certificate">
                    <b>G</b>
                    <div>
                      <EditableText>
                        Google Digital Marketing & E-commerce
                      </EditableText>
                      <small>
                        Google • November 2025
                      </small>
                    </div>
                  </div>


                  <div className="certificate">
                    <b>I</b>
                    <div>
                      <EditableText>
                        IBM Full Stack Software Developer
                      </EditableText>
                      <small>
                        IBM
                      </small>
                    </div>
                  </div>


                  <div className="certificate">
                    <b>M</b>
                    <div>
                      <EditableText>
                        Meta Social Media Marketing
                      </EditableText>
                      <small>
                        Meta
                      </small>
                    </div>
                  </div>


                  <div className="certificate">
                    <b>A</b>
                    <div>
                      <EditableText>
                        Adobe Design Fundamentals
                      </EditableText>
                      <small>
                        Adobe
                      </small>
                    </div>
                  </div>

                </div>

              </section>


              {/* PROFESSIONAL DIRECTION */}

              <section className="section">

                <SectionTitle>
                  PROFESSIONAL DIRECTION
                </SectionTitle>

                <div className="direction">

                  <EditableText>
                    Interested in technology-driven development and digital transformation, with particular focus on digital products, software development, cybersecurity, data and information systems, digital communications, innovation, and technology-enabled public services.
                  </EditableText>

                </div>

              </section>

            </main>


            {/* SIDEBAR */}

            <aside className="sidebar">

              <section className="side-section">

                <SideTitle>
                  DEVELOPMENT TECHNOLOGY
                </SideTitle>

                <div className="focus-card">
                  <strong>
                    <EditableText>
                      DIGITAL PRODUCTS
                    </EditableText>
                  </strong>

                  <p>
                    <EditableText>
                      Web applications, mobile applications, digital platforms, user-focused solutions and business systems.
                    </EditableText>
                  </p>
                </div>


                <div className="focus-card">
                  <strong>
                    <EditableText>
                      DATA & SYSTEMS
                    </EditableText>
                  </strong>

                  <p>
                    <EditableText>
                      Databases, information systems, dashboards, structured data, operational systems and digital records.
                    </EditableText>
                  </p>
                </div>


                <div className="focus-card">
                  <strong>
                    <EditableText>
                      DIGITAL TRANSFORMATION
                    </EditableText>
                  </strong>

                  <p>
                    <EditableText>
                      Applying technology to improve processes, services, communication and organizational workflows.
                    </EditableText>
                  </p>
                </div>

              </section>


              <section className="side-section">

                <SideTitle>
                  TECHNOLOGY STACK
                </SideTitle>

                <div className="tool-cloud">

                  {[
                    "Next.js",
                    "React",
                    "Flutter",
                    "PHP",
                    "JavaScript",
                    "C#",
                    "C++",
                    "Dart",
                    "HTML",
                    "CSS",
                    "MySQL",
                    "PostgreSQL",
                    "MongoDB",
                    "Firebase",
                    "Supabase",
                    "Google Cloud",
                    "Vercel",
                    "GitHub",
                    "Node.js",
                    "Tailwind",
                  ].map((tool) => (
                    <span key={tool}>
                      <EditableText>
                        {tool}
                      </EditableText>
                    </span>
                  ))}

                </div>

              </section>


              <section className="side-section">

                <SideTitle>
                  AREAS OF INTEREST
                </SideTitle>

                <SkillGrid
                  items={[
                    "Digital Transformation",
                    "Artificial Intelligence",
                    "Data & Analytics",
                    "Digital Government",
                    "Cybersecurity",
                    "Digital Innovation",
                    "Technology Consulting",
                    "IT Project Management",
                  ]}
                />

              </section>


              <section className="side-section">

                <SideTitle>
                  PROFESSIONAL STRENGTHS
                </SideTitle>

                <SkillGrid
                  items={[
                    "Analytical Thinking",
                    "Problem Solving",
                    "Continuous Learning",
                    "Communication",
                    "Collaboration",
                    "Adaptability",
                    "Creative Thinking",
                    "Attention to Detail",
                    "Professional Writing",
                    "Technology Awareness",
                  ]}
                />

              </section>


              <section className="side-section reference">

                <SideTitle>
                  REFERENCES
                </SideTitle>

                <p>
                  <EditableText>
                    Professional references available upon request.
                  </EditableText>
                </p>

              </section>

            </aside>

          </div>


          <footer className="footer">

            <EditableText>
              MUBARIK OSMAN ABDIRAHMAN
            </EditableText>

            <EditableText>
              SOFTWARE ENGINEER • DIGITAL TECHNOLOGY • INNOVATION
            </EditableText>

            <span>
              02 / 02
            </span>

          </footer>

        </div>
      </div>


      {/* =====================================================
          CSS
      ===================================================== */}

      <style jsx global>{`

        * {
          box-sizing: border-box;
        }

        html,
        body {
          margin: 0;
          padding: 0;
          background: #e5e7eb;
        }

        .cv-screen {
          --page-width: 210mm;
          --page-height: 297mm;

          min-height: 100vh;
          width: 100%;
          background:
            radial-gradient(
              circle at top,
              #f8fafc 0%,
              #e5e7eb 55%,
              #dbe1e8 100%
            );

          padding: 38px 24px 60px;

          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 38px;

          overflow-x: hidden;

          font-family:
            Inter,
            ui-sans-serif,
            system-ui,
            -apple-system,
            BlinkMacSystemFont,
            "Segoe UI",
            sans-serif;

          color: #0f172a;
        }


        /* =====================================================
           IMPORTANT UI FIX
           The page is scaled on screen but prints at true A4.
        ===================================================== */

        .page-frame {
          width: min(
            100%,
            210mm
          );

          aspect-ratio: 210 / 297;

          position: relative;

          display: flex;
          justify-content: center;

          flex-shrink: 0;
        }


        .cv-page {
          width: 210mm;
          height: 297mm;

          position: absolute;
          top: 0;
          left: 50%;

          transform:
            translateX(-50%)
            scale(
              min(
                1,
                calc(
                  (100vw - 48px) / 793.7px
                )
              )
            );

          transform-origin: top center;

          background: white;

          overflow: hidden;

          box-shadow:
            0 30px 80px rgba(15,23,42,.18),
            0 5px 20px rgba(15,23,42,.08);

          display: flex;
          flex-direction: column;

          border-radius: 2px;
        }


        /* =====================================================
           PDF BUTTON
        ===================================================== */

        .pdf-button {
          position: fixed;

          right: 24px;
          top: 24px;

          z-index: 1000;

          border: 0;

          background: #0f172a;
          color: white;

          padding: 13px 19px;

          border-radius: 12px;

          font-size: 9px;
          font-weight: 900;

          letter-spacing: .13em;

          cursor: pointer;

          box-shadow:
            0 15px 35px rgba(15,23,42,.25);

          transition:
            transform .2s ease,
            background .2s ease;
        }

        .pdf-button:hover {
          background: #2563eb;
          transform: translateY(-2px);
        }

        .pdf-button span {
          margin-right: 7px;
          color: #60a5fa;
        }


        /* =====================================================
           ACCENT
        ===================================================== */

        .accent-bar {
          height: 4px;
          width: 100%;
          display: flex;
          flex-shrink: 0;
        }

        .accent-bar span:nth-child(1) {
          width: 58%;
          background: #0f172a;
        }

        .accent-bar span:nth-child(2) {
          width: 27%;
          background: #2563eb;
        }

        .accent-bar span:nth-child(3) {
          width: 15%;
          background: #38bdf8;
        }


        /* =====================================================
           HEADER
        ===================================================== */

        .header {
          min-height: 127px;

          padding: 24px 34px 20px;

          display: flex;
          align-items: center;
          justify-content: space-between;

          background:
            linear-gradient(
              135deg,
              #ffffff,
              #f8fafc
            );

          flex-shrink: 0;
        }

        .header-content {
          min-width: 0;
          flex: 1;
        }

        .eyebrow {
          color: #2563eb;

          font-size: 6.5px;
          line-height: 1;

          letter-spacing: .2em;

          font-weight: 950;

          margin-bottom: 9px;

          white-space: nowrap;
        }

        .name-light {
          margin: 0;

          font-size: 37px;
          line-height: .82;

          font-weight: 300;

          letter-spacing: .11em;

          color: #0f172a !important;
          -webkit-text-fill-color: #0f172a !important;

          white-space: nowrap;
        }

        .name-bold {
          margin: 6px 0 0;

          font-size: 29px;
          line-height: 1;

          font-weight: 950;

          letter-spacing: .045em;

          color: #0f172a !important;
          -webkit-text-fill-color: #0f172a !important;

          white-space: nowrap;
        }

        .headline {
          margin-top: 12px;

          display: inline-flex;
          align-items: center;
          gap: 7px;

          background: #0f172a;

          color: white;

          padding: 7px 10px;

          font-size: 6.3px;
          font-weight: 900;

          letter-spacing: .09em;

          white-space: nowrap;
        }


        /* =====================================================
           PHOTO
        ===================================================== */

        .photo {
          width: 100px;
          height: 100px;

          flex-shrink: 0;

          margin-left: 25px;

          border-radius: 50%;

          background: #e2e8f0;

          border: 4px solid white;

          box-shadow:
            0 0 0 1px #cbd5e1,
            0 14px 30px rgba(15,23,42,.13);

          overflow: hidden;

          position: relative;

          cursor: pointer;
        }

        .photo img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .photo-empty {
          width: 100%;
          height: 100%;

          display: flex;
          align-items: center;
          justify-content: center;
          flex-direction: column;

          color: #94a3b8;
        }

        .photo-empty svg {
          width: 38px;
          height: 38px;
        }

        .photo-empty small {
          margin-top: 2px;

          font-size: 5.5px;

          font-weight: 900;

          letter-spacing: .12em;
        }

        .photo input {
          display: none;
        }


        /* =====================================================
           CONTACT
        ===================================================== */

        .contact-bar {
          min-height: 47px;

          background: #0f172a;

          color: white;

          padding: 9px 34px;

          display: grid;

          grid-template-columns:
            1fr
            1fr
            1.4fr
            1fr;

          flex-shrink: 0;
        }

        .contact {
          min-width: 0;

          padding: 0 13px;

          border-right:
            1px solid
            rgba(255,255,255,.12);

          display: flex;
          flex-direction: column;

          justify-content: center;

          gap: 3px;

          font-size: 7.2px;
        }

        .contact:first-child {
          padding-left: 0;
        }

        .contact:last-child {
          border: 0;
        }

        .contact small {
          color: #60a5fa;

          font-size: 5.2px;

          font-weight: 950;

          letter-spacing: .15em;
        }


        /* =====================================================
           BODY
        ===================================================== */

        .body {
          display: flex;

          flex: 1;

          min-height: 0;

          overflow: hidden;
        }

        .main {
          width: 65%;

          min-width: 0;

          border-right: 1px solid #e2e8f0;

          overflow: hidden;
        }

        .sidebar {
          width: 35%;

          min-width: 0;

          background: #f8fafc;

          overflow: hidden;
        }


        /* =====================================================
           SECTIONS
        ===================================================== */

        .section {
          padding: 15px 27px;

          border-bottom: 1px solid #e5e7eb;
        }

        .section-heading {
          display: flex;

          align-items: center;

          gap: 8px;

          margin-bottom: 10px;

          font-size: 8.7px;

          letter-spacing: .16em;

          font-weight: 950;

          color: #0f172a;
        }

        .section-dot {
          width: 7px;
          height: 7px;

          background: #2563eb;

          flex-shrink: 0;
        }

        .profile {
          margin: 0 0 6px;

          font-size: 8.15px;

          line-height: 1.48;

          color: #475569;

          text-align: justify;
        }


        /* =====================================================
           EXPERIENCE
        ===================================================== */

        .experience {
          margin-bottom: 13px;
        }

        .experience-head {
          display: flex;

          justify-content: space-between;

          align-items: flex-start;

          gap: 10px;
        }

        .job {
          margin: 0;

          font-size: 8.8px;

          line-height: 1.15;

          font-weight: 950;

          color: #0f172a;

          letter-spacing: .025em;
        }

        .company {
          display: block;

          margin-top: 3px;

          color: #2563eb;

          font-size: 7.2px;

          font-weight: 900;

          letter-spacing: .08em;
        }

        .date {
          flex-shrink: 0;

          background: #eff6ff;

          color: #1d4ed8;

          padding: 4px 7px;

          border-radius: 3px;

          font-size: 6.5px;

          font-weight: 950;

          white-space: nowrap;
        }

        .bullet-list {
          list-style: none;

          padding: 0;

          margin: 6px 0 0;
        }

        .bullet-list li {
          display: flex;

          align-items: flex-start;

          gap: 5px;

          color: #475569;

          font-size: 7.35px;

          line-height: 1.3;

          margin-bottom: 2.5px;
        }

        .bullet {
          color: #2563eb;

          font-weight: 950;

          flex-shrink: 0;
        }


        /* =====================================================
           PROJECTS
        ===================================================== */

        .project {
          display: flex;

          gap: 9px;

          margin-bottom: 9px;
        }

        .project-no {
          min-width: 19px;

          color: #2563eb;

          font-size: 8.5px;

          font-weight: 950;
        }

        .project-title {
          margin: 0;

          font-size: 8px;

          line-height: 1.2;

          font-weight: 950;

          letter-spacing: .025em;

          color: #0f172a;
        }

        .project-text {
          margin: 3px 0 0;

          color: #64748b;

          font-size: 7.1px;

          line-height: 1.35;
        }


        /* =====================================================
           SIDEBAR
        ===================================================== */

        .side-section {
          padding: 14px 17px;

          border-bottom: 1px solid #e2e8f0;
        }

        .side-title {
          margin: 0 0 9px;

          font-size: 7.4px;

          letter-spacing: .15em;

          font-weight: 950;

          color: #0f172a;
        }

        .focus-card {
          background: white;

          border-left: 2px solid #2563eb;

          padding: 7px 8px;

          margin-bottom: 6px;
        }

        .focus-card strong {
          display: block;

          color: #0f172a;

          font-size: 6.8px;

          letter-spacing: .08em;

          font-weight: 950;

          margin-bottom: 3px;
        }

        .focus-card p {
          margin: 0;

          color: #64748b;

          font-size: 6.6px;

          line-height: 1.35;
        }


        /* =====================================================
           SKILLS
        ===================================================== */

        .skill-grid {
          display: grid;

          grid-template-columns: 1fr;

          gap: 4px;
        }

        .skill-item {
          display: flex;

          align-items: flex-start;

          gap: 5px;

          font-size: 6.9px;

          line-height: 1.25;

          color: #475569;
        }

        .check {
          color: #2563eb;

          font-weight: 950;
        }


        /* =====================================================
           TOOLS
        ===================================================== */

        .tool-cloud {
          display: flex;

          flex-wrap: wrap;

          gap: 4px;
        }

        .tool-cloud span {
          padding: 4px 5px;

          background: white;

          border: 1px solid #dbe3ec;

          border-radius: 3px;

          color: #475569;

          font-size: 6px;

          font-weight: 850;
        }


        /* =====================================================
           LANGUAGE
        ===================================================== */

        .language {
          display: flex;

          align-items: center;

          justify-content: space-between;

          margin-bottom: 6px;

          font-size: 7.3px;

          font-weight: 850;
        }

        .language span {
          color: #2563eb;

          font-size: 5.5px;

          font-weight: 950;

          letter-spacing: .1em;
        }


        /* =====================================================
           PAGE 2
        ===================================================== */

        .page-header {
          min-height: 78px;

          padding: 20px 27px 16px;

          display: flex;

          align-items: flex-end;

          justify-content: space-between;

          border-bottom: 1px solid #e2e8f0;

          flex-shrink: 0;
        }

        .page-eyebrow {
          color: #2563eb;

          font-size: 6px;

          font-weight: 950;

          letter-spacing: .18em;
        }

        .page-heading {
          margin: 5px 0 0;

          font-size: 17px;

          line-height: 1;

          font-weight: 950;

          letter-spacing: .045em;

          color: #0f172a;
        }

        .page-number {
          font-size: 34px;

          line-height: .75;

          color: #e2e8f0;

          font-weight: 950;
        }


        /* =====================================================
           EDUCATION
        ===================================================== */

        .education {
          display: flex;

          gap: 10px;

          margin-bottom: 10px;
        }

        .education > strong {
          color: #2563eb;

          font-size: 9px;

          min-width: 31px;

          font-weight: 950;
        }

        .education-title {
          margin: 0;

          font-size: 8px;

          font-weight: 950;

          color: #0f172a;
        }

        .education-degree {
          display: block;

          color: #2563eb;

          font-size: 7px;

          font-weight: 850;

          margin-top: 2px;
        }

        .education p {
          margin: 3px 0 0;

          color: #64748b;

          font-size: 7px;

          line-height: 1.35;
        }


        /* =====================================================
           CERTIFICATES
        ===================================================== */

        .certificates {
          display: grid;

          grid-template-columns: 1fr 1fr;

          gap: 6px;
        }

        .certificate {
          display: flex;

          gap: 6px;

          padding: 6px;

          background: #f8fafc;

          border: 1px solid #e2e8f0;
        }

        .certificate > b {
          width: 19px;
          height: 19px;

          flex-shrink: 0;

          display: flex;

          align-items: center;

          justify-content: center;

          background: #0f172a;

          color: white;

          font-size: 7px;

          font-weight: 950;
        }

        .certificate > div {
          min-width: 0;
        }

        .certificate > div > span {
          display: block;

          font-size: 6.3px;

          line-height: 1.25;

          font-weight: 900;

          color: #0f172a;
        }

        .certificate small {
          display: block;

          margin-top: 2px;

          color: #2563eb;

          font-size: 5.5px;

          font-weight: 850;
        }


        /* =====================================================
           DIRECTION
        ===================================================== */

        .direction {
          padding: 11px 13px;

          background: #0f172a;

          border-left: 4px solid #2563eb;

          color: white;

          font-size: 7.4px;

          line-height: 1.5;
        }


        /* =====================================================
           FOOTER
        ===================================================== */

        .footer {
          height: 22px;

          padding: 0 27px;

          border-top: 1px solid #e2e8f0;

          display: flex;

          align-items: center;

          justify-content: space-between;

          color: #94a3b8;

          font-size: 5.2px;

          letter-spacing: .1em;

          font-weight: 900;

          flex-shrink: 0;
        }


        /* =====================================================
           EDITABLE
        ===================================================== */

        .editable-field {
          outline: none;

          cursor: text;
        }

        .editable-field:hover {
          background: #f1f5f9;
        }

        .editable-field:focus {
          background: #eff6ff;

          outline:
            1px solid
            #93c5fd;
        }


        /* =====================================================
           SMALL SCREEN
        ===================================================== */

        @media (max-width: 900px) {

          .cv-screen {
            padding-left: 10px;
            padding-right: 10px;
          }

          .pdf-button {
            right: 12px;
            top: 12px;

            padding: 10px 13px;

            font-size: 7px;
          }

        }


        /* =====================================================
           PRINT — TRUE A4
        ===================================================== */

        @media print {

          html,
          body {
            width: 210mm !important;

            margin: 0 !important;
            padding: 0 !important;

            background: white !important;
          }

          @page {
            size: A4 portrait;

            margin: 0;
          }

          .cv-screen {
            display: block !important;

            width: 210mm !important;

            min-height: 0 !important;

            padding: 0 !important;

            margin: 0 !important;

            background: white !important;
          }

          .pdf-button {
            display: none !important;
          }

          .page-frame {
            width: 210mm !important;
            height: 297mm !important;

            aspect-ratio: auto !important;

            display: block !important;

            position: relative !important;

            margin: 0 !important;

            padding: 0 !important;
          }

          .cv-page {
            width: 210mm !important;
            height: 297mm !important;

            min-height: 297mm !important;
            max-height: 297mm !important;

            position: relative !important;

            top: auto !important;
            left: auto !important;

            transform: none !important;

            margin: 0 !important;

            box-shadow: none !important;

            border-radius: 0 !important;

            overflow: hidden !important;

            break-after: page;
            page-break-after: always;
          }

          .page-frame:last-child .cv-page {
            break-after: auto;
            page-break-after: auto;
          }

          .editable-field {
            outline: none !important;

            background: transparent !important;
          }

        }

      `}</style>

    </div>
  );
}
