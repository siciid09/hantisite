"use client";

import React, { useState, useEffect } from 'react';

// Import your 8 CV components here
import CV1 from './cv1';
import CV2 from './cv2';
import CV3 from './cv3';
import CV4 from './cv4';
import CV5 from './cv5';
import CV6 from './cv6';
import CV7 from './cv7';
import CV8 from './cv8';
import CV9 from './cv9';
import CV10 from './cv10';
import CV11 from './cv11';
import CV12 from './cv12';
export default function ResumeDashboard() {
  const [activeTab, setActiveTab] = useState('CV1');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // On initial load, close sidebar if on a mobile screen
  useEffect(() => {
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }
  }, []);

  const handleTabChange = (id: string) => {
    setActiveTab(id);
    // Auto-close sidebar on mobile after making a selection
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }
  };

 const renderActiveCV = () => {
    switch (activeTab) {
      case 'CV1': return <CV1 />;
      case 'CV2': return <CV2 />;
      case 'CV3': return <CV3 />;
      case 'CV4': return <CV4 />;
      case 'CV5': return <CV5 />;
      case 'CV6': return <CV6 />;
      case 'CV7': return <CV7 />;
      case 'CV8': return <CV8 />;
      case 'CV9': return <CV9 />;   // ADD THIS LINE
      case 'CV10': return <CV10 />; 
       case 'CV11': return <CV11/>; 
         case 'CV12': return <CV12/>; 
      // ADD THIS LINE
      default: return <CV1 />;
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const cvList = [
    { id: 'CV1', name: 'Template 1 (Classic)' },
    { id: 'CV2', name: 'Template 2 (Blue Curved)' },
    { id: 'CV3', name: 'Template 3 (Bold Contrast)' },
    { id: 'CV4', name: 'Template 4 (Minimal Grid)' },
    { id: 'CV5', name: 'Template 5 (Pro Blue)' },
    { id: 'CV6', name: 'Template 6 (Dark Sidebar)' },
    { id: 'CV7', name: 'Template 7 (Clean Type)' },
    { id: 'CV8', name: 'Template 8 (Modern)' },
     { id: 'CV9', name: 'Template 9 (Elegant)' },
    { id: 'CV10', name: 'Template 10 (Professional)' },
    { id: 'CV11', name: 'Template 11 (Creative)' }, 
     { id: 'CV12', name: 'Template 12 (Modern)' },
  ];

  return (
    <div className="flex h-screen bg-gray-300 font-sans print:h-auto print:bg-white overflow-hidden print:overflow-visible">
      
      {/* Mobile Overlay Background */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/60 z-40 md:hidden print:hidden transition-opacity"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* SIDEBAR */}
      <aside 
        className={`bg-gray-900 text-white transition-all duration-300 ease-in-out flex flex-col print:hidden z-50 shadow-2xl
          fixed md:relative h-full
          ${isSidebarOpen ? 'translate-x-0 w-72' : '-translate-x-full md:translate-x-0 md:w-20'}
        `}
      >
        {/* Sidebar Header & Desktop Toggle */}
        <div className="flex items-center justify-between p-5 border-b border-gray-800 h-[72px]">
          {isSidebarOpen && <span className="font-bold text-lg tracking-wider uppercase text-blue-400 truncate">CV Builder</span>}
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-2 rounded-md hover:bg-gray-800 transition-colors focus:outline-none hidden md:block shrink-0"
            title="Toggle Sidebar"
          >
            <MenuIcon />
          </button>
          
          {/* Mobile Close Button */}
          <button 
            onClick={() => setIsSidebarOpen(false)}
            className="p-2 rounded-md hover:bg-gray-800 transition-colors focus:outline-none md:hidden shrink-0"
            title="Close Sidebar"
          >
            <CloseIcon />
          </button>
        </div>

        {/* Sidebar Menu Items */}
        <div className="flex-1 overflow-y-auto py-4 flex flex-col gap-2 px-3">
          {cvList.map((cv) => (
            <button
              key={cv.id}
              onClick={() => handleTabChange(cv.id)}
              className={`flex items-center gap-4 px-3 py-3 rounded-lg transition-all whitespace-nowrap overflow-hidden
                ${activeTab === cv.id 
                  ? 'bg-blue-600 text-white shadow-md' 
                  : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                }
              `}
              title={cv.name}
            >
              <span className="shrink-0"><DocumentIcon active={activeTab === cv.id} /></span>
              {isSidebarOpen && <span className="font-medium text-sm truncate">{cv.name}</span>}
            </button>
          ))}
        </div>

        {/* Print Button Area */}
        <div className="p-4 border-t border-gray-800">
          <button 
            onClick={handlePrint}
            className={`flex items-center justify-center gap-3 w-full bg-emerald-600 hover:bg-emerald-500 text-white py-3 rounded-lg font-bold transition-colors shadow-lg
              ${!isSidebarOpen && 'px-0'}
            `}
            title="Print / Export to PDF"
          >
            <span className="shrink-0"><PrintIcon /></span>
            {isSidebarOpen && <span className="whitespace-nowrap">Export PDF</span>}
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
   {/* MAIN CONTENT AREA */}
      <main className="flex-1 flex flex-col overflow-hidden relative print:overflow-visible bg-gray-200 print:bg-white">
        
        {/* Top Control Bar (Hidden on Print) */}
        <div className="w-full bg-white shadow-sm px-4 md:px-8 py-3 md:py-4 flex justify-between items-center z-30 print:hidden shrink-0">
          <div className="flex items-center gap-3">
            <button 
              className="md:hidden p-2 -ml-2 rounded-md hover:bg-gray-100 text-gray-800 focus:outline-none"
              onClick={() => setIsSidebarOpen(true)}
              title="Open Menu"
            >
              <MenuIcon />
            </button>
            
            <div className="min-w-0">
              <h2 className="text-lg md:text-xl font-bold text-gray-800 truncate">
                {cvList.find(c => c.id === activeTab)?.name}
              </h2>
              <p className="hidden md:block text-sm text-gray-500">
                Press Cmd/Ctrl + P or click Export to save as PDF
              </p>
            </div>
          </div>
          
          <div className="hidden sm:block px-4 py-1.5 bg-blue-100 text-blue-700 rounded-full text-xs font-bold uppercase tracking-wider shrink-0 ml-4">
            A4 Ready
          </div>
        </div>

        {/* Dynamic CV Render Container with Responsive Scaling */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden w-full print:overflow-visible flex justify-center">
           
           {/* 
             This wrapper applies the scaling. 
             origin-top ensures it scales from the top center.
             print:scale-100 ensures the printer gets the full, unscaled A4 size.
           */}
           <div className="py-8 print:py-0 w-full flex justify-center">
              <div className="origin-top scale-[0.45] sm:scale-[0.6] md:scale-75 lg:scale-90 xl:scale-100 print:scale-100 print:!transform-none transition-transform duration-300">
                 {renderActiveCV()}
              </div>
           </div>

        </div>

      </main>

    </div>
  );
}

// --- Minimalist SVG Icons ---

const MenuIcon = () => (
  <svg className="w-6 h-6 fill-none stroke-current stroke-2 strokeLinecap-round strokeLinejoin-round" viewBox="0 0 24 24">
    <line x1="3" y1="12" x2="21" y2="12"></line>
    <line x1="3" y1="6" x2="21" y2="6"></line>
    <line x1="3" y1="18" x2="21" y2="18"></line>
  </svg>
);

const CloseIcon = () => (
  <svg className="w-6 h-6 fill-none stroke-current stroke-2 strokeLinecap-round strokeLinejoin-round" viewBox="0 0 24 24">
    <line x1="18" y1="6" x2="6" y2="18"></line>
    <line x1="6" y1="6" x2="18" y2="18"></line>
  </svg>
);

const DocumentIcon = ({ active }: { active: boolean }) => (
  <svg className={`w-5 h-5 fill-none stroke-current stroke-2 strokeLinecap-round strokeLinejoin-round ${active ? 'text-white' : 'text-gray-400'}`} viewBox="0 0 24 24">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
    <polyline points="14 2 14 8 20 8"></polyline>
    <line x1="16" y1="13" x2="8" y2="13"></line>
    <line x1="16" y1="17" x2="8" y2="17"></line>
    <polyline points="10 9 9 9 8 9"></polyline>
  </svg>
);

const PrintIcon = () => (
  <svg className="w-5 h-5 fill-none stroke-current stroke-2 strokeLinecap-round strokeLinejoin-round" viewBox="0 0 24 24">
    <polyline points="6 9 6 2 18 2 18 9"></polyline>
    <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path>
    <rect x="6" y="14" width="12" height="8"></rect>
  </svg>
);