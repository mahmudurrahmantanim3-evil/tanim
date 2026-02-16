
import React from 'react';
import { Exam } from '../types';

interface ExamCountdownProps {
  exams: Exam[];
}

const ExamCountdown: React.FC<ExamCountdownProps> = ({ exams }) => {
  const calculateDaysLeft = (dateStr: string) => {
    const d1 = new Date(dateStr);
    const d2 = new Date();
    // Normalize to midnight for accurate day counting
    d1.setHours(0,0,0,0);
    d2.setHours(0,0,0,0);
    const diff = d1.getTime() - d2.getTime();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  };

  if (exams.length === 0) return null;

  return (
    <section className="mt-8 px-1">
      <h3 className="text-[11px] font-black text-emerald-900/40 uppercase tracking-[0.4em] mb-5">Upcoming Horizons</h3>
      <div className="flex gap-5 overflow-x-auto pb-6 no-scrollbar snap-x snap-mandatory -mx-1 px-1">
        {exams.map(exam => {
          const daysLeft = calculateDaysLeft(exam.date);
          const isUrgent = daysLeft <= 7;
          
          return (
            <div 
              key={exam.id} 
              className={`min-w-[160px] p-7 rounded-[3rem] border transition-all snap-start shadow-sm flex flex-col items-center text-center card-texture ${isUrgent ? 'bg-rose-50 border-rose-100 green-glow shadow-rose-100' : 'bg-white border-emerald-50 premium-shadow'}`}
            >
              <p className={`text-[10px] font-black uppercase tracking-widest mb-3 ${isUrgent ? 'text-rose-600' : 'text-emerald-300'}`}>
                {exam.subject}
              </p>
              <div className="flex items-baseline gap-1.5">
                <span className={`text-4xl font-black tabular-nums tracking-tighter ${isUrgent ? 'text-rose-700' : 'text-emerald-950'}`}>
                  {daysLeft}
                </span>
                <span className={`text-[10px] font-black uppercase ${isUrgent ? 'text-rose-400' : 'text-emerald-200'}`}>Days</span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default ExamCountdown;
