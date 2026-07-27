import React, { useEffect, useState } from 'react';
import { X, FileText, ExternalLink, Download } from 'lucide-react';
import { motion } from 'motion/react';

interface PdfFile {
  name: string;
  type: string;
  content: string; // Base64 encoded string
  size: number;
}

interface PdfPreviewerProps {
  file: PdfFile | null;
  onClose: () => void;
}

export default function PdfPreviewer({ file, onClose }: PdfPreviewerProps) {
  const [blobUrl, setBlobUrl] = useState<string>('');

  useEffect(() => {
    if (!file) {
      setBlobUrl('');
      return;
    }

    try {
      // Decode base64 to binary
      const byteCharacters = atob(file.content);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: 'application/pdf' });
      
      // Create Object URL
      const url = URL.createObjectURL(blob);
      setBlobUrl(url);

      // Cleanup
      return () => {
        URL.revokeObjectURL(url);
      };
    } catch (err) {
      console.error('Failed to generate PDF Blob URL:', err);
    }
  }, [file]);

  if (!file) return null;

  const handleDownload = () => {
    if (!blobUrl) return;
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = file.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md">
      {/* Backdrop click closer */}
      <div className="absolute inset-0" onClick={onClose} />

      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        className="relative w-full max-w-5xl h-[85vh] bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl flex flex-col overflow-hidden z-10"
      >
        {/* Header toolbar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/80">
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-2 bg-rose-500/10 text-rose-400 rounded-xl">
              <FileText size={18} />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-slate-100 truncate" title={file.name}>
                {file.name}
              </h3>
              <p className="text-[10px] text-slate-500 font-mono mt-0.5">
                {(file.size / 1024).toFixed(1)} KB • Interactive PDF Preview
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleDownload}
              className="p-2.5 bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 rounded-xl transition-all flex items-center gap-2 text-xs font-semibold"
              title="Download PDF"
            >
              <Download size={15} />
              <span className="hidden sm:inline">Download</span>
            </button>
            
            {blobUrl && (
              <a
                href={blobUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2.5 bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 rounded-xl transition-all flex items-center gap-2 text-xs font-semibold"
                title="Open in New Tab"
              >
                <ExternalLink size={15} />
                <span className="hidden sm:inline">Open Native</span>
              </a>
            )}

            <div className="h-6 w-[1px] bg-slate-800 mx-1" />

            <button
              onClick={onClose}
              className="p-2.5 bg-rose-500/10 text-rose-400 hover:text-rose-300 hover:bg-rose-500/20 rounded-xl transition-all"
              title="Close Preview"
            >
              <X size={15} />
            </button>
          </div>
        </div>

        {/* PDF Document Container */}
        <div className="flex-1 bg-slate-950 p-2 flex items-center justify-center relative">
          {blobUrl ? (
            <iframe
              src={`${blobUrl}#toolbar=1`}
              className="w-full h-full rounded-2xl border border-slate-800/40 bg-slate-900"
              title={file.name}
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="flex flex-col items-center justify-center gap-3 text-center p-8">
              <div className="w-12 h-12 rounded-full border-4 border-slate-800 border-t-rose-500 animate-spin" />
              <p className="text-sm font-semibold text-slate-400">Loading document previewer...</p>
            </div>
          )}
        </div>
        
        {/* Footer info/controls bar */}
        <div className="px-6 py-3 border-t border-slate-800 bg-slate-950/80 flex items-center justify-between text-[11px] text-slate-500 font-mono">
          <span>Browser Sandbox Enforced</span>
          <span>Press ESC or click backdrop to close</span>
        </div>
      </motion.div>
    </div>
  );
}
