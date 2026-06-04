'use client';

import { useState, useEffect, useRef } from 'react';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { Download, FileText, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface NotesPanelProps {
  recordId: string;
  lectureTitle: string;
}

export default function NotesPanel({ recordId, lectureTitle }: NotesPanelProps) {
  // Use unique local storage key per lecture session
  const [notes, setNotes] = useLocalStorage<string>(`focustube_notes_${recordId}`, '');
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Auto-save visual feedback
  const handleNotesChange = (val: string) => {
    setNotes(val);
    setSaveStatus('saving');

    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    
    timeoutRef.current = setTimeout(() => {
      setSaveStatus('saved');
      
      const idleTimeout = setTimeout(() => {
        setSaveStatus('idle');
      }, 2000);
      
      return () => clearTimeout(idleTimeout);
    }, 800);
  };

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const handleDownload = () => {
    try {
      const element = document.createElement("a");
      const cleanTitle = lectureTitle.replace(/[^a-z0-9]/gi, '_').toLowerCase();
      const filename = `focustube_${cleanTitle || 'lecture'}_notes.txt`;
      
      const fileContent = `FocusTube Study Lecture Notes\n` +
                          `Lecture: ${lectureTitle}\n` +
                          `Date: ${new Date().toLocaleDateString()}\n` +
                          `==========================================\n\n` +
                          `${notes}`;

      const file = new Blob([fileContent], { type: 'text/plain;charset=utf-8' });
      element.href = URL.createObjectURL(file);
      element.download = filename;
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
    } catch (e) {
      console.error("Failed to download notes:", e);
    }
  };

  return (
    <div className="w-full p-6 rounded-2xl border border-white/5 bg-white/2 backdrop-blur-md flex flex-col gap-4 h-[350px] sm:h-full min-h-[300px]">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/5 pb-3">
        <div className="flex items-center gap-2 text-white">
          <FileText className="w-4.5 h-4.5 text-violet-400" />
          <h3 className="text-sm font-semibold uppercase tracking-wider">Scratchpad Notes</h3>
        </div>
        
        {/* Save Status & Action */}
        <div className="flex items-center gap-3">
          <AnimatePresence mode="wait">
            {saveStatus === 'saving' && (
              <motion.span
                key="saving"
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.8 }}
                exit={{ opacity: 0 }}
                className="text-[10px] text-slate-400 italic"
              >
                Typing...
              </motion.span>
            )}
            {saveStatus === 'saved' && (
              <motion.span
                key="saved"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="text-[10px] text-emerald-400 font-semibold flex items-center gap-1"
              >
                <Sparkles className="w-3 h-3" /> Auto-saved
              </motion.span>
            )}
          </AnimatePresence>

          {notes.trim().length > 0 && (
            <button
              onClick={handleDownload}
              className="p-1.5 rounded bg-white/5 border border-white/5 text-slate-300 hover:text-white hover:bg-white/10 transition-colors flex items-center gap-1 cursor-pointer text-xs"
              title="Download notes as TXT file"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Export</span>
            </button>
          )}
        </div>
      </div>

      {/* Editor Textarea */}
      <div className="flex-1 relative">
        <textarea
          value={notes}
          onChange={(e) => handleNotesChange(e.target.value)}
          placeholder="Jot down formulas, ideas, timestamps, or summaries here. Notes auto-save locally..."
          className="w-full h-full bg-zinc-900/40 border border-white/5 rounded-xl p-4 text-xs sm:text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-violet-500/30 resize-none leading-relaxed font-sans"
        />
      </div>
    </div>
  );
}
