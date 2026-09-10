"use client";

import { ChangeEvent, useState } from "react";
import {
  ArrowUpRight,
  Award,
  BriefcaseBusiness,
  Building2,
  CheckCircle2,
  Download,
  FileText,
  Globe2,
  GraduationCap,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  Target,
  UserRound,
  WalletCards,
  Workflow,
} from "lucide-react";

type Experience = {
  role: string;
  company: string;
  period: string;
  summary: string;
  bullets: string[];
};

type Project = {
  title: string;
  category: string;
  description: string;
};

type Certification = {
  title: string;
  provider: string;
  year: string;
  description: string;
};

const experiences: Experience[] = [
  {
    role: "Operations & Project Lead",
    company: "Hiigsi Tech Agency",
    period: "2024 – 2026",
    summary:
      "Led technology projects and digital operations, coordinating requirements, technical teams, stakeholders, implementation, and delivery.",
    bullets: [
      "Directed development of the Hargeisa Hospital Operations Management System supporting patient scheduling, emergency ambulance workflows, administrative processes, resource allocation, and staff coordination.",
      "Managed deployment of the official Madaxtooyada JSL Presidency mobile application supporting public relations, official statements, and citizen communications.",
      "Led technical modernization initiatives for SLNTV, supporting digital distribution of live television, radio, and national news content.",
      "Directed development of the official online presence and communications portal for the Somaliland–Israel Embassy.",
      "Analyzed financial workflows for the E-Sarif system and designed automated withdrawal processes to reduce manual administrative work and improve operational controls.",
      "Deployed ArdayCaawiye, a structured digital education and assessment platform supporting Form Four students, educational resources, testing, and grading analytics.",
    ],
  },
  {
    role: "IT Manager",
    company: "Hubqaad",
    period: "Professional Experience",
    summary:
      "Managed organizational technology requirements and supported IT operations, systems, infrastructure, troubleshooting, and digital workflows.",
    bullets: [
      "Managed day-to-day IT operations and technology-related organizational requirements.",
      "Supported organizational systems, technical infrastructure, troubleshooting, and digital workflows.",
      "Provided technical assistance to staff and supported effective adoption of technology within operational activities.",
      "Contributed to improving internal efficiency through practical technology solutions and structured technical support.",
    ],
  },
  {
    role: "Operations Coordinator",
    company: "Gargaar Shipping & Logistics Company / Gargaar Group",
    period: "Professional Experience",
    summary:
      "Supported business operations within a logistics and commercial environment involving shipping, cargo, customer service, and operational coordination.",
    bullets: [
      "Coordinated day-to-day operational activities across shipping, logistics, cargo handling, and customer service workflows.",
      "Supported communication and coordination between customers, internal teams, logistics partners, and business stakeholders.",
      "Assisted with shipment coordination, documentation, scheduling, follow-up, and resolution of operational issues.",
      "Supported customer requirements and contributed to maintaining efficient and professional service delivery.",
      "Worked within a business environment involving global shipping, cargo, vehicle importation, and related commercial logistics services.",
    ],
  },
  {
    role: "Sales Manager",
    company: "Waaheen Group",
    period: "February 2022 – June 2022",
    summary:
      "Managed sales activities, customer relationships, business development, and commercial operations.",
    bullets: [
      "Managed customer and business relationships while supporting commercial growth objectives.",
      "Developed relationships with customers and business clients to identify needs and provide appropriate solutions.",
      "Managed customer communication and structured follow-up activities to maintain consistent engagement.",
      "Supported sales growth through customer engagement, pipeline tracking, and business development activities.",
      "Negotiated with customers while maintaining professional relationships and supporting successful deal closure.",
    ],
  },
];

