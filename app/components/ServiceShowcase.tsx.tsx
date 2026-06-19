import React from 'react';

interface ServiceShowcaseProps {
  title: string;
  highlight: string;
  description: string;
  capabilities: string[];
}

export default function ServiceShowcase({ title, highlight, description, capabilities }: ServiceShowcaseProps) {
  return (
    <div className="group relative flex flex-col md:flex-row gap-8 items-start rounded-3xl bg-neutral-900/30 border border-neutral-800 p-8 md:p-10 backdrop-blur-2xl transition-all duration-500 hover:bg-neutral-900/60 hover:border-purple-500/40">
      
      {/* Decorative Gradient Line */}
      <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-purple-500 to-indigo-500 rounded-l-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

      <div className="md:w-1/3">
        <p className="text-purple-400 text-sm font-bold uppercase tracking-widest mb-2">{highlight}</p>
        <h3 className="text-3xl font-extrabold text-white tracking-tight">{title}</h3>
      </div>
      
      <div className="md:w-2/3 flex flex-col justify-between h-full">
        <p className="text-neutral-400 text-lg leading-relaxed mb-6">
          {description}
        </p>
        
        <div className="flex flex-wrap gap-3">
          {capabilities.map((cap, index) => (
            <span key={index} className="flex items-center px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-sm font-medium text-neutral-300 group-hover:border-purple-500/30 transition-colors">
              <svg className="w-4 h-4 mr-2 text-purple-400" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
              {cap}
            </span>
          ))}
        </div>
      </div>
      
    </div>
  );
}