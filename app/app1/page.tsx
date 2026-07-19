import React from 'react';
import { 
  MapPin, Phone, Mail, Globe, Linkedin, 
  Briefcase, Code, BrainCircuit, GraduationCap, Award, CheckCircle2 
} from 'lucide-react'; // Make sure to npm install lucide-react, or replace with SVG icons

export default function ModernCV() {
  return (
    <div className="min-h-screen bg-[#060a14] text-slate-300 font-sans p-4 sm:p-8 md:p-16 selection:bg-cyan-500/30">
      <div className="max-w-6xl mx-auto space-y-12">
        
        {/* --- Header Section --- */}
        <header className="border-b border-slate-800 pb-10">
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-extrabold text-white tracking-tight mb-4">
            MUBARIK OSMAN ABDI
          </h1>
          <h2 className="text-xl md:text-2xl text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500 font-bold mb-6">
            AI Automation Engineer | Full Stack Software Engineer | SaaS Founder
          </h2>
          
          <div className="flex flex-wrap gap-4 text-sm text-slate-400 font-medium">
            <span className="flex items-center gap-2 px-3 py-1.5 bg-slate-900 rounded-lg border border-slate-800">
              <MapPin className="w-4 h-4 text-cyan-500" /> Hargeisa, Somaliland
            </span>
            <span className="flex items-center gap-2 px-3 py-1.5 bg-slate-900 rounded-lg border border-slate-800">
              <Phone className="w-4 h-4 text-cyan-500" /> +252 65 3227084
            </span>
            <span className="flex items-center gap-2 px-3 py-1.5 bg-slate-900 rounded-lg border border-slate-800">
              <Mail className="w-4 h-4 text-cyan-500" /> zamaier372@gmail.com
            </span>
            <a href="https://mubarikosman.com" target="_blank" rel="noreferrer" className="flex items-center gap-2 px-3 py-1.5 bg-slate-900 rounded-lg border border-slate-800 hover:border-cyan-500 hover:text-cyan-400 transition">
              <Globe className="w-4 h-4 text-cyan-500" /> mubarikosman.com
            </a>
            <a href="https://linkedin.com/in/mubarik-osman-abdi" target="_blank" rel="noreferrer" className="flex items-center gap-2 px-3 py-1.5 bg-slate-900 rounded-lg border border-slate-800 hover:border-cyan-500 hover:text-cyan-400 transition">
              <Linkedin className="w-4 h-4 text-cyan-500" /> LinkedIn
            </a>
          </div>
        </header>

        {/* --- Profile Summary --- */}
        <section className="bg-slate-900/50 p-6 md:p-8 rounded-2xl border border-slate-800/80">
          <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <BrainCircuit className="w-6 h-6 text-cyan-500" /> Professional Profile
          </h3>
          <p className="text-slate-400 leading-relaxed text-base md:text-lg">
            Innovative AI Automation Engineer and Full Stack Software Engineer with over 3 years of experience designing and developing AI-powered applications, cloud platforms, SaaS products, ERP systems, and intelligent automation solutions. Passionate about transforming business processes through artificial intelligence, workflow automation, scalable cloud architecture, and modern software engineering. 
            <br /><br />
            Founder and Lead Developer of multiple technology platforms including HantiKaab ERP, GuriUp, and ArdayCaawiye AI. Proven ability to design AI agents, automation workflows, REST APIs, enterprise web platforms, and secure databases while delivering exceptional, scalable user experiences.
          </p>
        </section>

        {/* --- Main Content Grid --- */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          
          {/* Left Column: Experience & Projects */}
          <div className="lg:col-span-2 space-y-12">
            
            {/* Experience */}
            <section>
              <h3 className="text-2xl font-bold text-white mb-8 flex items-center gap-3">
                <Briefcase className="w-6 h-6 text-cyan-500" /> Professional Experience
              </h3>
              
              <div className="space-y-10 border-l border-slate-800 ml-3">
                
                {/* HantiKaab Experience */}
                <div className="relative pl-8 group">
                  <div className="absolute w-4 h-4 bg-slate-900 border-2 border-cyan-500 rounded-full -left-[8.5px] top-1.5 group-hover:bg-cyan-500 transition-colors duration-300"></div>
                  <div className="flex flex-col md:flex-row md:justify-between md:items-start mb-2">
                    <div>
                      <h4 className="text-xl font-bold text-white">Founder & Lead Software Engineer</h4>
                      <p className="text-cyan-400 font-medium">HantiKaab ERP</p>
                    </div>
                    <span className="text-slate-500 text-sm mt-1 md:mt-0 bg-slate-900 px-3 py-1 rounded-full border border-slate-800">2023 – Present</span>
                  </div>
                  <p className="text-slate-400 text-sm mb-4">
                    Designed and developed HantiKaab, a cloud-based ERP platform helping businesses digitize operations and manage daily activities efficiently.
                  </p>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-slate-400">
                    {["Designed complete ERP architecture", "Developed Sales & Inventory Management", "Built Business Analytics Dashboard", "Implemented Financial & Expense Tracking", "Created Customer Management (CRM)", "Integrated Secure Authentication", "Optimized Database Performance", "Automated Business Workflows"].map((task, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-cyan-600 shrink-0 mt-0.5" /> {task}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Freelance Experience */}
                <div className="relative pl-8 group">
                  <div className="absolute w-4 h-4 bg-slate-900 border-2 border-cyan-500 rounded-full -left-[8.5px] top-1.5 group-hover:bg-cyan-500 transition-colors duration-300"></div>
                  <div className="flex flex-col md:flex-row md:justify-between md:items-start mb-2">
                    <div>
                      <h4 className="text-xl font-bold text-white">AI Automation Engineer & Full Stack Dev</h4>
                      <p className="text-cyan-400 font-medium">Freelance / Self Employed</p>
                    </div>
                    <span className="text-slate-500 text-sm mt-1 md:mt-0 bg-slate-900 px-3 py-1 rounded-full border border-slate-800">2022 – Present</span>
                  </div>
                  <p className="text-slate-400 text-sm mb-4">
                    Designed AI-powered applications, automation systems, ERP platforms, business dashboards, websites, and cloud solutions for startups.
                  </p>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-slate-400">
                    {["AI Workflow & Agent Development", "Flutter Mobile & Next.js Apps", "Firebase & Cloud Deployments", "REST API Integrations", "Database & UI/UX Design", "Enterprise Business Automation"].map((task, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-cyan-600 shrink-0 mt-0.5" /> {task}
                      </li>
                    ))}
                  </ul>
                </div>

              </div>
            </section>

            {/* Featured Projects */}
            <section>
              <h3 className="text-2xl font-bold text-white mb-8 flex items-center gap-3">
                <Code className="w-6 h-6 text-cyan-500" /> Featured Platforms
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* GuriUp */}
                <div className="bg-slate-900/40 p-6 rounded-xl border border-slate-800 hover:border-cyan-500/50 transition-all">
                  <h4 className="text-lg font-bold text-white mb-1">GuriUp</h4>
                  <p className="text-cyan-400 text-sm mb-3">AI Real Estate & Hospitality</p>
                  <p className="text-slate-400 text-sm mb-4 leading-relaxed">
                    AI-powered real estate and hospitality platform connecting buyers, sellers, landlords, hotels, and travelers across the Horn of Africa. Features AI property valuation, escrow payments, and smart search.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {["Flutter", "Firebase", "Next.js", "AI Services", "Google Maps"].map(tech => (
                      <span key={tech} className="text-xs bg-slate-800 text-slate-300 px-2 py-1 rounded-md">{tech}</span>
                    ))}
                  </div>
                </div>

                {/* ArdayCaawiye */}
                <div className="bg-slate-900/40 p-6 rounded-xl border border-slate-800 hover:border-cyan-500/50 transition-all">
                  <h4 className="text-lg font-bold text-white mb-1">ArdayCaawiye AI</h4>
                  <p className="text-cyan-400 text-sm mb-3">Intelligent EdTech Platform</p>
                  <p className="text-slate-400 text-sm mb-4 leading-relaxed">
                    AI-powered educational platform helping Somali students prepare for exams. Features include an AI Study Assistant, smart quiz systems, learning analytics, and personalized AI recommendations.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {["Flutter", "React", "Next.js", "AI APIs", "Cloud Storage"].map(tech => (
                      <span key={tech} className="text-xs bg-slate-800 text-slate-300 px-2 py-1 rounded-md">{tech}</span>
                    ))}
                  </div>
                </div>

              </div>
            </section>
            
            {/* Why Hire Me */}
            <section className="bg-gradient-to-br from-cyan-950/40 to-blue-900/20 p-6 md:p-8 rounded-2xl border border-cyan-900/30">
              <h3 className="text-xl font-bold text-white mb-4">Why Hire Me?</h3>
              <ul className="space-y-3 text-slate-300 text-sm">
                <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-cyan-500 shrink-0" /> Built multiple real-world SaaS platforms from the ground up.</li>
                <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-cyan-500 shrink-0" /> Strong experience in AI automation, intelligent workflows, and business software.</li>
                <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-cyan-500 shrink-0" /> Skilled across frontend, backend, cloud, databases, and AI integration.</li>
                <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-cyan-500 shrink-0" /> Proven ability to deliver scalable, secure, and user-focused software solutions.</li>
              </ul>
            </section>
          </div>

          {/* Right Column: Skills, Education, Certs */}
          <div className="space-y-10 lg:pl-6">
            
            {/* Core Competencies */}
            <section>
              <h3 className="text-lg font-bold text-white mb-5 uppercase tracking-wider text-sm border-b border-slate-800 pb-2">Core Competencies</h3>
              <div className="flex flex-wrap gap-2">
                {["AI Automation", "Prompt Engineering", "AI Agents", "Workflow Automation", "Full Stack Dev", "SaaS Platforms", "System Architecture", "Cloud Computing"].map((skill) => (
                  <span key={skill} className="px-3 py-1.5 bg-cyan-950/30 text-cyan-400 rounded-md text-sm border border-cyan-900/50">
                    {skill}
                  </span>
                ))}
              </div>
            </section>

            {/* Technical Stack */}
            <section>
              <h3 className="text-lg font-bold text-white mb-5 uppercase tracking-wider text-sm border-b border-slate-800 pb-2">Technical Stack</h3>
              <div className="space-y-4">
                <div>
                  <p className="text-slate-500 text-xs mb-2 uppercase tracking-widest">Frontend / Mobile</p>
                  <div className="flex flex-wrap gap-2">
                    {["Flutter", "Dart", "React", "Next.js", "TypeScript", "Tailwind CSS"].map((tech) => (
                      <span key={tech} className="px-2 py-1 bg-slate-800 text-slate-300 rounded text-xs">{tech}</span>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-slate-500 text-xs mb-2 uppercase tracking-widest">Backend / Cloud</p>
                  <div className="flex flex-wrap gap-2">
                    {["Python", "Node.js", "PHP", "Firebase", "PostgreSQL", "MySQL", "REST APIs"].map((tech) => (
                      <span key={tech} className="px-2 py-1 bg-slate-800 text-slate-300 rounded text-xs">{tech}</span>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-slate-500 text-xs mb-2 uppercase tracking-widest">Tools</p>
                  <div className="flex flex-wrap gap-2">
                    {["Git", "GitHub", "VS Code", "Postman", "Figma", "Android Studio"].map((tech) => (
                      <span key={tech} className="px-2 py-1 bg-slate-800 text-slate-300 rounded text-xs">{tech}</span>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* Certifications */}
            <section>
              <h3 className="text-lg font-bold text-white mb-5 uppercase tracking-wider text-sm border-b border-slate-800 pb-2 flex items-center gap-2">
                <Award className="w-4 h-4" /> Certifications
              </h3>
              <ul className="space-y-3">
                {[
                  "Microsoft IT Support Professional", 
                  "Google Cybersecurity Professional", 
                  "Google Digital Marketing & E-Commerce"
                ].map((cert, i) => (
                  <li key={i} className="flex items-start gap-3 text-slate-400 text-sm bg-slate-900/30 p-3 rounded-lg border border-slate-800/60 leading-tight">
                    <Award className="w-4 h-4 text-cyan-500 shrink-0 mt-0.5" /> {cert}
                  </li>
                ))}
              </ul>
            </section>

            {/* Education */}
            <section>
              <h3 className="text-lg font-bold text-white mb-5 uppercase tracking-wider text-sm border-b border-slate-800 pb-2 flex items-center gap-2">
                <GraduationCap className="w-4 h-4" /> Education
              </h3>
              <div className="space-y-4">
                <div className="relative pl-4 border-l-2 border-slate-800">
                  <div className="absolute w-2 h-2 bg-cyan-500 rounded-full -left-[5px] top-1.5"></div>
                  <h4 className="font-bold text-white text-sm">Bachelor of Software Engineering</h4>
                  <p className="text-cyan-400 text-xs mt-0.5">Golis University (2022 – Present)</p>
                </div>
                <div className="relative pl-4 border-l-2 border-slate-800">
                  <div className="absolute w-2 h-2 bg-slate-600 rounded-full -left-[5px] top-1.5"></div>
                  <h4 className="font-bold text-white text-sm">Dip. IT & Computer Science</h4>
                  <p className="text-slate-400 text-xs mt-0.5">Tisqaad College (2020 – 2022)</p>
                </div>
                <div className="relative pl-4 border-l-2 border-slate-800">
                  <div className="absolute w-2 h-2 bg-slate-600 rounded-full -left-[5px] top-1.5"></div>
                  <h4 className="font-bold text-white text-sm">High School Certificate</h4>
                  <p className="text-slate-400 text-xs mt-0.5">Hamdan High School (2019 – 2022)</p>
                </div>
              </div>
            </section>

            {/* Languages */}
            <section>
              <h3 className="text-lg font-bold text-white mb-4 uppercase tracking-wider text-sm border-b border-slate-800 pb-2">Languages</h3>
              <div className="flex gap-4 text-sm">
                <div>
                  <span className="block text-white">Somali</span>
                  <span className="text-slate-500 text-xs">Native</span>
                </div>
                <div>
                  <span className="block text-white">English</span>
                  <span className="text-slate-500 text-xs">Fluent</span>
                </div>
                <div>
                  <span className="block text-white">Arabic</span>
                  <span className="text-slate-500 text-xs">Fluent</span>
                </div>
              </div>
            </section>

          </div>
        </div>
      </div>
    </div>
  );
}