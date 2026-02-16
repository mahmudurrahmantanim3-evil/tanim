
import React, { useState } from 'react';
import { Task, Goal, Exam } from '../types';

interface DashboardProps {
  tasks: Task[];
  goals: Goal[];
  streak: number;
  onAddGoal: (goal: Goal) => void;
  onAddExam: (exam: Exam) => void;
  onDeleteGoal: (id: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ tasks, goals, streak, onAddGoal, onAddExam, onDeleteGoal }) => {
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [showExamModal, setShowExamModal] = useState(false);
  const [newGoal, setNewGoal] = useState({ title: '', subject: '' });
  const [newExam, setNewExam] = useState({ subject: '', date: '' });

  const today = new Date().toISOString().split('T')[0];
  const todaysTasks = tasks.filter(t => t.date === today);
  const completedToday = todaysTasks.filter(t => t.isCompleted).length;
  const progressPercent = todaysTasks.length > 0 ? (completedToday / todaysTasks.length) * 100 : 0;

  const submitGoal = () => {
    if (!newGoal.title || !newGoal.subject) return;
    onAddGoal({
      id: `goal-${Date.now()}`,
      title: newGoal.title,
      subject: newGoal.subject,
      deadline: '',
      progress: 0,
      isCompleted: false
    });
    setNewGoal({ title: '', subject: '' });
    setShowGoalModal(false);
  };

  const submitExam = () => {
    if (!newExam.subject || !newExam.date) return;
    onAddExam({
      id: `exam-${Date.now()}`,
      subject: newExam.subject,
      date: newExam.date
    });
    setNewExam({ subject: '', date: '' });
    setShowExamModal(false);
  };

  return (
    <div className="space-y-10">
      <header className="flex items-end justify-between px-1">
        <div>
          <h1 className="text-5xl font-black text-emerald-950 tracking-tighter leading-none mb-3">Study Time</h1>
          <p className="text-emerald-700/60 text-[13px] font-bold flex items-center gap-2">
            <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
            Growth Mindset 🌿
          </p>
        </div>
        <div className="bg-white/70 backdrop-blur-md px-5 py-4 rounded-[2.2rem] flex items-center gap-3 border border-emerald-200/50 shadow-inner card-texture">
          <span className="text-2xl">🌱</span>
          <span className="text-xl font-black text-emerald-900 tabular-nums">{streak}</span>
        </div>
      </header>

      <div className="relative overflow-hidden bg-emerald-900 p-10 rounded-[4rem] text-white shadow-2xl shadow-emerald-200/60 card-texture">
        <div className="relative z-10">
          <div className="flex justify-between items-start mb-8">
             <p className="text-emerald-300 text-[11px] font-black uppercase tracking-[0.4em]">Daily Mission</p>
             <span className="bg-emerald-400/20 text-emerald-300 text-[11px] font-black px-4 py-1.5 rounded-xl border border-emerald-400/30 uppercase tracking-widest">Steady</span>
          </div>
          
          <div className="flex items-baseline gap-4 mb-9">
            <h2 className="text-8xl font-black tracking-tighter leading-none">{completedToday}</h2>
            <div className="flex flex-col">
              <span className="text-emerald-300 font-black text-2xl leading-none">/ {todaysTasks.length}</span>
              <span className="text-emerald-400/60 text-[11px] font-bold uppercase tracking-widest mt-1.5">Missions</span>
            </div>
          </div>

          <div className="w-full bg-emerald-950/40 h-5 rounded-full p-1.5 border border-emerald-800/50 backdrop-blur-sm">
            <div 
              className="bg-emerald-400 h-full rounded-full transition-all duration-1000 ease-out shadow-[0_0_25px_rgba(52,211,153,0.8)]" 
              style={{ width: `${progressPercent}%` }} 
            />
          </div>
          
          <p className="mt-7 text-sm font-semibold text-emerald-100/80 flex items-center gap-2 italic">
             {progressPercent === 100 ? "🍃 Today's potential fully unlocked!" : "🌿 Bloom a little more every day."}
          </p>
        </div>
        
        <div className="absolute top-[-25%] right-[-15%] w-80 h-80 bg-emerald-400 opacity-10 rounded-full blur-[100px]" />
        <div className="absolute bottom-[-15%] left-[-25%] w-72 h-72 bg-emerald-300 opacity-10 rounded-full blur-[90px]" />
      </div>

      <section>
        <div className="flex justify-between items-center mb-7 px-1">
          <h3 className="text-[11px] font-black text-emerald-950/40 uppercase tracking-[0.4em]">Current Ambitions</h3>
          <button 
            onClick={() => setShowGoalModal(true)}
            className="w-14 h-14 bg-emerald-600 text-white rounded-[1.8rem] flex items-center justify-center shadow-xl active:scale-95 transition-all green-glow border-2 border-emerald-500/50"
          >
            <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 4v16m8-8H4" /></svg>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6">
          {goals.length === 0 ? (
             <div className="bg-white/50 backdrop-blur-sm p-16 rounded-[4rem] border-2 border-dashed border-emerald-200 text-center card-texture">
                <p className="text-sm font-black text-emerald-300 uppercase tracking-widest">Plot your first goal</p>
             </div>
          ) : goals.map(goal => (
            <div key={goal.id} className="bg-white p-8 rounded-[3.5rem] border border-emerald-100 premium-shadow group hover:border-emerald-300 transition-all hover:translate-y-[-5px] relative overflow-hidden card-texture">
              <div className="relative z-10">
                <div className="flex justify-between items-start mb-5">
                  <div>
                    <h4 className="font-black text-emerald-950 leading-tight text-2xl mb-2">{goal.title}</h4>
                    <span className="text-[11px] font-black text-emerald-600 bg-emerald-50 px-4 py-2 rounded-xl uppercase tracking-widest border border-emerald-100">
                      {goal.subject}
                    </span>
                  </div>
                  <div className="flex flex-col items-end">
                    <span className="text-xl font-black text-emerald-900 tabular-nums">{goal.progress}%</span>
                    <button onClick={() => onDeleteGoal(goal.id)} className="mt-2 text-rose-300 hover:text-rose-500 transition-colors">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                  </div>
                </div>
                <div className="w-full bg-emerald-50/50 h-3 rounded-full overflow-hidden border border-emerald-100/30">
                  <div className={`h-full transition-all duration-700 bg-emerald-500 rounded-full`} style={{ width: `${goal.progress}%` }} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {(showGoalModal || showExamModal) && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center px-4 pb-12 bg-emerald-950/40 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-emerald-50 w-full max-w-sm rounded-[4rem] p-10 premium-shadow animate-slide-up border border-white/60 card-texture">
            <h3 className="text-3xl font-black text-emerald-900 mb-10">{showGoalModal ? 'Establish Goal' : 'Map Exam'}</h3>
            <div className="space-y-6 mb-12">
              {showGoalModal ? (
                <>
                  <input 
                    type="text" 
                    placeholder="Goal Title" 
                    className="w-full bg-white border border-emerald-100 rounded-[2rem] p-6 text-base font-bold focus:ring-8 focus:ring-emerald-100 outline-none transition-all placeholder-emerald-200"
                    value={newGoal.title}
                    onChange={e => setNewGoal({...newGoal, title: e.target.value})}
                  />
                  <input 
                    type="text" 
                    placeholder="Subject Domain" 
                    className="w-full bg-white border border-emerald-100 rounded-[2rem] p-6 text-base font-bold focus:ring-8 focus:ring-emerald-100 outline-none transition-all placeholder-emerald-200"
                    value={newGoal.subject}
                    onChange={e => setNewGoal({...newGoal, subject: e.target.value})}
                  />
                </>
              ) : (
                <>
                  <input 
                    type="text" 
                    placeholder="Exam Subject" 
                    className="w-full bg-white border border-emerald-100 rounded-[2rem] p-6 text-base font-bold focus:ring-8 focus:ring-emerald-100 outline-none transition-all placeholder-emerald-200"
                    value={newExam.subject}
                    onChange={e => setNewExam({...newExam, subject: e.target.value})}
                  />
                  <input 
                    type="date" 
                    className="w-full bg-white border border-emerald-100 rounded-[2rem] p-6 text-base font-bold focus:ring-8 focus:ring-emerald-100 outline-none transition-all"
                    value={newExam.date}
                    onChange={e => setNewExam({...newExam, date: e.target.value})}
                  />
                </>
              )}
            </div>
            <div className="flex gap-5">
              <button onClick={() => { setShowGoalModal(false); setShowExamModal(false); }} className="flex-1 py-6 text-[12px] font-black uppercase text-emerald-400 active:scale-95 transition-all tracking-widest">Cancel</button>
              <button 
                onClick={showGoalModal ? submitGoal : submitExam} 
                className="flex-[2] py-6 bg-emerald-700 text-white rounded-[2.2rem] text-[12px] font-black uppercase shadow-2xl shadow-emerald-200 active:scale-95 transition-all tracking-widest"
              >
                {showGoalModal ? 'Cultivate' : 'Schedule'}
              </button>
            </div>
          </div>
        </div>
      )}

      <button 
         onClick={() => setShowExamModal(true)}
         className="w-full py-7 bg-white/40 border border-emerald-100 rounded-[3.5rem] shadow-sm flex items-center justify-center gap-5 active:scale-95 transition-all group backdrop-blur-md card-texture"
      >
         <div className="w-12 h-12 rounded-[1.4rem] bg-emerald-800 text-white flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
         </div>
         <span className="text-xs font-black text-emerald-900 uppercase tracking-[0.3em]">Map Future Exam</span>
      </button>
    </div>
  );
};

export default Dashboard;