const projects: Project[] = [
  {
    title: "Hargeisa Hospital Operations Management System",
    category: "OPERATIONS",
    description:
      "Directed development of a comprehensive facility management platform designed to improve hospital operations through centralized scheduling, emergency ambulance workflows, administration, resource allocation, and staff coordination.",
  },
  {
    title: "Madaxtooyada JSL — Official Presidency Communications",
    category: "INSTITUTIONAL",
    description:
      "Managed deployment of the official Presidency mobile application and supporting infrastructure for public communications, official state statements, public relations information, and citizen-facing communication.",
  },
  {
    title: "SLNTV — National Media Infrastructure",
    category: "DIGITAL",
    description:
      "Led technical modernization initiatives for Somaliland’s national broadcaster, delivering scalable digital infrastructure supporting wider distribution of live television, radio, and national news coverage.",
  },
  {
    title: "Diplomatic Digital Platforms",
    category: "PUBLIC INFORMATION",
    description:
      "Directed development of the official online presence and communications portal for the Somaliland–Israel Embassy, focusing on reliable public information delivery, online communications, and continuous platform accessibility.",
  },
  {
    title: "E-Sarif — Financial Operations Automation",
    category: "FINANCE",
    description:
      "Analyzed financial workflows and designed an automated withdrawal management system for currency-exchange operations, reducing dependence on manual administrative processes and strengthening workflow consistency and transaction control.",
  },
  {
    title: "ArdayCaawiye — Digital Education & Assessment",
    category: "EDUCATION",
    description:
      "Developed and deployed a structured digital education and assessment platform for Form Four students, supporting examinations, curriculum resources, testing, and grading functionality.",
  },
  {
    title: "Hantikaab — Business Management & ERP Platform",
    category: "ERP / FINANCE",
    description:
      "Developed a multi-tenant business management platform supporting sales, inventory, purchasing, customers, suppliers, finance, debts, HR, reporting, and operational management.",
  },
  {
    title: "BiyoHub — Community Water Intelligence System",
    category: "2ND PLACE",
    description:
      "Contributed to a technology-driven solution addressing water scarcity and drought through community intelligence, digital information, monitoring concepts, and early-action support.",
  },
];

const certifications: Certification[] = [
  {
    title: "Google Advanced Data Analytics",
    provider: "Google",
    year: "2025",
    description: "Data analysis, analytical techniques, business insights, forecasting, and data-driven decision making.",
  },
  {
    title: "Complete Commercial Banking Specialization",
    provider: "Coursera",
    year: "2026",
    description: "Banking operations, financial services, regulatory considerations, and institutional risk management.",
  },
  {
    title: "Google Cybersecurity Professional Certificate",
    provider: "Google",
    year: "2026",
    description: "Cybersecurity fundamentals, risk management, security operations, threat identification, and mitigation.",
  },
  {
    title: "Microsoft IT Support Specialist",
    provider: "Microsoft",
    year: "2025",
    description: "IT support, troubleshooting, hardware and software administration, and technical problem solving.",
  },
  {
    title: "Meta Social Media Marketing",
    provider: "Meta",
    year: "Professional Certificate",
    description: "Digital marketing, social media strategy, content, audience engagement, and online campaign fundamentals.",
  },
  {
    title: "Adobe Design Fundamentals with AI",
    provider: "Adobe",
    year: "Professional Certificate",
    description: "Digital design principles, creative workflows, visual communication, and AI-assisted design fundamentals.",
  },
  {
    title: "Google Foundations of Digital Marketing & E-commerce",
    provider: "Google",
    year: "Professional Certificate",
    description: "Digital marketing fundamentals, e-commerce, customer engagement, and online business practices.",
  },
  {
    title: "Google Technical Support Fundamentals",
    provider: "Google",
    year: "Professional Certificate",
    description: "Technical support, troubleshooting, computer systems, networking fundamentals, and IT problem solving.",
  },
];

const bankingSkills = [
  "Commercial Banking",
  "Digital Banking",
  "Banking Operations",
  "Customer Service",
  "Financial Systems",
  "Risk Awareness",
  "Data Analysis",
  "Process Improvement",
  "Business Analysis",
  "Project Coordination",
  "Stakeholder Management",
  "Reporting & Documentation",
];

const technicalSkills = [
  "PHP",
  "JavaScript",
  "HTML5",
  "CSS3",
  "C#",
  "C++",
  "Dart",
  "Flutter",
  "Database Design",
  "Database Management",
  "API Integration",
  "ERP Systems",
  "POS Systems",
  "Business Systems",
  "Cloud Systems",
  "IT Support",
  "System Administration",
  "Cybersecurity",
];

const strengths = [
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
];

