"use client";

import React from 'react';

/**
 * FIXED BLANK SCREEN ISSUE:
 * Added `"use client";` to prevent Next.js 15 App Router Server Component crashes (which cause white screens).
 * Switched to the "SVG Strut" layout technique. This guarantees the container is perfectly propped open to 
 * the 800x1130 aspect ratio across all browsers and PDF renderers, completely eliminating zero-height collapse bugs.
 * 
 * SHAPE UPDATE (v2):
 * 1. Top Right: Replaced the pointed "V" join with a control point tucked in tight against the arc's own
 *    tangent, so the flat header edge rolls into the circular cutout as one continuous "U / cup" curve
 *    instead of meeting the arc at a sharp corner.
 * 2. Bottom Left: Widened and rounded the "Apple Bottom" curve — it now swells out further from the frame
 *    edge before rounding back in, matching the thicker, plumper silhouette in the reference instead of the
 *    thin sliver it was tapering into before.
 */

export default function PerfectResumeRecreation() {
  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        maxWidth: '800px',
        margin: '0 auto',
        backgroundColor: '#FFFFFF',
        fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif',
        overflow: 'hidden',
        boxShadow: '0 4px 24px rgba(0,0,0,0.12)',
        // Enables container queries for flawless text scaling
        containerType: 'inline-size', 
      }}
    >
      {/* 
        SVG STRUT (Background Layer)
        Using an inline SVG with a viewBox automatically forces the exact A4 proportions (800x1130).
        It never collapses, solving the white screen issue.
      */}
      <svg
        viewBox="0 0 800 1130"
        style={{
          display: 'block',
          width: '100%',
          height: 'auto',
        }}
      >
        <defs>
          <linearGradient id="avatarGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#43A6F2" />
            <stop offset="100%" stopColor="#2582CA" />
          </linearGradient>
        </defs>

        {/* Outer Continuous Teal Frame Line */}
        <rect
          x="25"
          y="25"
          width="750"
          height="1080"
          fill="none"
          stroke="#115E77"
          strokeWidth="2.5"
        />

        {/* 
          SHAPE MAPPING (v2 — smooth cup top / thick apple-bottom base)
          - C 385 25, 175 68, 182 71 -> Top edge rolls down into the ring with the control point pulled in
            tight to the arc's own tangent direction, so there's no visible kink where they join — reads as
            one continuous "U / cup" curve instead of a pointed "V".
          - A 95 95 0 1 1 92 226 -> Concentric circular cutout around the avatar (20px ring gap), now starting
            further round the top of the circle so more of the ring hugs the ball before it opens up.
          - C 145 300, 175 460, 25 540 -> The thick "Apple Bottom": swells outward well past the old path
            before rounding back to meet the left frame edge, giving a plumper, rounder base.
        */}
        <path
          d="
            M 25 25 
            L 420 25 
            C 385 25, 175 68, 182 71 
            A 95 95 0 1 1 92 226 
            C 145 300, 175 460, 25 540 
            Z
          "
          fill="#115E77"
        />

        {/* Avatar Area (Perfectly centered in the 95px cutout) */}
        <circle cx="165" cy="165" r="75" fill="url(#avatarGradient)" />

        {/* Horizontal Dotted Line Divider (Under Title) */}
        <circle cx="310" cy="290" r="4.5" fill="#115E77" />
        <line
          x1="320"
          y1="290"
          x2="740"
          y2="290"
          stroke="#999999"
          strokeWidth="1.5"
          strokeDasharray="5 5"
        />
        <circle cx="750" cy="290" r="4.5" fill="#115E77" />

        {/* Vertical Dotted Line Divider (Between Columns) */}
        <circle cx="430" cy="370" r="4.5" fill="#115E77" />
        <line
          x1="430"
          y1="380"
          x2="430"
          y2="1080"
          stroke="#999999"
          strokeWidth="1.5"
          strokeDasharray="5 5"
        />
      </svg>

      {/* 
        CONTENT LAYER (HTML)
        Positioned absolutely over the SVG strut. Uses percentages for position 
        and `cqw` for font-size so it scales perfectly with the parent.
      */}
      <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 10 }}>
        
        {/* HEADER: Left Title Area */}
        <div style={{ position: 'absolute', top: '9.5%', left: '40%' }}>
          <h1 style={{ color: '#115E77', fontSize: '5.5cqw', fontWeight: 600, margin: 0, lineHeight: 1.1, letterSpacing: '-0.01em' }}>
            DHAN<br />THAPA
          </h1>
          <h2 style={{ color: '#555555', fontSize: '1.7cqw', fontWeight: 600, margin: '0.8cqw 0 0 0.2cqw', letterSpacing: '0.05em' }}>
            GRAPHIC DESIGNER
          </h2>
        </div>

        {/* HEADER: Right Contact Info List */}
        <div style={{ position: 'absolute', top: '7.5%', right: '5.5%', display: 'flex', flexDirection: 'column', gap: '0.8cqw', alignItems: 'flex-end' }}>
          <ContactItem text="Your address here" icon={<><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></>} />
          <ContactItem text="1234578,1990" icon={<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />} />
          <ContactItem text="yourmailnamehere.com" icon={<><rect x="2" y="4" width="20" height="16" rx="2" /><path d="M22 6l-10 7L2 6" /></>} />
          <ContactItem text="urname websitehere.com" icon={<><circle cx="12" cy="12" r="10" /><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" /></>} />
          <ContactItem text="youremailaddress@mail.com" icon={<><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" /><path d="M22 6l-10 7L2 6" /></>} />
        </div>

        {/* LEFT COLUMN */}
        <div style={{ position: 'absolute', top: '39%', left: '7%', width: '42%' }}>
          
          {/* Section: About me */}
          <SectionHeader title="About me" hasLine={true} icon={<><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></>} />
          <p style={bodyTextStyle}>
            Lorem ipsum dolor sit amet, consectetur adipisicing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam.
          </p>
          <p style={{ ...bodyTextStyle, marginTop: '2.5cqw' }}>
            My name is Dhan Thapa and I was born on 12th February 1990 in Sydney, Australia. Currently residing in Melbourne, I have over 10 years of experience working in the field of graphic design with expertise in branding, print design, and UI/UX design. Passionate about creating visually appealing designs that communicate ideas effectively.
          </p>

          {/* Section: Other Libes */}
          <h3 style={{ color: '#115E77', fontSize: '2.3cqw', fontWeight: 600, margin: '4cqw 0 1.5cqw 0', letterSpacing: '-0.01em' }}>Other Libes</h3>
          <p style={bodyTextStyle}>
            I enjoy drawing, reading novels, exploring different cultures and traveling to new places to experience the world from various perspectives.
          </p>

          {/* Section: Personal Skills */}
          <div style={{ marginTop: '4cqw' }}>
            <SectionHeader title="Personal Skills" hasLine={true} icon={<><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" /></>} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1cqw', paddingLeft: '1cqw' }}>
              <SkillItem text="Flexibility" />
              <SkillItem text="Creativity" />
            </div>
          </div>

          {/* Section: Professional Skills */}
          <div style={{ marginTop: '4cqw' }}>
            <SectionHeader title="Professional Skills" hasLine={true} icon={<><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M21 12H3" /><path d="M12 21V3" /></>} />
          </div>

        </div>

        {/* RIGHT COLUMN */}
        <div style={{ position: 'absolute', top: '39%', left: '57%', width: '36%' }}>
          
          {/* Section: Work Summary */}
          <SectionHeader title="Work Summary" hasLine={false} icon={<><rect x="2" y="7" width="20" height="14" rx="2" /><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" /></>} />
          
          <JobItem 
            title="Web & Graphic Designer" 
            company="PT. Tech Creative"
            description="-Collaborated with the marketing team to create visual content for social media campaigns and promotions" 
          />
          <JobItem 
            title="Lead UI/UX Designer" 
            description="-Lead the team of UI/UX designers in creating user-centered designs for web and mobile applications" 
          />
          <JobItem 
            title="Layout Design" 
            description="-Layouted magazine for Brand Guid Starp reviews per quarter" 
          />

          {/* Section: Education */}
          <div style={{ marginTop: '4cqw' }}>
            <SectionHeader title="Education" hasLine={true} icon={<><path d="M22 10v6M2 10l10-5 10 5-10 5z" /><path d="M6 12v5c3 3 9 3 12 0v-5" /></>} />
            
            <JobItem 
              title="Advance DHI & Creative Designing" 
              company="Institute of Technology"
            />
            <JobItem 
              title="Excellence in Creativity Design" 
              company="Graduated with distinction in graphic design and branding."
            />
          </div>

        </div>

      </div>
    </div>
  );
}

// Fixed-ratio micro-components for exact typography scaling
const bodyTextStyle = {
  color: '#333333',
  fontSize: '1.45cqw',
  lineHeight: 1.6,
  margin: 0,
  fontWeight: 400,
};

function ContactItem({ text, icon }: { text: string; icon: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '1cqw' }}>
      <span style={{ color: '#444444', fontSize: '1.1cqw', fontWeight: 500, letterSpacing: '0.02em' }}>
        {text}
      </span>
      <div style={{ width: '2cqw', height: '2cqw', backgroundColor: '#115E77', borderRadius: '2px', display: 'flex', justifyContent: 'center', alignItems: 'center', flexShrink: 0 }}>
        <svg viewBox="0 0 24 24" style={{ width: '1.2cqw', height: '1.2cqw', fill: 'none', stroke: '#FFFFFF', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' }}>
          {icon}
        </svg>
      </div>
    </div>
  );
}

function SectionHeader({ title, hasLine, icon }: { title: string; hasLine: boolean; icon: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', marginBottom: '2.5cqw' }}>
      <h3 style={{ color: '#115E77', fontSize: '2.3cqw', fontWeight: 600, margin: 0, whiteSpace: 'nowrap', letterSpacing: '-0.01em' }}>
        {title}
      </h3>
      
      {hasLine ? (
        <div style={{ flexGrow: 1, height: '2px', backgroundColor: '#115E77', margin: '0 1.5cqw' }} />
      ) : (
        <div style={{ flexGrow: 1 }} />
      )}
      
      <div style={{ width: '3.2cqw', height: '3.2cqw', backgroundColor: '#115E77', transform: 'rotate(45deg)', display: 'flex', justifyContent: 'center', alignItems: 'center', flexShrink: 0, marginLeft: hasLine ? 0 : '1.5cqw' }}>
        <svg viewBox="0 0 24 24" style={{ transform: 'rotate(-45deg)', width: '1.8cqw', height: '1.8cqw', fill: 'none', stroke: '#FFFFFF', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' }}>
          {icon}
        </svg>
      </div>
    </div>
  );
}

function SkillItem({ text }: { text: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.8cqw' }}>
      <svg viewBox="0 0 24 24" style={{ width: '1.2cqw', height: '1.2cqw', fill: 'none', stroke: '#115E77', strokeWidth: 3, strokeLinecap: 'round', strokeLinejoin: 'round' }}>
        <polyline points="9 18 15 12 9 6" />
      </svg>
      <span style={{ color: '#222222', fontSize: '1.5cqw', fontWeight: 500 }}>
        {text}
      </span>
    </div>
  );
}

function JobItem({ title, company, description }: { title: string; company?: string; description?: string }) {
  return (
    <div style={{ marginBottom: '2.5cqw' }}>
      <h4 style={{ color: '#111111', fontSize: '1.45cqw', fontWeight: 700, margin: '0 0 0.5cqw 0' }}>
        {title}
      </h4>
      {company && (
        <div style={{ color: '#333333', fontSize: '1.2cqw', fontWeight: 500, marginBottom: '0.8cqw' }}>
          {company}
        </div>
      )}
      {description && (
        <p style={{ ...bodyTextStyle, fontSize: '1.3cqw', lineHeight: 1.5 }}>
          {description}
        </p>
      )}
    </div>
  );
}