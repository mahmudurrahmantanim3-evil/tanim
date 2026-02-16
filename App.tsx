
import React, { useState, useEffect } from 'react';
import Dashboard from './components/Dashboard';
import Pomodoro from './components/Pomodoro';
import StudyNotes from './components/StudyNotes';
import Planner from './components/Planner';
import ExamCountdown from './components/ExamCountdown';
import AIMotivationChat from './components/AIMotivationChat';
import { Task, Goal, Exam, StudySuggestion } from './types';
import { getAISuggestions } from './services/geminiService';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'home' | 'planner' | 'focus' | 'notes' | 'social'>(() => 
    (localStorage.getItem('lumina_active_tab') as any) || 'home'
  );
  
  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem('lumina_tasks');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [goals, setGoals] = useState<Goal[]>(() => {
    const saved = localStorage.getItem('lumina_goals');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [exams, setExams] = useState<Exam[]>(() => {
    const saved = localStorage.getItem('lumina_exams');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [suggestions, setSuggestions] = useState<StudySuggestion[]>([]);
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);

  useEffect(() => {
    localStorage.setItem('lumina_tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('lumina_goals', JSON.stringify(goals));
  }, [goals]);

  useEffect(() => {
    localStorage.setItem('lumina_exams', JSON.stringify(exams));
  }, [exams]);

  useEffect(() => {
    localStorage.setItem('lumina_active_tab', activeTab);
  }, [activeTab]);

  useEffect(() => {
    if (activeTab === 'home' && (tasks.length > 0 || goals.length > 0)) {
      const fetchAI = async () => {
        setIsLoadingSuggestions(true);
        try {
          const subjects = goals.map(g => g.subject);
          const nextExam = exams.length > 0 ? exams[0].date : new Date().toISOString().split('T')[0];
          const res = await getAISuggestions(subjects.length > 0 ? subjects : ['General Study'], nextExam);
          setSuggestions(res);
        } catch (e) {
          console.error(e);
        } finally {
          setIsLoadingSuggestions(false);
        }
      };
      fetchAI();
    }
  }, [activeTab]);

  const handleToggleTask = (id: string) => {
    setTasks(prev => prev.map(t => {
      if (t.id === id) {
        const newState = !t.isCompleted;
        if (newState) {
          // @ts-ignore
          confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.8 },
            colors: ['#059669', '#10b981', '#ffffff']
          });
        }
        return { ...t, isCompleted: newState };
      }
      return t;
    }));
  };

  const handleAddTask = (taskData: Partial<Task>) => {
    const newTask: Task = {
      id: `task-${Date.now()}`,
      title: taskData.title || 'Untitled Task',
      date: taskData.date || new Date().toISOString().split('T')[0],
      durationMinutes: taskData.durationMinutes || 45,
      isCompleted: false,
      category: (taskData.category as any) || 'study'
    };
    setTasks(prev => [newTask, ...prev]);
  };

  const handleDeleteTask = (id: string) => {
    if (confirm("Remove this focus task?")) {
      setTasks(prev => prev.filter(t => t.id !== id));
    }
  };

  const handleAddGoal = (goal: Goal) => {
    setGoals(prev => [goal, ...prev]);
  };

  const handleDeleteGoal = (id: string) => {
    if (confirm("Remove this ambition?")) {
      setGoals(prev => prev.filter(g => g.id !== id));
    }
  };

  const handleAddExam = (exam: Exam) => {
    setExams(prev => [...prev, exam].sort((a, b) => a.date.localeCompare(b.date)));
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'home':
        return (
          <div className="space-y-8 animate-slide-up pb-10">
            <Dashboard 
              tasks={tasks} 
              goals={goals} 
              streak={tasks.filter(t => t.isCompleted).length > 0 ? 3 : 0} 
              onAddGoal={handleAddGoal}
              onAddExam={handleAddExam}
              onDeleteGoal={handleDeleteGoal}
            />
            {exams.length > 0 && <ExamCountdown exams={exams} />}
            <section className="px-1">
              <h3 className="text-[11px] font-black text-emerald-950/30 uppercase tracking-[0.4em] mb-5">AI Personalized Strategy</h3>
              {isLoadingSuggestions ? (
                <div className="flex items-center gap-4 bg-white/60 backdrop-blur-md p-7 rounded-[2.5rem] border border-emerald-100/50 premium-shadow">
                  <div className="w-5 h-5 border-[3px] border-emerald-100 border-t-emerald-600 rounded-full animate-spin" />
                  <span className="text-sm font-semibold text-emerald-600/60 italic">Mapping your growth...</span>
                </div>
              ) : suggestions.length > 0 ? (
                <div className="space-y-4">
                  {suggestions.map((s, i) => (
                    <div key={i} className="bg-white p-7 rounded-[3rem] premium-shadow border-l-[6px] border-l-emerald-500 card-texture">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-black text-emerald-950 text-base leading-tight flex-1 pr-4">{s.title}</h4>
                        <span className={`text-[9px] px-2.5 py-1 rounded-lg font-black uppercase tracking-wider ${s.priority === 'High' ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-600'}`}>{s.priority}</span>
                      </div>
                      <p className="text-sm text-emerald-800/70 leading-relaxed font-medium">{s.description}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-emerald-100/30 p-12 rounded-[4rem] text-center border border-emerald-100/50 backdrop-blur-sm card-texture">
                   <div className="w-16 h-16 bg-white rounded-[2rem] flex items-center justify-center mx-auto mb-5 shadow-sm">
                      <svg className="w-8 h-8 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                   </div>
                  <p className="text-[11px] font-black text-emerald-600 mb-2 uppercase tracking-[0.25em]">Unlock Potential</p>
                  <p className="text-sm text-emerald-800/50 font-medium">Add subjects or exam dates to receive personalized study blocks.</p>
                </div>
              )}
            </section>
          </div>
        );
      case 'planner':
        return <Planner tasks={tasks} onAddTask={handleAddTask} onToggleTask={handleToggleTask} onDeleteTask={handleDeleteTask} />;
      case 'focus':
        return <Pomodoro />;
      case 'notes':
        return <StudyNotes onFlashcardsGenerated={() => {}} onQuizGenerated={() => {}} />;
      case 'social':
        return <AIMotivationChat />;
      default:
        return null;
    }
  };

  return (
    <div className="flex-1 flex flex-col relative w-full overflow-hidden">
      <main className="flex-1 px-6 pt-12 pb-32 overflow-y-auto no-scrollbar">
        {renderContent()}
      </main>

      <div className="fixed bottom-6 left-0 right-0 px-6 z-50 pointer-events-none">
        <nav className="max-w-md mx-auto glass px-7 py-5 flex justify-between items-center rounded-[3.8rem] shadow-[0_35px_80px_-15px_rgba(6,78,59,0.25)] pointer-events-auto border-2 border-white/40">
          <NavButton active={activeTab === 'home'} onClick={() => setActiveTab('home')} icon={<svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>} />
          <NavButton active={activeTab === 'planner'} onClick={() => setActiveTab('planner')} icon={<svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>} />
          <button 
            className={`w-16 h-16 rounded-[2.2rem] flex items-center justify-center transition-all duration-300 shadow-xl active:scale-90 relative ${activeTab === 'focus' ? 'bg-emerald-700 text-white green-glow' : 'bg-white text-emerald-500 border border-emerald-100'}`}
            onClick={() => setActiveTab('focus')}
          >
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          </button>
          <NavButton active={activeTab === 'notes'} onClick={() => setActiveTab('notes')} icon={<svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>} />
          <NavButton active={activeTab === 'social'} onClick={() => setActiveTab('social')} icon={<svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>} />
        </nav>
      </div>
    </div>
  );
};

const NavButton: React.FC<{ active: boolean; onClick: () => void; icon: React.ReactNode }> = ({ active, onClick, icon }) => (
  <button onClick={onClick} className={`p-4 rounded-[1.4rem] transition-all active:scale-90 flex items-center justify-center ${active ? 'text-emerald-700 bg-emerald-50/50' : 'text-emerald-300'}`}>
    {icon}
  </button>
);

export default App;
