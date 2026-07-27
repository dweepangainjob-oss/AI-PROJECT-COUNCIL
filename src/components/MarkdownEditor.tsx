import React, { useState, useRef, useEffect } from 'react';
import { 
  X, Save, FileText, Heading1, Heading2, Bold, Italic, 
  Code, List, Eye, Edit2, Sparkles, Check, ChevronRight
} from 'lucide-react';
import { motion } from 'motion/react';

interface MarkdownEditorProps {
  initialName?: string;
  initialContent?: string;
  onSave: (name: string, content: string) => void;
  onCancel: () => void;
}

export default function MarkdownEditor({ 
  initialName = 'context_notes.md', 
  initialContent = '', 
  onSave, 
  onCancel 
}: MarkdownEditorProps) {
  const [fileName, setFileName] = useState(initialName);
  const [content, setContent] = useState(initialContent);
  const [activeTab, setActiveTab] = useState<'edit' | 'preview' | 'split'>('split');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-focus on mount
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  }, []);

  // Sync tab option on smaller screens (force 'edit' or 'preview' instead of 'split')
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768 && activeTab === 'split') {
        setActiveTab('edit');
      }
    };
    window.addEventListener('resize', handleResize);
    handleResize(); // run initially
    return () => window.removeEventListener('resize', handleResize);
  }, [activeTab]);

  // Insert markdown syntax helper at current cursor selection
  const insertMarkdown = (prefix: string, suffix: string = '') => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = textarea.value;
    const selected = text.substring(start, end);

    const replacement = prefix + (selected || 'text') + suffix;
    const newContent = text.substring(0, start) + replacement + text.substring(end);
    
    setContent(newContent);

    // Reposition cursor after render
    setTimeout(() => {
      textarea.focus();
      const offset = prefix.length + (selected ? selected.length : 4) + suffix.length;
      textarea.setSelectionRange(start + offset, start + offset);
    }, 50);
  };

  // Simple Markdown Parser for Live Preview
  const renderMarkdown = (text: string) => {
    if (!text) return '<p class="text-slate-400 italic">No content written yet. Start editing to see live preview.</p>';

    // Escape basic HTML
    let html = text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

    // Code blocks: ```js ... ```
    html = html.replace(/```([\s\S]*?)```/g, (match, code) => {
      return `<pre class="bg-slate-950 text-emerald-400 p-4 rounded-xl font-mono text-xs overflow-x-auto my-3 border border-slate-800">${code.trim()}</pre>`;
    });

    // Inline code: `code`
    html = html.replace(/`([^`]+)`/g, '<code class="bg-slate-100 text-slate-800 px-1.5 py-0.5 rounded font-mono text-xs border border-slate-200">$1</code>');

    // Headers: # H1, ## H2, ### H3
    html = html.replace(/^# (.*?)$/gm, '<h1 class="text-xl font-extrabold text-slate-900 border-b border-slate-100 pb-1 mt-4 mb-2">$1</h1>');
    html = html.replace(/^## (.*?)$/gm, '<h2 class="text-lg font-bold text-slate-800 mt-4 mb-2">$1</h2>');
    html = html.replace(/^### (.*?)$/gm, '<h3 class="text-base font-bold text-slate-700 mt-3 mb-1.5">$1</h3>');

    // Bold: **text**
    html = html.replace(/\*\*([^*]+)\*\*/g, '<strong class="font-bold text-slate-900">$1</strong>');

    // Italic: *text*
    html = html.replace(/\*([^*]+)\*/g, '<em class="italic text-slate-700">$1</em>');

    // Unordered list: - item
    html = html.replace(/^[*-] (.*?)$/gm, '<li class="list-disc ml-5 text-slate-600 my-0.5">$1</li>');

    // Blockquotes: > text
    html = html.replace(/^&gt; (.*?)$/gm, '<blockquote class="border-l-4 border-indigo-400 bg-indigo-50/50 pl-4 py-1.5 pr-2 my-3 rounded-r-lg text-slate-600 italic">$1</blockquote>');

    // Paragraphs: double line breaks
    html = html.replace(/\n\n/g, '</p><p class="text-slate-600 leading-relaxed my-2">');

    // Single line breaks to <br /> (excluding pre blocks and list items)
    html = html.replace(/\n/g, '<br />');

    return `<p class="text-slate-600 leading-relaxed">${html}</p>`;
  };

  const handleSave = () => {
    let cleanName = fileName.trim();
    if (!cleanName) cleanName = 'context_notes.md';
    if (!cleanName.endsWith('.md') && !cleanName.endsWith('.markdown')) {
      cleanName += '.md';
    }
    onSave(cleanName, content);
  };

  // Stats calculation
  const wordCount = content.trim() === '' ? 0 : content.trim().split(/\s+/).length;
  const charCount = content.length;

  return (
    <div className="flex flex-col border border-indigo-100/80 rounded-2xl bg-slate-50/80 overflow-hidden shadow-sm animate-fade-in">
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 px-4 py-3 bg-white border-b border-indigo-100/60">
        <div className="flex items-center gap-2.5 flex-1 min-w-0">
          <div className="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg shrink-0">
            <FileText size={16} />
          </div>
          <div className="flex-1 min-w-0">
            <input
              type="text"
              value={fileName}
              onChange={(e) => setFileName(e.target.value)}
              placeholder="filename.md"
              className="w-full text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100/60 focus:bg-white border border-slate-200/60 focus:border-indigo-400 rounded-lg px-2.5 py-1.5 focus:outline-none transition-colors"
            />
          </div>
        </div>

        {/* View mode buttons & actions */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center rounded-lg bg-slate-100/80 p-0.5 border border-slate-200/50">
            <button
              onClick={() => setActiveTab('edit')}
              className={`px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider rounded-md transition-all ${
                activeTab === 'edit' 
                  ? 'bg-white text-indigo-600 shadow-xs' 
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Write
            </button>
            <button
              onClick={() => setActiveTab('preview')}
              className={`px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider rounded-md transition-all ${
                activeTab === 'preview' 
                  ? 'bg-white text-indigo-600 shadow-xs' 
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Preview
            </button>
            <button
              onClick={() => setActiveTab('split')}
              className={`hidden md:block px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider rounded-md transition-all ${
                activeTab === 'split' 
                  ? 'bg-white text-indigo-600 shadow-xs' 
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Split
            </button>
          </div>

          <div className="h-4 w-[1px] bg-slate-200" />

          <button
            onClick={handleSave}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold transition-colors shadow-xs"
            title="Save Context File"
          >
            <Save size={12} />
            <span>Save</span>
          </button>
          <button
            onClick={onCancel}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
            title="Discard"
          >
            <X size={14} />
          </button>
        </div>
      </div>

      {/* Formatting Toolbar */}
      {activeTab !== 'preview' && (
        <div className="flex flex-wrap items-center gap-1 px-3 py-1.5 bg-slate-50 border-b border-indigo-50/60 overflow-x-auto">
          <button
            onClick={() => insertMarkdown('# ', '')}
            className="p-1.5 rounded-md hover:bg-white text-slate-500 hover:text-slate-800 transition-colors border border-transparent hover:border-slate-200/40"
            title="Heading 1"
          >
            <Heading1 size={13} />
          </button>
          <button
            onClick={() => insertMarkdown('## ', '')}
            className="p-1.5 rounded-md hover:bg-white text-slate-500 hover:text-slate-800 transition-colors border border-transparent hover:border-slate-200/40"
            title="Heading 2"
          >
            <Heading2 size={13} />
          </button>
          <div className="h-4 w-[1px] bg-slate-200 mx-1" />
          <button
            onClick={() => insertMarkdown('**', '**')}
            className="p-1.5 rounded-md hover:bg-white text-slate-500 hover:text-slate-800 transition-colors border border-transparent hover:border-slate-200/40"
            title="Bold text"
          >
            <Bold size={13} />
          </button>
          <button
            onClick={() => insertMarkdown('*', '*')}
            className="p-1.5 rounded-md hover:bg-white text-slate-500 hover:text-slate-800 transition-colors border border-transparent hover:border-slate-200/40"
            title="Italic text"
          >
            <Italic size={13} />
          </button>
          <div className="h-4 w-[1px] bg-slate-200 mx-1" />
          <button
            onClick={() => insertMarkdown('`', '`')}
            className="p-1.5 rounded-md hover:bg-white text-slate-500 hover:text-slate-800 transition-colors border border-transparent hover:border-slate-200/40"
            title="Inline code"
          >
            <Code size={13} />
          </button>
          <button
            onClick={() => insertMarkdown('```\n', '\n```')}
            className="p-1.5 rounded-md hover:bg-white text-slate-500 hover:text-slate-800 transition-colors border border-transparent hover:border-slate-200/40"
            title="Code block"
          >
            <span className="text-[10px] font-bold font-mono">CODE</span>
          </button>
          <button
            onClick={() => insertMarkdown('- ', '')}
            className="p-1.5 rounded-md hover:bg-white text-slate-500 hover:text-slate-800 transition-colors border border-transparent hover:border-slate-200/40"
            title="List item"
          >
            <List size={13} />
          </button>
          <button
            onClick={() => insertMarkdown('> ', '')}
            className="p-1.5 rounded-md hover:bg-white text-slate-500 hover:text-slate-800 transition-colors border border-transparent hover:border-slate-200/40"
            title="Blockquote"
          >
            <span className="text-[10px] font-bold font-mono">“ ”</span>
          </button>
          
          <div className="ml-auto flex items-center gap-2 text-[10px] text-slate-400 font-mono">
            <Sparkles size={10} className="text-indigo-400" />
            <span>Live Sync Active</span>
          </div>
        </div>
      )}

      {/* Editor & Preview Area */}
      <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-indigo-100/60 bg-white">
        {/* Editor Pane */}
        {(activeTab === 'edit' || activeTab === 'split') && (
          <div className={`p-0 ${activeTab === 'split' ? 'w-full' : 'col-span-2'}`}>
            <textarea
              ref={textareaRef}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="# Contextual Guidelines for AI Council
Write detailed notes here describing:
- App architecture preferences (e.g. SQLite, local states)
- Code complexity rules
- Custom security rules or special guidelines for expert agents
"
              className="w-full h-64 p-4 font-mono text-xs text-slate-700 bg-white border-0 focus:ring-0 focus:outline-none resize-y leading-relaxed"
            />
          </div>
        )}

        {/* Live Preview Pane */}
        {(activeTab === 'preview' || activeTab === 'split') && (
          <div className={`p-4 bg-slate-50/35 overflow-y-auto max-h-64 h-64 ${activeTab === 'split' ? 'w-full' : 'col-span-2'}`}>
            <div 
              className="prose prose-slate max-w-none text-xs"
              dangerouslySetInnerHTML={{ __html: renderMarkdown(content) }}
            />
          </div>
        )}
      </div>

      {/* Footer stats bar */}
      <div className="flex items-center justify-between px-4 py-2 bg-slate-100/60 border-t border-indigo-50/80 text-[10px] text-slate-400 font-mono">
        <div className="flex items-center gap-3">
          <span>{wordCount} words</span>
          <span>{charCount} characters</span>
        </div>
        <span className="text-indigo-500 font-semibold uppercase tracking-wider text-[9px]">Markdown Enabled</span>
      </div>
    </div>
  );
}
