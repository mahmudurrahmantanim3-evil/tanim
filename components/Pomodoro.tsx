
import React, { useState, useEffect, useRef } from 'react';

const Pomodoro: React.FC = () => {
  const [studyDuration, setStudyDuration] = useState(() => Number(localStorage.getItem('lumina_pomodoro_study')) || 25);
  const [breakDuration, setBreakDuration] = useState(() => Number(localStorage.getItem('lumina_pomodoro_break')) || 5);
  const [mode, setMode] = useState<'study' | 'break'>(() => (localStorage.getItem('lumina_pomo_mode') as any) || 'study');
  const [minutes, setMinutes] = useState(mode === 'study' ? studyDuration : breakDuration);
  const [seconds, setSeconds] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isActive) {
      setMinutes(mode === 'study' ? studyDuration : breakDuration);
      setSeconds(0);
    }
    localStorage.setItem('lumina_pomo_mode', mode);
  }, [studyDuration, breakDuration, mode, isActive]);

  useEffect(() => {
    localStorage.setItem('lumina_pomodoro_study', studyDuration.toString());
    localStorage.setItem('lumina_pomodoro_break', breakDuration.toString());
  }, [studyDuration, breakDuration]);

  useEffect(() => {
    if (isActive) {
      timerRef.current = window.setInterval(() => {
        if (seconds > 0) {
          setSeconds(s => s - 1);
        } else if (minutes > 0) {
          setMinutes(m => m - 1);
          setSeconds(59);
        } else {
          handleComplete();
        }
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [isActive, minutes, seconds]);

  const handleComplete = () => {
    setIsActive(false);
    // @ts-ignore
    confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 }, colors: ['#059669', '#10b981', '#ffffff'] });
    const nextMode = mode === 'study' ? 'break' : 'study';
    setMode(nextMode);
  };

  const toggleTimer = () => setIsActive(!isActive);
  const resetTimer = () => { setIsActive(false); setSeconds(0); setMinutes(mode === 'study' ? studyDuration : breakDuration); };

  const adjustDuration = (amount: number) => {
    if (isActive) return;
    if (mode === 'study') setStudyDuration(prev => Math.max(1, Math.min(prev + amount, 180)));
    else setBreakDuration(prev => Math.max(1, Math.min(prev + amount, 60)));
  };

  return (
    <div className="flex flex-col items-center justify-center space-y-12 py-12 animate-slide-up px-2">
      <div className="flex bg-emerald-950/10 p-2 rounded-[3rem] border border-emerald-950/5 w-full max-w-[300px] backdrop-blur-sm">
        <button 
          onClick={() => { setMode('study'); setIsActive(false); }}
          className={`flex-1 px-5 py-4 rounded-[2.5rem] text-[11px] font-black uppercase tracking-[0.25em] transition-all duration-300 ${mode === 'study' ? 'bg-emerald-700 text-white shadow-lg' : 'text-emerald-900/40'}`}
        >
          Deep Focus
        </button>
        <button 
          onClick={() => { setMode('break'); setIsActive(false); }}
          className={`flex-1 px-5 py-4 rounded-[2.5rem] text-[11px] font-black uppercase tracking-[0.25em] transition-all duration-300 ${mode === 'break' ? 'bg-emerald-700 text-white shadow-lg' : 'text-emerald-900/40'}`}
        >
          Rest
        </button>
      </div>

      <div className="relative group">
        <div className={`absolute -inset-10 rounded-full border-2 border-dashed transition-all duration-[2s] ${isActive ? 'border-emerald-300 animate-[spin_60s_linear_infinite] opacity-100' : 'border-emerald-100 opacity-30'}`} />
        <div className={`w-80 h-80 rounded-full border-[14px] bg-white flex flex-col items-center justify-center shadow-[0_30px_60px_-15px_rgba(6,78,59,0.15)] transition-all duration-1000 ${isActive ? 'border-emerald-600 scale-105' : 'border-emerald-50'}`}>
          <div className="text-center relative">
            <span className={`text-[94px] font-black tabular-nums tracking-tighter leading-none transition-colors duration-500 ${isActive ? 'text-emerald-700' : 'text-emerald-950'}`}>
              {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
            </span>
            <div className="flex items-center justify-center gap-3 mt-6">
              <span className={`w-2.5 h-2.5 rounded-full ${isActive ? 'bg-emerald-500 animate-pulse' : 'bg-emerald-100'}`} />
              <p className="text-emerald-900/30 font-black uppercase tracking-[0.5em] text-[10px] translate-y-0.5">
                {mode === 'study' ? 'Sowing Seeds' : 'Quiet Harvest'}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className={`bg-white/80 backdrop-blur-md px-10 py-7 rounded-[3.5rem] border border-emerald-50 premium-shadow transition-all duration-500 ${isActive ? 'opacity-20 pointer-events-none scale-95' : 'opacity-100'} card-texture`}>
        <label className="text-[10px] font-black uppercase text-emerald-900/30 tracking-[0.4em] block text-center mb-6">Duration Control</label>
        <div className="flex items-center gap-10">
          <button onClick={() => adjustDuration(-5)} className="w-14 h-14 bg-emerald-50 rounded-[1.5rem] flex items-center justify-center text-emerald-700 active:scale-90 transition-all border border-emerald-100/50">
            <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M20 12H4" /></svg>
          </button>
          <div className="flex flex-col items-center">
             <span className="text-5xl font-black text-emerald-900 tracking-tighter">{mode === 'study' ? studyDuration : breakDuration}</span>
             <span className="text-[11px] font-black text-emerald-300 uppercase tracking-widest mt-2">Mins</span>
          </div>
          <button onClick={() => adjustDuration(5)} className="w-14 h-14 bg-emerald-50 rounded-[1.5rem] flex items-center justify-center text-emerald-700 active:scale-90 transition-all border border-emerald-100/50">
            <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 4v16m8-8H4" /></svg>
          </button>
        </div>
      </div>

      <div className="flex gap-5 w-full max-w-sm pt-6">
        <button onClick={toggleTimer} className={`flex-1 py-7 rounded-[2.5rem] font-black text-[11px] uppercase tracking-[0.35em] shadow-2xl transition-all active:scale-95 flex items-center justify-center gap-5 ${isActive ? 'bg-emerald-950 text-white' : 'bg-emerald-600 text-white shadow-emerald-200 green-glow'}`}>
          {isActive ? (
            <><svg className="w-7 h-7" fill="currentColor" viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" /></svg><span>Pause</span></>
          ) : (
            <><svg className="w-7 h-7" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg><span>Breathe</span></>
          )}
        </button>
        <button onClick={resetTimer} className="w-24 h-24 bg-white border border-emerald-100 rounded-[3rem] flex items-center justify-center text-emerald-300 hover:text-emerald-600 active:scale-90 transition-all premium-shadow group">
          <svg className="w-9 h-9 transition-transform group-hover:rotate-[-45deg]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        </button>
      </div>
    </div>
  );
};

export default Pomodoro;