function SectionTitle({
  eyebrow,
  title,
  icon: Icon,
}: {
  eyebrow: string;
  title: string;
  icon: React.ComponentType<{ size?: number; strokeWidth?: number }>;
}) {
  return (
    <div className="section-title">
      <div className="section-title-icon">
        <Icon size={15} strokeWidth={2.2} />
      </div>
      <div>
        <span>{eyebrow}</span>
        <h2>{title}</h2>
      </div>
    </div>
  );
}

function Tag({ children }: { children: React.ReactNode }) {
  return <span className="tag">{children}</span>;
}

function ExperienceCard({ item }: { item: Experience }) {
  return (
    <article className="experience-card">
      <div className="experience-top">
        <div>
          <p className="role">{item.role}</p>
          <p className="company">{item.company}</p>
        </div>
        <span className="period">{item.period}</span>
      </div>
      <p className="summary">{item.summary}</p>
      <ul>
        {item.bullets.map((bullet) => (
          <li key={bullet}>{bullet}</li>
        ))}
      </ul>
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
  phone?: string;
}) {
  return (
    <div className="reference">
      <div className="reference-dot" />
      <div>
        <strong>{name}</strong>
        <span>{position}</span>
        <small>{organization}</small>
        {phone && <small>{phone}</small>}
      </div>
    </div>
  );
}

