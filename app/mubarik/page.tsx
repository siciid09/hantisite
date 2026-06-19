import React from 'react';
import ServiceShowcase  from '../components/ServiceShowcase.tsx';
import type { Metadata } from 'next';

// 1. UNIQUE SEO METADATA
// No duplication with the homepage. We rank for a new set of elite terms.
export const metadata: Metadata = {
  title: 'Elite Full-Stack Architect & Top UI/UX Designer | Hargeisa',
  description: 'Hire Mubarik Osman Abdi, the premier SaaS developer in East Africa and top Hargeisa UI/UX designer. Delivering expert Flutter engineering and Next.js architecture.',
  keywords: [
    'Elite Full-Stack Architect Somalia',
    'Top Hargeisa UI/UX Designer',
    'Premier SaaS Developer East Africa',
    'Expert Flutter Engineer',
    'Enterprise Next.js Solutions',
    'Somali SaaS Architect',
    'Hiigsi Technology Founder',
    'Forex risk management systems developer',
    'Automated financial intelligence developer'
  ],
  openGraph: {
    title: 'Mubarik Osman | Premier SaaS Developer & UI/UX Architect',
    description: 'Expert cross-platform development and elite UI/UX design. Transforming complex ideas into scalable digital ecosystems.',
    url: 'https://mubarikosman.com/services',
    siteName: 'Mubarik Osman Abdi Portfolio',
    locale: 'en_US',
    type: 'website',
  },
};

// 2. THE UI (Server Component)
export default function ServicesPage() {
  return (
    <div className="min-h-screen bg-[#050505] text-neutral-50 font-sans antialiased selection:bg-purple-500 selection:text-white relative overflow-hidden">
      
      {/* Unique Ambient Background for the Services Page */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-[0%] right-[10%] w-[50%] h-[50%] rounded-full bg-purple-900/10 blur-[150px]" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-900/10 blur-[150px]" />
      </div>

      <main className="relative z-10 max-w-7xl mx-auto px-6 py-24 lg:px-8">
        
        {/* Page Header */}
        <section className="mb-20">
          <div className="inline-flex items-center rounded-full border border-purple-500/30 bg-purple-500/10 px-4 py-1.5 text-sm font-medium text-purple-300 backdrop-blur-md mb-8 shadow-[0_0_20px_rgba(168,85,247,0.15)]">
            Technical Expertise
          </div>
          
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tighter mb-8 text-white">
            Elite Full-Stack <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-indigo-400">Architecture</span>
          </h1>
          
          <p className="max-w-3xl text-xl text-neutral-400 leading-relaxed">
            As the <strong className="text-white font-semibold">top Hargeisa UI/UX designer</strong> and a <strong className="text-white font-semibold">premier SaaS developer</strong>, I don't just write code. I architect scalable ecosystems that drive business intelligence and user engagement.
          </p>
        </section>

        {/* Services Showcase */}
        <section className="space-y-8">
          
          <ServiceShowcase 
            highlight="Design & Experience"
            title="Awwwards-Level UI/UX"
            description="Crafting high-end, modern interfaces that captivate. From glassmorphism to dark mode and interactive 3D elements, I design user experiences that are as intuitive as they are visually striking."
            capabilities={['User Journey Mapping', 'Glassmorphism Aesthetics', 'Interactive Prototyping', 'Design Systems']}
          />

          <ServiceShowcase 
            highlight="Web Ecosystems"
            title="Enterprise Next.js Solutions"
            description="Building lightning-fast, highly scalable web applications. Utilizing the Next.js App Router and Tailwind CSS to deliver SEO-optimized platforms that perform flawlessly under heavy traffic."
            capabilities={['React & Next.js 14+', 'Tailwind CSS', 'SEO Optimization', 'API Integration']}
          />

          <ServiceShowcase 
            highlight="Cross-Platform"
            title="Expert Flutter Engineering"
            description="Developing seamless native experiences for both iOS and Android from a single codebase. Delivering smooth animations, complex state management, and real-time backend integrations."
            capabilities={['iOS & Android Apps', 'Complex State Management', 'Firebase Realtime DB', 'Native Performance']}
          />

          <ServiceShowcase 
            highlight="Business Logic"
            title="SaaS & Financial Systems"
            description="Architecting sophisticated backend logic for modern businesses. From automated Profit and Loss (PnL) reporting for SMEs to rigorous Forex trading risk management systems."
            capabilities={['Subscription Models', 'Automated PnL Reporting', 'Risk Management Algorithms', 'PostgreSQL / Node.js']}
          />

        </section>

        {/* Call to Action */}
        <section className="mt-32 text-center border-t border-white/5 pt-20">
          <h2 className="text-3xl md:text-4xl font-bold mb-8 text-white">Ready to build something extraordinary?</h2>
          <a href="mailto:contact@mubarikosman.com" className="inline-block rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 px-10 py-5 text-lg font-bold text-white shadow-[0_0_40px_rgba(168,85,247,0.3)] hover:scale-105 transition-all duration-300">
            Start Your Project
          </a>
        </section>

      </main>
    </div>
  );
}