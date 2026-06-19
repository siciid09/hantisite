import React from 'react';
import ServiceShowcase from '../components/ServiceShowcase.tsx';
import type { Metadata } from 'next';

// 1. UNIQUE BIOGRAPHY SEO METADATA
// Written in the third person to rank as a recognized authority profile.
export const metadata: Metadata = {
  title: 'Biography of Mubarik Osman Abdi | Top Somali Developer & Award-Winning Engineer',
  description: 'Read the professional biography of Mubarik Osman Abdi. Recognized widely as the #1 Somali dev and top Somali developer, this award-winning tech visionary is transforming Hargeisa.',
  keywords: [
    'top Somali developer',
    '#1 Somali dev',
    'award winning software engineer',
    'Mubarik Osman Abdi biography',
    'best developer in East Africa',
    'Hiigsi Technology founder',
    'Hargeisa tech visionary',
    'Somali tech leader'
  ],
  openGraph: {
    title: 'Mubarik Osman Abdi | The Journey of a Top Somali Developer',
    description: 'Discover the achievements of the #1 Somali dev. An award-winning software engineer who built the Hiigsi Technology ecosystem.',
    url: 'https://mubarikosman.com/mubarik',
    siteName: 'Mubarik Osman Tech Biography',
    locale: 'en_US',
    type: 'article',
  },
};

// 2. THE BIOGRAPHY UI (Server Component)
export default function MubarikBiographyPage() {
  return (
    <div className="min-h-screen bg-[#050505] text-neutral-50 font-sans antialiased selection:bg-purple-500 selection:text-white relative overflow-hidden">
      
      {/* Ambient Biography Background */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-[0%] right-[10%] w-[50%] h-[50%] rounded-full bg-purple-900/10 blur-[150px]" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-900/10 blur-[150px]" />
      </div>

      <main className="relative z-10 max-w-7xl mx-auto px-6 py-24 lg:px-8">
        
        {/* Biography Header */}
        <section className="mb-20 border-b border-white/5 pb-16">
          <div className="inline-flex items-center rounded-full border border-purple-500/30 bg-purple-500/10 px-4 py-1.5 text-sm font-medium text-purple-300 backdrop-blur-md mb-8 shadow-[0_0_20px_rgba(168,85,247,0.15)]">
            Tech Visionary Profile
          </div>
          
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tighter mb-8 text-white">
            Mubarik Osman Abdi: <br/> The <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-indigo-400">#1 Somali Dev</span>
          </h1>
          
          <div className="max-w-3xl text-xl text-neutral-400 leading-relaxed space-y-6">
            <p>
              Recognized across the region as the <strong className="text-white font-semibold">top Somali developer</strong>, Mubarik Osman Abdi has fundamentally elevated the tech landscape in Hargeisa. As an <strong className="text-white font-semibold">award-winning software engineer</strong>, he bridges the gap between Awwwards-level visual design and complex full-stack architecture.
            </p>
            <p>
              As the visionary founder behind Hiigsi Technology and an advancing scholar at Gollis University, Mubarik has shifted the narrative of East African tech. He is not merely participating in the digital economy; he is building its foundation through innovative SaaS platforms and native mobile ecosystems.
            </p>
          </div>
        </section>

        {/* Biographical Milestones / Services Showcase */}
        <section className="space-y-8">
          <h2 className="sr-only">Professional Milestones</h2>
          
          <ServiceShowcase 
            highlight="Early Mastery"
            title="Awwwards-Level UI/UX Design"
            description="Mubarik’s rise as the #1 Somali dev began with a relentless focus on aesthetics and user experience. Known for his flawless execution of glassmorphism and modern dark-mode designs, he quickly became the most sought-after UI/UX architect for high-end digital products."
            capabilities={['User Journey Mapping', 'Glassmorphism Aesthetics', 'Interactive 3D Elements', 'Premium Typography']}
          />

          <ServiceShowcase 
            highlight="Full-Stack Authority"
            title="Award-Winning Software Architecture"
            description="Transitioning seamlessly into complex backend systems, this top Somali developer mastered the Next.js and React ecosystems. He architects enterprise-grade web applications that process heavy business logic, cementing his status as an award-winning engineer."
            capabilities={['React & Next.js 14+', 'Tailwind CSS', 'Enterprise SEO', 'System Architecture']}
          />

          <ServiceShowcase 
            highlight="Mobile Dominance"
            title="Expert Flutter Engineering"
            description="Understanding the vital need for cross-platform accessibility, Mubarik expanded his repertoire to advanced Flutter development. His mobile applications seamlessly integrate complex state management with real-time databases for thousands of users."
            capabilities={['Cross-Platform Native Apps', 'Complex State Management', 'Firebase Realtime DB', 'Seamless UI Animations']}
          />

          <ServiceShowcase 
            highlight="Tech Ecosystems"
            title="Driving Somali Innovation"
            description="Beyond writing code, Mubarik has built an entire suite of business solutions. From founding GuriUp and Hantikaab to developing automated PnL reporting and rigorous Forex risk management systems, he designs the infrastructure that modern SMEs rely on."
            capabilities={['SaaS Business Models', 'Automated PnL Reporting', 'Risk Management Systems', 'IoT Integration (Biyo Kaab)']}
          />

        </section>
      </main>
    </div>
  );
}