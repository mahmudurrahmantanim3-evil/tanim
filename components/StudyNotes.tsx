
import React, { useState, useEffect } from 'react';
import { generateFlashcardsFromNote, generateQuizFromNote, generateSummary } from '../services/geminiService';
import { Flashcard, QuizQuestion, SavedNote } from '../types';

interface StudyNotesProps {
  onFlashcardsGenerated: (cards: Flashcard[]) => void;
  onQuizGenerated: (quiz: QuizQuestion[]) => void;
}

const StudyNotes: React.FC<StudyNotesProps> = ({ onFlashcardsGenerated, onQuizGenerated }) => {
  const [noteText, setNoteText] = useState(() => localStorage.getItem('lumina_current_note') || '');
  const [targetSubject, setTargetSubject] = useState('');
  const [noteDate, setNoteDate] = useState(new Date().toISOString().split('T')[0]);
  const [savedNotes, setSavedNotes] = useState<SavedNote[]>(() => {
    const stored = localStorage.getItem('lumina_saved_notes');
    return stored ? JSON.parse(stored) : [];
  });
  const [isProcessing, setIsProcessing] = useState<string | null>(null);
  const [summary, setSummary] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem('lumina_current_note', noteText);
  }, [noteText]);

  useEffect(() => {
    localStorage.setItem('lumina_saved_notes', JSON.stringify(savedNotes));
  }, [savedNotes]);

  const handleFlashcards = async () => {
    if (!noteText.trim()) return;
    setIsProcessing('flashcards');
    const cards = await generateFlashcardsFromNote(noteText);
    onFlashcardsGenerated(cards);
    setIsProcessing(null);
  };

  const handleQuiz = async () => {
    if (!noteText.trim()) return;
    setIsProcessing('quiz');
    const quiz = await generateQuizFromNote(noteText);
    onQuizGenerated(quiz);
    setIsProcessing(null);
  };

  const handleSummarize = async () => {
    if (!noteText.trim()) return;
    setIsProcessing('summary');
    const result = await generateSummary(noteText);
    setSummary(result);
    setIsProcessing(null);
  };

  const saveNote = () => {
    if (!noteText.trim()) return;
    const newNote: SavedNote = {
      id: `note-${Date.now()}`,
      content: noteText,
      target: targetSubject || 'General',
      date: noteDate,
      timestamp: Date.now()
    };
    setSavedNotes([newNote, ...savedNotes]);
    setNoteText('');
    setTargetSubject('');
    setSummary(null);
    // @ts-ignore
    confetti({ particleCount: 40, spread: 30, origin: { y: 0.9 }, colors: ['#059669', '#10b981'] });
  };

  const deleteNote = (id: string) => {
    if (confirm('Bury this insight forever?')) {
      setSavedNotes(savedNotes.filter(n => n.id !== id));
    }
  };

  return (
    <div className="space-y-10 pb-16 animate-slide-up px-1">
      <header className="flex items-center justify-between">
        <div>
          <h2 className="text-4xl font-black text-emerald-950 tracking-tighter">Journal</h2>
          <p className="text-emerald-700/50 text-xs font-bold uppercase tracking-widest mt-1">Deep Knowledge Well</p>
        </div>
        <button 
          onClick={() => { if(confirm('Clear current scrolls?')) setNoteText(''); }}
          className="p-3 text-emerald-300 hover:text-rose-500 transition-colors bg-white rounded-2xl border border-emerald-50 shadow-sm"
        >
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
        </button>
      </header>

      <div className="bg-white rounded-[3.5rem] shadow-2xl shadow-emerald-900/5 border border-emerald-50 overflow-hidden focus-within:ring-8 focus-within:ring-emerald-100/50 transition-all card-texture">
        <div className="flex border-b border-emerald-50 bg-emerald-50/20 px-8 py-4 gap-6">
          <input 
            type="text"
            value={targetSubject}
            onChange={(e) => setTargetSubject(e.target.value)}
            placeholder="Subject Bloom..."
            className="flex-1 bg-transparent border-none focus:ring-0 text-[11px] font-black uppercase text-emerald-700 placeholder-emerald-200 tracking-widest"
          />
          <input 
            type="date"
            value={noteDate}
            onChange={(e) => setNoteDate(e.target.value)}
            className="bg-transparent border-none focus:ring-0 text-[11px] font-bold text-emerald-300 uppercase cursor-pointer tabular-nums"
          />
        </div>

        <textarea
          value={noteText}
          onChange={(e) => setNoteText(e.target.value)}
          placeholder="Capture your stream of thought..."
          className="w-full h-64 p-8 bg-transparent border-none focus:ring-0 text-emerald-950 placeholder-emerald-100 resize-none font-bold text-lg leading-relaxed no-scrollbar"
        />

        <div className="p-6 bg-emerald-50/10 flex flex-col sm:flex-row items-stretch sm:items-center justify-between border-t border-emerald-50 gap-5">
          <div className="flex gap-3 justify-center">
             <ToolButton icon="📝" label="Sum" onClick={handleSummarize} loading={isProcessing === 'summary'} disabled={!noteText.trim()} color="emerald" />
             <ToolButton icon="🃏" label="Cards" onClick={handleFlashcards} loading={isProcessing === 'flashcards'} disabled={!noteText.trim()} color="emerald" />
             <ToolButton icon="❓" label="Quiz" onClick={handleQuiz} loading={isProcessing === 'quiz'} disabled={!noteText.trim()} color="emerald" />
          </div>
          <button
            onClick={saveNote}
            disabled={!noteText.trim()}
            className="bg-emerald-800 text-white px-8 py-5 rounded-[1.8rem] font-black text-[11px] uppercase tracking-[0.2em] shadow-xl shadow-emerald-100 hover:bg-emerald-900 active:scale-95 disabled:opacity-20 transition-all green-glow"
          >
            Archive Insight
          </button>
        </div>
      </div>

      {summary && (
        <div className="p-8 bg-emerald-900 text-emerald-100 rounded-[3rem] animate-slide-up relative overflow-hidden card-texture border border-emerald-800">
          <div className="relative z-10">
            <h4 className="text-[10px] font-black text-emerald-400 uppercase tracking-[0.4em] mb-4 flex items-center gap-3">
              <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
              AI Core Essence
            </h4>
            <div className="text-base leading-relaxed font-bold italic opacity-90">{summary}</div>
          </div>
        </div>
      )}

      <section className="space-y-6">
        <h3 className="text-[11px] font-black text-emerald-900/30 uppercase tracking-[0.4em] px-2">Knowledge Archive</h3>
        <div className="grid grid-cols-1 gap-6">
          {savedNotes.length === 0 ? (
            <div className="text-center py-20 bg-white/40 backdrop-blur-sm rounded-[3.5rem] border-2 border-dashed border-emerald-100">
               <p className="text-[11px] font-black text-emerald-200 uppercase tracking-[0.3em]">Archive is empty</p>
            </div>
          ) : savedNotes.map(note => (
            <div key={note.id} className="bg-white p-8 rounded-[3rem] border border-emerald-50 shadow-sm hover:shadow-xl transition-all flex flex-col group relative overflow-hidden card-texture">
              <div className="flex items-center justify-between mb-5 relative z-10">
                <span className="text-[10px] font-black bg-emerald-50 text-emerald-700 px-4 py-1.5 rounded-full uppercase tracking-widest border border-emerald-100">
                  {note.target}
                </span>
                <button onClick={() => deleteNote(note.id)} className="p-2 text-emerald-100 hover:text-rose-500 transition-all opacity-0 group-hover:opacity-100">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>
              <p className="text-emerald-950 font-bold leading-relaxed line-clamp-3 relative z-10 mb-6">{note.content}</p>
              <div className="flex justify-between items-center border-t border-emerald-50 pt-6 relative z-10">
                <span className="text-[10px] font-black text-emerald-200 uppercase tracking-widest">
                  {new Date(note.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}
                </span>
                <button onClick={() => { setNoteText(note.content); setTargetSubject(note.target); setNoteDate(note.date); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="text-[10px] font-black uppercase text-emerald-600 tracking-widest hover:underline">Revive Scroll</button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

const ToolButton: React.FC<{ icon: string; label: string; onClick: () => void; loading: boolean; disabled: boolean; color: string; }> = ({ icon, label, onClick, loading, disabled }) => (
  <button
    onClick={onClick}
    disabled={disabled || loading}
    className="bg-white border border-emerald-100 px-5 py-3 rounded-[1.2rem] flex items-center gap-2 disabled:opacity-30 transition-all active:scale-95 shadow-sm"
  >
    {loading ? <div className="w-4 h-4 border-2 border-emerald-200 border-t-emerald-600 rounded-full animate-spin" /> : <span>{icon}</span>}
    <span className="text-[10px] font-black uppercase tracking-widest text-emerald-900/60">{label}</span>
  </button>
);

export default StudyNotes;