export default function MubarikOsmanAbdiCV() {
  const [photo, setPhoto] = useState<string | null>(null);

  const handlePhotoUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setPhoto(URL.createObjectURL(file));
  };

  return (
    <main className="cv-app">
      <div className="toolbar no-print">
        <div className="toolbar-brand">
          <FileText size={18} />
          <span>CV Preview</span>
        </div>

        <div className="toolbar-actions">
          <label className="tool-button secondary">
            <UserRound size={15} />
            Change Photo
            <input type="file" accept="image/*" onChange={handlePhotoUpload} hidden />
          </label>
          <button className="tool-button primary" onClick={() => window.print()}>
            <Download size={15} />
            Save / Print PDF
          </button>
        </div>
      </div>

      <div className="cv-document">
        {/* PAGE 01 */}
        <section className="cv-page page-one">
          <header className="hero">
            <div className="hero-glow" />
            <div className="hero-content">
              <div className="identity">
                <div className="kicker">
                  <span className="kicker-dot" />
                  GENERAL & BANKING PROFESSIONAL
                </div>
                <h1>Mubarik Osman Abdi</h1>
                <p className="headline">
                  Technology • Operations • Banking • Digital Transformation
                </p>

                <div className="contact-grid">
                  <span><MapPin size={13} /> Hargeisa, Somaliland</span>
                  <span><Phone size={13} /> +252 63 3227084</span>
                  <span><Mail size={13} /> info@mubarikosman.com</span>
                  <span><Globe2 size={13} /> mubarikosman.com</span>
                  <span><ArrowUpRight size={13} /> linkedin.com/in/mubarik-osman-abdi</span>
                </div>
              </div>

              <label className="photo-frame">
                {photo ? (
                  <img src={photo} alt="Mubarik Osman Abdi" />
                ) : (
                  <div className="photo-empty">
                    <UserRound size={30} />
                    <span>Upload Photo</span>
                  </div>
                )}
                <input type="file" accept="image/*" onChange={handlePhotoUpload} hidden />
              </label>
            </div>

            <div className="hero-meta">
              <span>OPEN TO SUITABLE OPPORTUNITIES</span>
              <span>2026 CV</span>
            </div>
          </header>

          <div className="page-grid">
            <div className="main-column">
              <section className="section">
                <SectionTitle eyebrow="01" title="Professional Profile" icon={Sparkles} />
                <div className="profile-card">
                  <p>
                    Results-oriented Software Engineering and Digital Operations Professional with
                    <b> 5+ years of combined professional experience</b> across technology,
                    business operations, project coordination, systems analysis, digital
                    transformation, and service delivery. Experienced in translating
                    organizational requirements into practical technology solutions, coordinating
                    projects and stakeholders, improving workflows, and supporting reliable
                    digital operations.
                  </p>
                  <p>
                    Brings additional professional training in <b>commercial banking, digital
                    banking, fintech transformation, cybersecurity, and data analytics</b>,
                    creating a flexible profile for banking operations, customer service,
                    digital banking, business operations, IT, and technology-enabled roles.
                  </p>
                </div>
              </section>

              <section className="section">
                <SectionTitle eyebrow="02" title="Professional Experience" icon={BriefcaseBusiness} />
                {experiences.slice(0, 2).map((item) => (
                  <ExperienceCard key={item.role + item.company} item={item} />
                ))}
              </section>
            </div>

            <aside className="sidebar">
              <section className="side-card banking-card">
                <SectionTitle eyebrow="03" title="Banking Focus" icon={WalletCards} />
                <div className="tag-grid">
                  {bankingSkills.map((skill) => <Tag key={skill}>{skill}</Tag>)}
                </div>
              </section>

              <section className="side-card">
                <SectionTitle eyebrow="04" title="Education" icon={GraduationCap} />
                <div className="education-item">
                  <strong>Bachelor of Science in Software Engineering</strong>
                  <span>Golis University · 2023 – 2026</span>
                  <small>CGPA: 3.36 / 4.00</small>
                </div>
                <div className="education-item">
                  <strong>Diploma in Information & Communication Technology</strong>
                  <span>Tisqaad Computer College · 2021 – 2022</span>
                  <small>Cumulative GPA: 3.4</small>
                </div>
                <div className="education-item">
                  <strong>Somaliland Certificate of Secondary Education</strong>
                  <span>Hamdan Schools · 2018 – 2021</span>
                  <small>Overall Grade: C+</small>
                </div>
              </section>

              <section className="side-card">
                <SectionTitle eyebrow="05" title="Languages" icon={Globe2} />
                <div className="language-list">
                  <div><b>Somali</b><span>Native</span></div>
                  <div><b>English</b><span>Fluent</span></div>
                  <div><b>Arabic</b><span>Professional</span></div>
                </div>
              </section>
            </aside>
          </div>

          <footer className="page-footer">
            <span>MUBARIK OSMAN ABDI</span>
            <span>GENERAL & BANKING CV</span>
            <span>01 / 03</span>
          </footer>
        </section>

        {/* PAGE 02 */}
        <section className="cv-page">
          <div className="page-header">
            <div>
              <span>06 / EXPERIENCE</span>
              <h2>Experience, Projects & Professional Capability</h2>
            </div>
            <strong>MUBARIK OSMAN ABDI</strong>
          </div>

          <div className="page-grid">
            <div className="main-column">
              <section className="section">
                <SectionTitle eyebrow="06" title="Additional Professional Experience" icon={Workflow} />
                {experiences.slice(2).map((item) => (
                  <ExperienceCard key={item.role + item.company} item={item} />
                ))}
              </section>

              <section className="section">
                <SectionTitle eyebrow="07" title="Selected Professional Projects" icon={Building2} />
                <div className="project-grid">
                  {projects.slice(0, 4).map((project) => (
                    <article className="project-card" key={project.title}>
                      <div className="project-number">{String(projects.indexOf(project) + 1).padStart(2, "0")}</div>
                      <div>
                        <div className="project-label">{project.category}</div>
                        <h3>{project.title}</h3>
                        <p>{project.description}</p>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            </div>

            <aside className="sidebar">
              <section className="side-card">
                <SectionTitle eyebrow="08" title="Professional Strengths" icon={CheckCircle2} />
                <ul className="clean-list">
                  {strengths.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </section>

              <section className="side-card">
                <SectionTitle eyebrow="09" title="Technical Skills" icon={ShieldCheck} />
                <div className="tag-grid compact">
                  {technicalSkills.map((skill) => <Tag key={skill}>{skill}</Tag>)}
                </div>
              </section>

              <section className="side-card">
                <SectionTitle eyebrow="10" title="Business Capability" icon={Target} />
                <div className="mini-capability">
                  <span>Project Coordination</span>
                  <span>Requirements Analysis</span>
                  <span>Business Analysis</span>
                  <span>Process Improvement</span>
                  <span>Workflow Automation</span>
                  <span>Performance Reporting</span>
                  <span>Customer Relations</span>
                  <span>Business Development</span>
                </div>
              </section>
            </aside>
          </div>

          <footer className="page-footer">
            <span>MUBARIK OSMAN ABDI</span>
            <span>EXPERIENCE & PROJECTS</span>
            <span>02 / 03</span>
          </footer>
        </section>

        {/* PAGE 03 */}
        <section className="cv-page">
          <div className="page-header">
            <div>
              <span>11 / PROFESSIONAL VALUE</span>
              <h2>Education, Certifications & References</h2>
            </div>
            <strong>MUBARIK OSMAN ABDI</strong>
          </div>

          <div className="page-three-grid">
            <section className="section">
              <SectionTitle eyebrow="11" title="Banking & Professional Certifications" icon={Award} />
              <div className="cert-grid">
                {certifications.map((cert) => (
                  <article className="cert-card" key={cert.title}>
                    <div className="cert-top">
                      <div className="cert-icon"><Award size={14} /></div>
                      <span>{cert.year}</span>
                    </div>
                    <h3>{cert.title}</h3>
                    <strong>{cert.provider}</strong>
                    <p>{cert.description}</p>
                  </article>
                ))}
              </div>
            </section>

            <aside className="value-sidebar">
              <section className="side-card">
                <SectionTitle eyebrow="12" title="Professional Value" icon={Sparkles} />
                <div className="value-stack">
                  <div><b>Technology & Management</b><span>Combines formal software engineering knowledge with practical project coordination, operations, digital systems, and organizational technology.</span></div>
                  <div><b>Institutional Systems</b><span>Experienced in systems supporting workflows, administration, communication, service delivery, and information management.</span></div>
                  <div><b>Operational Improvement</b><span>Focused on structured digital solutions that improve coordination, productivity, consistency, and access to information.</span></div>
                  <div><b>Cross-Functional Capability</b><span>Works across technology, business operations, administration, customer service, project coordination, and stakeholder-facing environments.</span></div>
                  <div><b>Problem Solving</b><span>Uses analytical thinking and practical technical knowledge to understand challenges, define requirements, coordinate solutions, and support implementation.</span></div>
                </div>
              </section>
            </aside>
          </div>

          <section className="section projects-wide">
            <SectionTitle eyebrow="13" title="Selected Projects — Finance, ERP & Digital Services" icon={BriefcaseBusiness} />
            <div className="project-grid wide">
              {projects.slice(4).map((project) => (
                <article className="project-card" key={project.title}>
                  <div className="project-number">{String(projects.indexOf(project) + 1).padStart(2, "0")}</div>
                  <div>
                    <div className="project-label">{project.category}</div>
                    <h3>{project.title}</h3>
                    <p>{project.description}</p>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <div className="bottom-panels">
            <section className="bottom-panel">
              <SectionTitle eyebrow="14" title="Professional Focus" icon={Target} />
              <div className="focus-tags">
                <Tag>Project Management</Tag>
                <Tag>Digital Transformation</Tag>
                <Tag>Public Sector Technology</Tag>
                <Tag>Institutional Operations</Tag>
                <Tag>Information Systems</Tag>
                <Tag>Technology-Enabled Service Delivery</Tag>
              </div>
            </section>

            <section className="bottom-panel">
              <SectionTitle eyebrow="15" title="Professional References" icon={UserRound} />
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
                <Reference
                  name="Mohamed Ahmed Guleid"
                  position="Professional Reference"
                  organization="Contact details available upon request"
                />
              </div>
            </section>
          </div>

          <section className="closing-statement">
            <div className="closing-icon"><Sparkles size={17} /></div>
            <div>
              <span>CAREER TARGET</span>
              <p>
                Open to suitable opportunities across banking operations, customer service, branch
                support, digital banking, business operations, IT/digital services, administration,
                and technology-enabled roles. The CV is intentionally role-flexible for general
                applications where the exact vacancy title is not yet known.
              </p>
            </div>
          </section>

          <footer className="page-footer">
            <span>MUBARIK OSMAN ABDI</span>
            <span>EDUCATION, VALUE & REFERENCES</span>
            <span>03 / 03</span>
          </footer>
        </section>
      </div>
    </main>
  );
}
