"use client";

import React, { useRef, useState } from "react";

export default function MubarikOsmanAbdiCV() {
  const [photo, setPhoto] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handlePhotoUpload = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const url = URL.createObjectURL(file);
    setPhoto(url);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <>
      <style jsx global>{`
        @import url("https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap");

        * {
          box-sizing: border-box;
        }

        html {
          background: #e9edf0;
        }

        body {
          margin: 0;
          padding: 0;
          background: #e9edf0;
          color: #303a43;
          font-family:
            "Inter",
            "Segoe UI",
            Arial,
            sans-serif;
          -webkit-font-smoothing: antialiased;
          text-rendering: optimizeLegibility;
        }

        /* =========================================================
           PRINT BUTTON
        ========================================================= */

        .print-toolbar {
          position: fixed;
          top: 20px;
          right: 24px;
          z-index: 9999;
        }

        .print-button {
          border: none;
          border-radius: 7px;
          padding: 12px 19px;
          background: #17212a;
          color: #fff;
          font-family: inherit;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 0.8px;
          text-transform: uppercase;
          cursor: pointer;
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.18);
          transition: all 0.15s ease;
        }

        .print-button:hover {
          background: #000;
          transform: translateY(-1px);
        }

        /* =========================================================
           DOCUMENT
        ========================================================= */

        .cv-document {
          width: 210mm;
          margin: 42px auto;
        }

        .cv-page {
          position: relative;
          width: 210mm;
          height: 297mm;
          min-height: 297mm;
          margin: 0 auto 28px;
          padding: 14mm 15mm 13mm;
          background: #fff;
          overflow: hidden;
          box-shadow: 0 12px 45px rgba(20, 30, 40, 0.13);
        }

        /* =========================================================
           HEADER
        ========================================================= */

        .header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 22px;
          padding-bottom: 15px;
          border-bottom: 2px solid #17212a;
        }

        .identity {
          flex: 1;
          min-width: 0;
        }

        .name {
          margin: 0;
          color: #111820;
          font-size: 29px;
          line-height: 0.98;
          font-weight: 800;
          letter-spacing: -1.25px;
        }

        .headline {
          margin-top: 8px;
          color: #5d6871;
          font-size: 9px;
          line-height: 1.5;
          font-weight: 800;
          letter-spacing: 1.4px;
          text-transform: uppercase;
        }

        .contact-row {
          display: flex;
          flex-wrap: wrap;
          gap: 6px 15px;
          margin-top: 12px;
        }

        .contact-item {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          color: #4d5861;
          font-size: 7.8px;
          line-height: 1.35;
          font-weight: 600;
          white-space: nowrap;
        }

        .contact-icon {
          width: 14px;
          height: 14px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          border: 1px solid #929ba2;
          border-radius: 50%;
          color: #5b666e;
          font-size: 6.2px;
          font-weight: 800;
        }

        /* =========================================================
           PHOTO
        ========================================================= */

        .photo-container {
          position: relative;
          width: 76px;
          height: 94px;
          flex: 0 0 76px;
          overflow: hidden;
          border: 1px solid #aeb6bd;
          background: #f5f6f7;
          cursor: pointer;
        }

        .photo-container img {
          width: 100%;
          height: 100%;
          display: block;
          object-fit: cover;
        }

        .photo-placeholder {
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 8px;
          color: #8a939b;
          font-size: 7px;
          line-height: 1.5;
          font-weight: 800;
          letter-spacing: 0.8px;
          text-align: center;
          text-transform: uppercase;
        }

        .photo-overlay {
          position: absolute;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          background: rgba(15, 20, 25, 0.78);
          color: #fff;
          font-size: 7px;
          font-weight: 800;
          letter-spacing: 0.7px;
          text-transform: uppercase;
          opacity: 0;
          transition: opacity 0.15s ease;
        }

        .photo-container:hover .photo-overlay {
          opacity: 1;
        }

        /* =========================================================
           SECTIONS
        ========================================================= */

        .section {
          margin-top: 18px;
        }

        .section-title {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 10px;
          padding-bottom: 6px;
          border-bottom: 1.2px solid #17212a;
        }

        .section-number {
          color: #858e96;
          font-size: 7px;
          font-weight: 800;
          letter-spacing: 0.8px;
        }

        .section-title h2 {
          margin: 0;
          color: #18212a;
          font-size: 10px;
          line-height: 1;
          font-weight: 800;
          letter-spacing: 1.45px;
          text-transform: uppercase;
        }

        /* =========================================================
           PROFILE
        ========================================================= */

        .profile {
          margin: 0;
          color: #39444e;
          font-size: 9.1px;
          line-height: 1.66;
          font-weight: 450;
          text-align: justify;
        }

        .profile strong {
          color: #202a33;
          font-weight: 800;
        }

        /* =========================================================
           MAIN GRID
        ========================================================= */

        .main-grid {
          display: grid;
          grid-template-columns: minmax(0, 1.64fr) minmax(0, 0.86fr);
          gap: 9mm;
        }

        .left-column,
        .right-column {
          min-width: 0;
        }

        /* =========================================================
           EXPERIENCE
        ========================================================= */

        .experience {
          margin-bottom: 15px;
        }

        .experience:last-child {
          margin-bottom: 0;
        }

        .experience-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 12px;
        }

        .experience-title {
          margin: 0;
          color: #18212a;
          font-size: 10px;
          line-height: 1.35;
          font-weight: 800;
        }

        .experience-company {
          margin-top: 3px;
          color: #5c6770;
          font-size: 8.4px;
          line-height: 1.4;
          font-weight: 700;
        }

        .experience-period {
          flex-shrink: 0;
          color: #707a83;
          font-size: 7.7px;
          line-height: 1.4;
          font-weight: 700;
          text-align: right;
          white-space: nowrap;
        }

        .experience-summary {
          margin: 6px 0 6px;
          color: #5a656e;
          font-size: 8.2px;
          line-height: 1.52;
          font-style: italic;
        }

        .experience-list {
          margin: 0;
          padding-left: 15px;
        }

        .experience-list li {
          margin-bottom: 3.5px;
          padding-left: 1px;
          color: #35414a;
          font-size: 8.25px;
          line-height: 1.5;
        }

        /* =========================================================
           SIDEBAR
        ========================================================= */

        .sidebar-box {
          padding: 11px;
          margin-bottom: 13px;
          border: 1px solid #d9dfe3;
          background: #fff;
        }

        .sidebar-box .section-title {
          margin-top: 0;
        }

        /* =========================================================
           SKILLS
        ========================================================= */

        .skill-group {
          margin-bottom: 12px;
        }

        .skill-group:last-child {
          margin-bottom: 0;
        }

        .skill-group-title {
          margin-bottom: 6px;
          color: #2a343d;
          font-size: 7.3px;
          line-height: 1.3;
          font-weight: 800;
          letter-spacing: 0.9px;
          text-transform: uppercase;
        }

        .skill-list {
          display: flex;
          flex-wrap: wrap;
          gap: 4px;
        }

        .skill {
          display: inline-block;
          padding: 4px 5px;
          border: 1px solid #d8dde1;
          background: #f8f9fa;
          color: #4a555e;
          font-size: 7px;
          line-height: 1.25;
          font-weight: 600;
        }

        /* =========================================================
           EDUCATION
        ========================================================= */

        .education-item {
          margin-bottom: 13px;
        }

        .education-item:last-child {
          margin-bottom: 0;
        }

        .education-degree {
          margin: 0;
          color: #1d2730;
          font-size: 8.9px;
          line-height: 1.4;
          font-weight: 800;
        }

        .education-meta {
          display: flex;
          flex-wrap: wrap;
          gap: 4px;
          margin-top: 3px;
          color: #68737c;
          font-size: 7.7px;
          line-height: 1.4;
          font-weight: 600;
        }

        .education-detail {
          margin: 4px 0 0;
          color: #59646d;
          font-size: 7.5px;
          line-height: 1.48;
        }

        /* =========================================================
           LANGUAGES
        ========================================================= */

        .language-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 6px 0;
          border-bottom: 1px dotted #d1d6da;
        }

        .language-row:last-child {
          border-bottom: 0;
        }

        .language-name {
          color: #28323b;
          font-size: 8px;
          font-weight: 700;
        }

        .language-level {
          color: #707a83;
          font-size: 7px;
          font-weight: 700;
          letter-spacing: 0.5px;
          text-transform: uppercase;
        }

        /* =========================================================
           PROJECTS
        ========================================================= */

        .project {
          margin-bottom: 11px;
          padding-bottom: 10px;
          border-bottom: 1px solid #e2e6e9;
        }

        .project:last-child {
          margin-bottom: 0;
          padding-bottom: 0;
          border-bottom: 0;
        }

        .project-title {
          display: flex;
          align-items: flex-start;
          gap: 8px;
        }

        .project-number {
          width: 20px;
          height: 20px;
          flex: 0 0 20px;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 1px solid #bfc6cc;
          color: #68727b;
          font-size: 6.8px;
          font-weight: 800;
        }

        .project-title h3 {
          margin: 0;
          color: #18212a;
          font-size: 8.9px;
          line-height: 1.38;
          font-weight: 800;
        }

        .project-description {
          margin: 5px 0 0 28px;
          color: #46515a;
          font-size: 7.95px;
          line-height: 1.5;
        }

        .project-result {
          margin: 4px 0 0 28px;
          color: #313b44;
          font-size: 7.5px;
          line-height: 1.4;
          font-weight: 700;
        }

        .project-result span {
          color: #747e86;
          font-size: 6.8px;
          letter-spacing: 0.5px;
          text-transform: uppercase;
        }

        /* =========================================================
           STRENGTHS
        ========================================================= */

        .strength-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 7px 18px;
        }

        .strength {
          display: flex;
          gap: 6px;
          color: #414c55;
          font-size: 8px;
          line-height: 1.45;
        }

        .strength-dot {
          width: 4px;
          height: 4px;
          flex: 0 0 4px;
          margin-top: 4px;
          background: #252e36;
        }

        /* =========================================================
           CERTIFICATIONS
        ========================================================= */

        .certification {
          padding-bottom: 8px;
          margin-bottom: 8px;
          border-bottom: 1px dotted #d1d6da;
        }

        .certification:last-child {
          padding-bottom: 0;
          margin-bottom: 0;
          border-bottom: 0;
        }

        .certification-title {
          margin: 0;
          color: #1e2831;
          font-size: 8.2px;
          line-height: 1.35;
          font-weight: 800;
        }

        .certification-meta {
          display: flex;
          gap: 4px;
          margin-top: 2px;
          color: #747e86;
          font-size: 7px;
          line-height: 1.35;
          font-weight: 600;
        }

        .certification-description {
          margin: 3px 0 0;
          color: #58636c;
          font-size: 7.2px;
          line-height: 1.4;
        }

        /* =========================================================
           PAGE HEADING
        ========================================================= */

        .page-heading {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 20px;
          padding-bottom: 10px;
          border-bottom: 1.5px solid #111;
        }

        .page-heading h1 {
          margin: 0;
          color: #111820;
          font-size: 17px;
          line-height: 1.15;
          font-weight: 800;
          letter-spacing: -0.35px;
        }

        .page-heading span {
          flex-shrink: 0;
          color: #777f86;
          font-size: 7px;
          line-height: 1.3;
          font-weight: 700;
          letter-spacing: 1px;
          text-transform: uppercase;
        }

        /* =========================================================
           PROFESSIONAL VALUE
        ========================================================= */

        .value-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px 22px;
        }

        .value-item {
          display: flex;
          gap: 8px;
        }

        .value-bar {
          width: 3px;
          flex: 0 0 3px;
          background: #28323a;
        }

        .value-title {
          margin: 0 0 4px;
          color: #26313a;
          font-size: 8.4px;
          line-height: 1.35;
          font-weight: 800;
        }

        .value-text {
          margin: 0;
          color: #5b666f;
          font-size: 7.8px;
          line-height: 1.5;
        }

        /* =========================================================
           FOCUS
        ========================================================= */

        .focus-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 7px;
        }

        .focus-item {
          min-height: 35px;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 7px;
          border: 1px solid #d7dde1;
          background: #fafbfb;
          color: #4b565f;
          font-size: 7.7px;
          line-height: 1.35;
          font-weight: 700;
          text-align: center;
        }

        /* =========================================================
           STATEMENT
        ========================================================= */

        .statement {
          padding-left: 13px;
          border-left: 3px solid #263039;
        }

        .statement p {
          margin: 0 0 8px;
          color: #46515a;
          font-size: 8.4px;
          line-height: 1.62;
          text-align: justify;
        }

        .statement p:last-child {
          margin-bottom: 0;
        }

        /* =========================================================
           REFERENCES
        ========================================================= */

        .references-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 14px;
        }

        .reference {
          padding-top: 8px;
          border-top: 2px solid #252f37;
        }

        .reference-name {
          margin: 0 0 4px;
          color: #17212a;
          font-size: 8.4px;
          line-height: 1.35;
          font-weight: 800;
        }

        .reference-position {
          margin: 0;
          color: #3f4a53;
          font-size: 7.6px;
          line-height: 1.4;
          font-weight: 700;
        }

        .reference-organization {
          margin: 2px 0 0;
          color: #68727a;
          font-size: 7.4px;
          line-height: 1.4;
        }

        .reference-phone {
          margin-top: 6px;
          color: #4d5861;
          font-size: 7.5px;
          line-height: 1.4;
          font-weight: 700;
        }

        /* =========================================================
           DECLARATION
        ========================================================= */

        .declaration {
          padding: 11px 13px;
          border: 1px solid #d8dde1;
          background: #f7f8f9;
        }

        .declaration p {
          margin: 0;
          color: #4d5861;
          font-size: 8px;
          line-height: 1.58;
          text-align: justify;
        }

        /* =========================================================
           FOOTER
        ========================================================= */

        .page-footer {
          position: absolute;
          left: 15mm;
          right: 15mm;
          bottom: 6.5mm;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding-top: 5px;
          border-top: 1px solid #dfe3e6;
          color: #7a838a;
          font-size: 6.7px;
          line-height: 1.2;
          font-weight: 700;
          letter-spacing: 0.45px;
          text-transform: uppercase;
        }

        /* =========================================================
           MOBILE PREVIEW
        ========================================================= */

        @media screen and (max-width: 900px) {
          .cv-app {
            padding: 0;
          }

          .print-toolbar {
            position: sticky;
            top: 0;
            right: auto;
            padding: 10px;
            display: flex;
            justify-content: flex-end;
            background: rgba(255, 255, 255, 0.96);
            z-index: 9999;
          }

          .cv-document {
            width: 100%;
            margin: 0;
          }

          .cv-page {
            width: calc(100% - 20px);
            height: auto;
            min-height: 0;
            margin: 10px auto 20px;
            padding: 28px;
            overflow: visible;
          }

          .main-grid {
            grid-template-columns: 1fr;
            gap: 0;
          }

          .strength-grid,
          .value-grid {
            grid-template-columns: 1fr;
          }

          .focus-grid {
            grid-template-columns: 1fr 1fr;
          }

          .references-grid {
            grid-template-columns: 1fr;
          }

          .page-footer {
            position: static;
            margin-top: 30px;
          }
        }

        /* =========================================================
           PRINT — IMPORTANT
        ========================================================= */

        @page {
          size: A4 portrait;
          margin: 0;
        }

        @media print {
          html,
          body {
            width: 210mm;
            margin: 0 !important;
            padding: 0 !important;
            background: #fff !important;
          }

          .print-toolbar {
            display: none !important;
          }

          .cv-document {
            width: 210mm !important;
            margin: 0 !important;
          }

          .cv-page {
            width: 210mm !important;
            height: 297mm !important;
            min-height: 297mm !important;
            margin: 0 !important;
            padding: 14mm 15mm 13mm !important;
            overflow: hidden !important;
            box-shadow: none !important;
            page-break-after: always !important;
            break-after: page !important;
          }

          .cv-page:last-child {
            page-break-after: auto !important;
            break-after: auto !important;
          }

          .photo-overlay {
            display: none !important;
          }
        }
      `}</style>

      {/* ================================================================
          PRINT BUTTON
      ================================================================ */}

      <div className="print-toolbar">
        <button
          type="button"
          className="print-button"
          onClick={handlePrint}
        >
          Print / Save PDF
        </button>
      </div>


      <main className="cv-document">

        {/* ================================================================
            PAGE 1
        ================================================================ */}

        <section className="cv-page">

          {/* HEADER */}
          <header className="header">

            <div className="identity">

              <h1 className="name">
                MUBARIK OSMAN ABDI
              </h1>

              <div className="headline">
                Software Engineering • Digital Operations • Project Management
              </div>

              <div className="contact-row">

                <div className="contact-item">
                  <span className="contact-icon">L</span>
                  Hargeisa, Somaliland
                </div>

                <div className="contact-item">
                  <span className="contact-icon">P</span>
                  +252 63 3227084
                </div>

                <div className="contact-item">
                  <span className="contact-icon">@</span>
                  info@mubarikosman.com
                </div>

                <div className="contact-item">
                  <span className="contact-icon">W</span>
                  mubarikosman.com
                </div>

              </div>

              <div className="contact-row">

                <div className="contact-item">
                  <span className="contact-icon">in</span>
                  linkedin.com/in/mubarik-osman-abdi
                </div>

              </div>

            </div>


            {/* PHOTO */}
            <div
              className="photo-container"
              onClick={() => fileInputRef.current?.click()}
            >

              {photo ? (
                <img
                  src={photo}
                  alt="Mubarik Osman Abdi"
                />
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
                onChange={handlePhotoUpload}
                style={{ display: "none" }}
              />

            </div>

          </header>


          {/* PROFILE */}
          <section className="section">

            <SectionTitle number="01">
              Professional Profile
            </SectionTitle>

            <p className="profile">
              Results-oriented Software Engineering and Digital Operations
              Professional with <strong>5+ years of combined professional
              experience</strong> across technology, business operations,
              project coordination, systems analysis, digital transformation,
              and service delivery. Experienced in translating organizational
              requirements into practical technology solutions, coordinating
              projects and stakeholders, improving workflows, and supporting
              reliable digital operations.
            </p>

          </section>


          {/* MAIN CONTENT */}
          <div className="main-grid">

            {/* LEFT */}
            <div className="left-column">

              <section className="section">

                <SectionTitle number="02">
                  Professional Experience
                </SectionTitle>


                <Experience
                  title="Operations & Project Lead"
                  company="Hiigsi Tech Agency"
                  period="2024 – 2026"
                  summary="Led technology projects and digital operations, coordinating requirements, technical teams, stakeholders, implementation, and delivery."
                  bullets={[
                    "Directed development of the Hargeisa Hospital Operations Management System supporting patient scheduling, emergency ambulance workflows, administrative processes, resource allocation, and staff coordination.",
                    "Managed deployment of the official Madaxtooyada JSL Presidency mobile application supporting public relations, official statements, and citizen communications.",
                    "Led technical modernization initiatives for SLNTV, supporting digital distribution of live television, radio, and national news content.",
                    "Directed development of the official online presence and communications portal for the Somaliland–Israel Embassy.",
                    "Analyzed financial workflows for the E-Sarif system and designed automated withdrawal processes to reduce manual administrative work and improve operational controls.",
                    "Deployed ArdayCaawiye, a structured digital education and assessment platform supporting Form Four students, educational resources, testing, and grading analytics.",
                  ]}
                />


                <Experience
                  title="IT Manager"
                  company="Hubqaad"
                  period="Professional Experience"
                  summary="Managed organizational technology requirements and supported IT operations, systems, infrastructure, troubleshooting, and digital workflows."
                  bullets={[
                    "Managed day-to-day IT operations and technology-related organizational requirements.",
                    "Supported organizational systems, technical infrastructure, troubleshooting, and digital workflows.",
                    "Provided technical assistance to staff and supported effective adoption of technology within operational activities.",
                    "Contributed to improving internal efficiency through practical technology solutions and structured technical support.",
                  ]}
                />

              </section>

            </div>


            {/* RIGHT */}
            <aside className="right-column">

              <div className="sidebar-box">

                <SectionTitle number="03">
                  Core Competencies
                </SectionTitle>

                <SkillGroup
                  title="Leadership & Operations"
                  skills={[
                    "Project Management",
                    "Operations Management",
                    "Team Coordination",
                    "Process Improvement",
                    "Workflow Automation",
                    "Stakeholder Coordination",
                  ]}
                />

                <SkillGroup
                  title="Technology"
                  skills={[
                    "Software Engineering",
                    "Systems Analysis",
                    "Database Management",
                    "Digital Platforms",
                    "IT Administration",
                    "Cybersecurity",
                  ]}
                />

                <SkillGroup
                  title="Business & Reporting"
                  skills={[
                    "Business Analysis",
                    "Data Reporting",
                    "Financial Systems",
                    "Technical Documentation",
                    "Business Development",
                    "Customer Relations",
                  ]}
                />

              </div>


              <div className="sidebar-box">

                <SectionTitle number="04">
                  Education
                </SectionTitle>

                <Education
                  degree="Bachelor of Science in Software Engineering"
                  institution="Golis University"
                  period="2023 – 2026"
                  details="CGPA: 3.36 / 4.00"
                />

                <Education
                  degree="Diploma in Information & Communication Technology"
                  institution="Tisqaad Computer College"
                  period="2021 – 2022"
                  details="Cumulative GPA: 3.4"
                />

                <Education
                  degree="Somaliland Certificate of Secondary Education"
                  institution="Hamdan Schools"
                  period="2018 – 2021"
                  details="Overall Grade: C+"
                />

              </div>


              <div className="sidebar-box">

                <SectionTitle number="05">
                  Languages
                </SectionTitle>

                <Language
                  name="Somali"
                  level="Native"
                />

                <Language
                  name="English"
                  level="Fluent"
                />

                <Language
                  name="Arabic"
                  level="Professional"
                />

              </div>

            </aside>

          </div>


          <footer className="page-footer">
            <span>Mubarik Osman Abdi</span>
            <span>Professional Curriculum Vitae</span>
            <span>01 / 03</span>
          </footer>

        </section>


        {/* ================================================================
            PAGE 2
        ================================================================ */}

        <section className="cv-page">

          <div className="page-heading">
            <h1>
              Experience, Projects & Professional Capability
            </h1>

            <span>
              Mubarik Osman Abdi
            </span>
          </div>


          <div className="main-grid">

            {/* LEFT */}
            <div className="left-column">

              {/* ADDITIONAL EXPERIENCE */}
              <section className="section">

                <SectionTitle number="06">
                  Additional Professional Experience
                </SectionTitle>


                <Experience
                  title="Operations Coordinator"
                  company="Gargaar Shipping & Logistics Company / Gargaar Group"
                  period="Professional Experience"
                  summary="Supported business operations within a logistics and commercial environment involving shipping, cargo, customer service, and operational coordination."
                  bullets={[
                    "Coordinated day-to-day operational activities across shipping, logistics, cargo handling, and customer service workflows.",
                    "Supported communication and coordination between customers, internal teams, logistics partners, and business stakeholders.",
                    "Assisted with shipment coordination, documentation, scheduling, follow-up, and resolution of operational issues.",
                    "Supported customer requirements and contributed to maintaining efficient and professional service delivery.",
                    "Worked within a business environment involving global shipping, cargo, vehicle importation, and related commercial logistics services.",
                  ]}
                />


                <Experience
                  title="Sales Manager"
                  company="Waaheen Group"
                  period="February 2022 – June 2022"
                  summary="Managed sales activities, customer relationships, business development, and commercial operations."
                  bullets={[
                    "Managed customer and business relationships while supporting commercial growth objectives.",
                    "Developed relationships with customers and business clients to identify needs and provide appropriate solutions.",
                    "Managed customer communication and structured follow-up activities to maintain consistent engagement.",
                    "Supported sales growth through customer engagement, pipeline tracking, and business development activities.",
                    "Negotiated with customers while maintaining professional relationships and supporting successful deal closure.",
                  ]}
                />

              </section>


              {/* PROJECTS */}
              <section className="section">

                <SectionTitle number="07">
                  Selected Professional Projects
                </SectionTitle>


                <Project
                  number="01"
                  title="Hargeisa Hospital Operations Management System"
                  description="Directed development of a comprehensive facility management platform designed to improve hospital operations. The system streamlined patient scheduling, emergency ambulance dispatching, administrative workflows, resource allocation, and staff coordination through centralized digital management."
                />


                <Project
                  number="02"
                  title="Madaxtooyada JSL — Official Presidency Communications"
                  description="Managed deployment of the official Presidency mobile application and supporting infrastructure for public communications, official state statements, public relations information, and citizen-facing communication."
                />


                <Project
                  number="03"
                  title="SLNTV — National Media Infrastructure"
                  description="Led technical modernization initiatives for Somaliland’s national broadcaster, delivering scalable digital infrastructure supporting wider distribution of live television, radio, and national news coverage."
                />


                <Project
                  number="04"
                  title="Diplomatic Digital Platforms"
                  description="Directed development of the official online presence and communications portal for the Somaliland–Israel Embassy, focusing on reliable public information delivery, online communications, and continuous platform accessibility."
                />


                <Project
                  number="05"
                  title="Institutional Automation — E-Sarif System"
                  description="Analyzed financial workflows and designed an automated withdrawal management system for currency-exchange operations, reducing dependence on manual administrative processes and strengthening workflow consistency and transaction control."
                />


                <Project
                  number="06"
                  title="Public Education Administration — ArdayCaawiye"
                  description="Developed and deployed a structured digital education and assessment platform for Form Four students, supporting examinations, curriculum resources, testing, and grading functionality while improving access to educational content."
                />


                <Project
                  number="07"
                  title="Hantikaab — Business Management & ERP Platform"
                  description="Developed a multi-tenant business management platform supporting sales, inventory, purchasing, customers, suppliers, finance, debts, HR, reporting, and operational management."
                />


                <Project
                  number="08"
                  title="BiyoHub — Community Water Intelligence System"
                  description="Contributed to a technology-driven solution addressing water scarcity and drought through community intelligence, digital information, monitoring concepts, and early-action support."
                  result="Team awarded 2nd Place in the Xalka Doon Hackathon."
                />

              </section>

            </div>


            {/* RIGHT */}
            <aside className="right-column">

              <div className="sidebar-box">

                <SectionTitle number="08">
                  Professional Strengths
                </SectionTitle>

                <div className="strength-grid">

                  {[
                    "Analytical and problem-solving ability",
                    "Project and stakeholder coordination",
                    "Technology-driven organizational thinking",
                    "Strong professional communication",
                    "Business and technical understanding",
                    "Adaptability and continuous learning",
                    "Professional accountability",
                    "Attention to detail",
                    "Requirements-to-solution thinking",
                    "Commitment to operational improvement",
                  ].map((item) => (
                    <div
                      className="strength"
                      key={item}
                    >
                      <span className="strength-dot" />
                      <span>{item}</span>
                    </div>
                  ))}

                </div>

              </div>


              {/* CERTIFICATIONS */}
              <div className="sidebar-box">

                <SectionTitle number="09">
                  Professional Certifications
                </SectionTitle>

                <Certification
                  title="Google Advanced Data Analytics"
                  provider="Google"
                  year="2025"
                  description="Data analysis, analytical techniques, business insights, forecasting, and data-driven decision making."
                />

                <Certification
                  title="Complete Commercial Banking Specialization"
                  provider="Coursera"
                  year="2026"
                  description="Banking operations, financial services, regulatory considerations, and institutional risk management."
                />

                <Certification
                  title="Microsoft IT Support Specialist"
                  provider="Microsoft"
                  year="2025"
                  description="IT support, troubleshooting, hardware and software administration, and technical problem solving."
                />

                <Certification
                  title="Google Cybersecurity Professional Certificate"
                  provider="Google"
                  year="2026"
                  description="Cybersecurity fundamentals, risk management, security operations, threat identification, and mitigation."
                />

                <Certification
                  title="Meta Social Media Marketing"
                  provider="Meta"
                  year="Professional Certificate"
                  description="Digital marketing, social media strategy, content, audience engagement, and online campaign fundamentals."
                />

                <Certification
                  title="Adobe Design Fundamentals with AI"
                  provider="Adobe"
                  year="Professional Certificate"
                  description="Digital design principles, creative workflows, visual communication, and AI-assisted design fundamentals."
                />

                <Certification
                  title="Google Foundations of Digital Marketing & E-commerce"
                  provider="Google"
                  year="Professional Certificate"
                  description="Digital marketing fundamentals, e-commerce, customer engagement, and online business practices."
                />

                <Certification
                  title="Google Technical Support Fundamentals"
                  provider="Google"
                  year="Professional Certificate"
                  description="Technical support, troubleshooting, computer systems, networking fundamentals, and IT problem solving."
                />

              </div>


              {/* TECHNICAL SKILLS */}
              <div className="sidebar-box">

                <SectionTitle number="10">
                  Technical Skills
                </SectionTitle>

                <SkillGroup
                  title="Programming & Development"
                  skills={[
                    "PHP",
                    "JavaScript",
                    "HTML5",
                    "CSS3",
                    "C#",
                    "C++",
                    "Dart",
                    "Flutter",
                  ]}
                />

                <SkillGroup
                  title="Systems & Databases"
                  skills={[
                    "Database Design",
                    "Database Management",
                    "API Integration",
                    "ERP Systems",
                    "POS Systems",
                    "Business Systems",
                    "System Design",
                  ]}
                />

                <SkillGroup
                  title="IT & Infrastructure"
                  skills={[
                    "Cloud Systems",
                    "IT Support",
                    "System Administration",
                    "Cybersecurity",
                    "Digital Platforms",
                  ]}
                />

              </div>


              {/* BUSINESS CAPABILITY */}
              <div className="sidebar-box">

                <SectionTitle number="11">
                  Business Capability
                </SectionTitle>

                <SkillGroup
                  title="Professional"
                  skills={[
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
                  ]}
                />

              </div>

            </aside>

          </div>


          <footer className="page-footer">
            <span>Mubarik Osman Abdi</span>
            <span>Experience & Professional Projects</span>
            <span>02 / 03</span>
          </footer>

        </section>


        {/* ================================================================
            PAGE 3
        ================================================================ */}

        <section className="cv-page">

          <div className="page-heading">

            <h1>
              Education, Professional Value & References
            </h1>

            <span>
              Mubarik Osman Abdi
            </span>

          </div>


          {/* EDUCATION */}
          <section className="section">

            <SectionTitle number="12">
              Education
            </SectionTitle>

            <Education
              degree="Bachelor of Science in Software Engineering"
              institution="Golis University"
              period="2023 – 2026"
              details="CGPA: 3.36 / 4.00. Academic areas include software engineering, system analysis and design, IT project management, financial accounting, principles of management, research methodology, and report writing."
            />

            <Education
              degree="Diploma in Information & Communication Technology"
              institution="Tisqaad Computer College"
              period="2021 – 2022"
              details="Cumulative GPA: 3.4. Focus areas included information technology, multimedia, web design, computer systems, networking, databases, and programming."
            />

            <Education
              degree="Somaliland Certificate of Secondary Education"
              institution="Hamdan Schools"
              period="2018 – 2021"
              details="Overall Grade: C+."
            />

          </section>


          {/* PROFESSIONAL VALUE */}
          <section className="section">

            <SectionTitle number="13">
              Professional Value
            </SectionTitle>

            <div className="value-grid">

              <Value
                title="Technology & Management"
                text="Combines formal software engineering knowledge with practical experience in project coordination, operations, digital systems, and organizational technology."
              />

              <Value
                title="Institutional Systems"
                text="Experienced in developing and supporting systems that address organizational workflows, administration, communication, service delivery, and information management."
              />

              <Value
                title="Operational Improvement"
                text="Focused on identifying inefficient processes and applying structured digital solutions that improve coordination, productivity, consistency, and access to information."
              />

              <Value
                title="Cross-Functional Capability"
                text="Able to work across technology, business operations, administration, customer service, project coordination, and stakeholder-facing environments."
              />

              <Value
                title="Public-Facing Solutions"
                text="Experience contributing to digital solutions serving healthcare, education, media, institutional communication, financial operations, logistics, and business users."
              />

              <Value
                title="Problem Solving"
                text="Uses analytical thinking and practical technical knowledge to understand challenges, define requirements, coordinate solutions, and support implementation."
              />

            </div>

          </section>


          {/* PROFESSIONAL FOCUS */}
          <section className="section">

            <SectionTitle number="14">
              Professional Focus
            </SectionTitle>

            <div className="focus-grid">

              <div className="focus-item">
                Project Management
              </div>

              <div className="focus-item">
                Digital Transformation
              </div>

              <div className="focus-item">
                Public Sector Technology
              </div>

              <div className="focus-item">
                Institutional Operations
              </div>

              <div className="focus-item">
                Information Systems
              </div>

              <div className="focus-item">
                Technology-Enabled Service Delivery
              </div>

            </div>

          </section>


          {/* PROFESSIONAL STATEMENT */}
          <section className="section">

            <SectionTitle number="15">
              Professional Statement
            </SectionTitle>

            <div className="statement">

              <p>
                I am committed to applying technology, management, and
                operational expertise to improve organizational performance,
                institutional efficiency, and service delivery. My approach
                combines analytical thinking, technical knowledge, project
                coordination, stakeholder communication, and practical
                problem solving to deliver reliable and sustainable results.
              </p>

              <p>
                I am particularly interested in opportunities where digital
                systems, institutional operations, data, and technology can
                contribute to more efficient, transparent, accessible, and
                effective services.
              </p>

            </div>

          </section>


          {/* LANGUAGES */}
          <section className="section">

            <SectionTitle number="16">
              Languages
            </SectionTitle>

            <Language
              name="Somali"
              level="Native"
            />

            <Language
              name="English"
              level="Fluent"
            />

            <Language
              name="Arabic"
              level="Professional"
            />

          </section>


          {/* REFERENCES */}
          <section className="section">

            <SectionTitle number="17">
              Professional References
            </SectionTitle>

            <div className="references-grid">

              <Reference
                name="Yousuf Kayse Guuxa"
                position="Deputy Minister"
                organization="Ministry of Civil Aviation and Airport Development"
                phone="+252 9442041"
              />

              <Reference
                name="Ahmed Abdi Shire"
                position="Chief Executive Officer"
                organization="Gargaar Group"
                phone="+252 63444172"
              />

              <Reference
                name="Chief of Field Office"
                position="Chief of Field Office"
                organization="UNICEF — Hargeisa, Somaliland"
                phone="+252 634000653"
              />

            </div>

          </section>


          {/* DECLARATION */}
          <section className="section">

            <SectionTitle number="18">
              Professional Declaration
            </SectionTitle>

            <div className="declaration">

              <p>
                The information presented in this curriculum vitae is provided
                for professional and employment purposes and represents my
                education, professional experience, technical capabilities,
                projects, certifications, and professional background to the
                best of my knowledge.
              </p>

            </div>

          </section>


          <footer className="page-footer">
            <span>Mubarik Osman Abdi</span>
            <span>Education, Value & References</span>
            <span>03 / 03</span>
          </footer>

        </section>

      </main>
    </>
  );
}


/* ========================================================================
   COMPONENTS
======================================================================== */

function SectionTitle({
  number,
  children,
}: {
  number: string;
  children: React.ReactNode;
}) {
  return (
    <div className="section-title">
      <span className="section-number">
        {number}
      </span>

      <h2>
        {children}
      </h2>
    </div>
  );
}


function Experience({
  title,
  company,
  period,
  summary,
  bullets,
}: {
  title: string;
  company: string;
  period: string;
  summary: string;
  bullets: string[];
}) {
  return (
    <article className="experience">

      <div className="experience-header">

        <div>
          <h3 className="experience-title">
            {title}
          </h3>

          <div className="experience-company">
            {company}
          </div>
        </div>

        <div className="experience-period">
          {period}
        </div>

      </div>

      <p className="experience-summary">
        {summary}
      </p>

      <ul className="experience-list">

        {bullets.map((bullet, index) => (
          <li key={index}>
            {bullet}
          </li>
        ))}

      </ul>

    </article>
  );
}


function SkillGroup({
  title,
  skills,
}: {
  title: string;
  skills: string[];
}) {
  return (
    <div className="skill-group">

      <div className="skill-group-title">
        {title}
      </div>

      <div className="skill-list">

        {skills.map((skill) => (
          <span
            className="skill"
            key={skill}
          >
            {skill}
          </span>
        ))}

      </div>

    </div>
  );
}


function Education({
  degree,
  institution,
  period,
  details,
}: {
  degree: string;
  institution: string;
  period: string;
  details?: string;
}) {
  return (
    <article className="education-item">

      <h3 className="education-degree">
        {degree}
      </h3>

      <div className="education-meta">
        <span>{institution}</span>
        <span>•</span>
        <span>{period}</span>
      </div>

      {details && (
        <p className="education-detail">
          {details}
        </p>
      )}

    </article>
  );
}


function Project({
  number,
  title,
  description,
  result,
}: {
  number: string;
  title: string;
  description: string;
  result?: string;
}) {
  return (
    <article className="project">

      <div className="project-title">

        <div className="project-number">
          {number}
        </div>

        <h3>
          {title}
        </h3>

      </div>

      <p className="project-description">
        {description}
      </p>

      {result && (
        <p className="project-result">
          <span>Achievement:</span>{" "}
          {result}
        </p>
      )}

    </article>
  );
}


function Certification({
  title,
  provider,
  year,
  description,
}: {
  title: string;
  provider: string;
  year: string;
  description: string;
}) {
  return (
    <article className="certification">

      <h3 className="certification-title">
        {title}
      </h3>

      <div className="certification-meta">
        <span>{provider}</span>
        <span>•</span>
        <span>{year}</span>
      </div>

      <p className="certification-description">
        {description}
      </p>

    </article>
  );
}


function Language({
  name,
  level,
}: {
  name: string;
  level: string;
}) {
  return (
    <div className="language-row">

      <span className="language-name">
        {name}
      </span>

      <span className="language-level">
        {level}
      </span>

    </div>
  );
}


function Value({
  title,
  text,
}: {
  title: string;
  text: string;
}) {
  return (
    <article className="value-item">

      <div className="value-bar" />

      <div>

        <h3 className="value-title">
          {title}
        </h3>

        <p className="value-text">
          {text}
        </p>

      </div>

    </article>
  );
}


function Reference({
  name,
  position,
  organization,
  phone,
}: {
  name: string;
  position: string;
  organization: string;
  phone: string;
}) {
  return (
    <article className="reference">

      <h3 className="reference-name">
        {name}
      </h3>

      <p className="reference-position">
        {position}
      </p>

      <p className="reference-organization">
        {organization}
      </p>

      <div className="reference-phone">
        {phone}
      </div>

    </article>
  );
}
