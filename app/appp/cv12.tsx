import React, { useState, useEffect } from 'react';
import { PDFDocument } from 'pdf-lib';

export default function PDFCombinerWithPreview() {
  const [files, setFiles] = useState<File[]>([]);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isMerging, setIsMerging] = useState(false);

  // Handle file selection
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const selectedFiles = Array.from(e.target.files).filter(
        file => file.type === 'application/pdf'
      );
      setFiles(prev => [...prev, ...selectedFiles]);
    }
  };

  // Remove a file
  const removeFile = (indexToRemove: number) => {
    setFiles(files.filter((_, index) => index !== indexToRemove));
  };

  // Move a file up
  const moveUp = (index: number) => {
    if (index === 0) return;
    const newFiles = [...files];
    const temp = newFiles[index - 1];
    newFiles[index - 1] = newFiles[index];
    newFiles[index] = temp;
    setFiles(newFiles);
  };

  // Move a file down
  const moveDown = (index: number) => {
    if (index === files.length - 1) return;
    const newFiles = [...files];
    const temp = newFiles[index + 1];
    newFiles[index + 1] = newFiles[index];
    newFiles[index] = temp;
    setFiles(newFiles);
  };

  // Automatically generate the merged PDF preview whenever files change
  useEffect(() => {
    let active = true;
    let currentObjectUrl = '';

    const generatePreview = async () => {
      if (files.length === 0) {
        setPreviewUrl(null);
        return;
      }

      setIsMerging(true);

      try {
        const mergedPdf = await PDFDocument.create();

        for (const file of files) {
          const fileArrayBuffer = await file.arrayBuffer();
          const pdf = await PDFDocument.load(fileArrayBuffer);
          const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
          
          copiedPages.forEach((page) => {
            mergedPdf.addPage(page);
          });
        }

        const mergedPdfBytes = await mergedPdf.save();
        
        // Create Blob and URL (includes TypeScript fix for BlobPart)
        const blob = new Blob([mergedPdfBytes as any], { type: 'application/pdf' });
        currentObjectUrl = URL.createObjectURL(blob);

        if (active) {
          setPreviewUrl(currentObjectUrl);
        }
      } catch (error) {
        console.error("Error generating preview:", error);
      } finally {
        if (active) setIsMerging(false);
      }
    };

    generatePreview();

    // Cleanup memory when files change or component unmounts
    return () => {
      active = false;
      if (currentObjectUrl) {
        URL.revokeObjectURL(currentObjectUrl);
      }
    };
  }, [files]);

  // Download the currently previewed PDF
  const handleDownload = () => {
    if (!previewUrl) return;
    const a = document.createElement('a');
    a.href = previewUrl;
    a.download = 'Combined_Application_Documents.pdf';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="min-h-screen bg-gray-100 py-10 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-7xl mx-auto">
        
        <div className="text-center mb-10">
          <h1 className="text-3xl font-black text-gray-900 tracking-tight mb-2 uppercase">PDF Combiner & Live Preview</h1>
          <p className="text-sm text-gray-500 font-medium">Upload, reorder, and instantly preview your merged PDF before downloading.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* LEFT COLUMN: Controls & Upload */}
          <div className="bg-white shadow-xl rounded-2xl p-6 border border-gray-200 flex flex-col h-[700px]">
            
            {/* Upload Area */}
            <div className="mb-6 shrink-0">
              <label 
                htmlFor="pdf-upload" 
                className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-xl cursor-pointer bg-gray-50 hover:bg-blue-50 hover:border-blue-300 transition-all"
              >
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <svg className="w-8 h-8 mb-3 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path></svg>
                  <p className="mb-1 text-sm text-gray-600 font-bold">Click to upload PDFs</p>
                  <p className="text-xs text-gray-500 font-medium">CV, Cover Letter, Certificates</p>
                </div>
                <input 
                  id="pdf-upload" 
                  type="file" 
                  className="hidden" 
                  accept=".pdf" 
                  multiple 
                  onChange={handleFileChange} 
                />
              </label>
            </div>

            {/* File List */}
            <div className="flex-1 overflow-y-auto mb-6 pr-2">
              <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4">Merge Sequence</h3>
              
              {files.length === 0 ? (
                <div className="h-full flex items-center justify-center text-sm text-gray-400 italic">
                  No PDFs uploaded yet.
                </div>
              ) : (
                <ul className="space-y-3">
                  {files.map((file, index) => (
                    <li key={index} className="flex items-center justify-between p-3 bg-gray-50 border border-gray-200 rounded-lg shadow-sm">
                      <div className="flex items-center gap-3 overflow-hidden">
                        <span className="flex items-center justify-center w-6 h-6 rounded-full bg-black text-white font-bold text-xs shrink-0">
                          {index + 1}
                        </span>
                        <span className="text-sm font-bold text-gray-700 truncate" title={file.name}>
                          {file.name}
                        </span>
                      </div>
                      
                      <div className="flex items-center gap-1 shrink-0 ml-2">
                        <button 
                          onClick={() => moveUp(index)}
                          disabled={index === 0}
                          className="p-1.5 text-gray-400 hover:text-black hover:bg-gray-200 rounded disabled:opacity-20 disabled:hover:bg-transparent transition-colors"
                          title="Move Up"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 15l7-7 7 7"></path></svg>
                        </button>
                        <button 
                          onClick={() => moveDown(index)}
                          disabled={index === files.length - 1}
                          className="p-1.5 text-gray-400 hover:text-black hover:bg-gray-200 rounded disabled:opacity-20 disabled:hover:bg-transparent transition-colors"
                          title="Move Down"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                        </button>
                        <div className="w-px h-5 bg-gray-300 mx-1"></div>
                        <button 
                          onClick={() => removeFile(index)}
                          className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                          title="Remove"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Download Button */}
            <div className="shrink-0 pt-4 border-t border-gray-200">
              <button
                onClick={handleDownload}
                disabled={files.length < 2 || isMerging}
                className={`w-full py-4 px-4 rounded-xl font-bold text-sm tracking-widest uppercase transition-all flex justify-center items-center gap-2
                  ${files.length < 2 
                    ? 'bg-gray-200 text-gray-400 cursor-not-allowed' 
                    : 'bg-black text-white hover:bg-gray-800 shadow-lg hover:shadow-xl'
                  }`}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                Download Merged PDF
              </button>
            </div>

          </div>

          {/* RIGHT COLUMN: Live Preview */}
          <div className="bg-gray-800 shadow-xl rounded-2xl p-2 border border-gray-700 flex flex-col h-[700px] relative overflow-hidden">
            
            {/* Header bar for the viewer */}
            <div className="bg-gray-900 rounded-t-xl px-4 py-3 flex justify-between items-center shrink-0">
              <span className="text-gray-300 text-xs font-bold tracking-widest uppercase flex items-center gap-2">
                <svg className="w-4 h-4 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path></svg>
                Live Preview
              </span>
              <span className="text-gray-500 text-xs font-medium">
                {files.length} {files.length === 1 ? 'Document' : 'Documents'}
              </span>
            </div>

            {/* iframe container */}
            <div className="flex-1 bg-white relative rounded-b-xl overflow-hidden">
              
              {/* Loading Overlay */}
              {isMerging && (
                <div className="absolute inset-0 bg-white/80 backdrop-blur-sm z-10 flex flex-col items-center justify-center">
                  <svg className="animate-spin mb-4 h-8 w-8 text-black" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span className="text-sm font-bold tracking-widest uppercase text-gray-800">Generating Preview...</span>
                </div>
              )}

              {/* The actual PDF Viewer */}
              {previewUrl ? (
                <iframe 
                  src={`${previewUrl}#view=FitH`} 
                  className="w-full h-full border-none"
                  title="PDF Preview"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-gray-400 bg-gray-100">
                  <svg className="w-16 h-16 mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
                  <p className="text-sm font-bold uppercase tracking-widest text-gray-400">Preview will appear here</p>
                </div>
              )}

            </div>
          </div>

        </div>
      </div>
    </div>
  );
}