
import React, { useState, useEffect } from 'react';
import { Task } from '../types';

interface PlannerProps {
  tasks: Task[];
  onAddTask: (task: Partial<Task>) => void;
  onToggleTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
}

const Planner: React.FC<PlannerProps> = ({ tasks, onAddTask, onToggleTask, onDeleteTask }) => {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [isAdding, setIsAdding] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [taskDuration, setTaskDuration] = useState(45);
  const [taskCategory, setTaskCategory] = useState<'study' | 'review' | 'exam' | 'break'>('study');

  const filteredTasks = tasks.filter(t => t.date === selectedDate);

  const handleAdd = () => {
    if (!newTaskTitle.trim()) return;
    onAddTask({
      title: newTaskTitle,
      date: selectedDate,
      durationMinutes: taskDuration,
      isCompleted: false,
      category: taskCategory
    });
    setNewTaskTitle('');
    setIsAdding(false);
  };

  const getDates = () => {
    const dates = [];
    for (let i = -3; i < 7; i++) {
      const d = new Date();
      d.setDate(d.getDate() + i);
      dates.push(d.toISOString().split('T')[0]);
    }
    return dates;
  };

  return (
    <div className="space-y-12 pb-24 animate-slide-up">
      <header className="flex items-center justify-between">
        <div>
          <h2 className="text-4xl font-black text-emerald-950 tracking-tighter">Timeline</h2>
          <p className="text-emerald-700/50 text-[13px] font-bold uppercase tracking-widest mt-1">Focus Schedule</p>
        </div>
        <button 
          onClick={() => setIsAdding(!isAdding)}
          className={`w-16 h-16 rounded-[2.2rem] flex items-center justify-center shadow-2xl transition-all active:scale-90 border-2 ${isAdding ? 'bg-rose-500 border-rose-300 text-white rotate-45' : 'bg-emerald-950 border-emerald-800 text-white shadow-emerald-300'}`}
        >
          <svg className="w-9 h-9" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 4v16m8-8H4" /></svg>
        </button>
      </header>

      <div className="flex gap-4 overflow-x-auto no-scrollbar py-6 -mx-2 px-2 snap-x">
        {getDates().map(date => {
          const d = new Date(date);
          const isSelected = date === selectedDate;
          const isToday = date === new Date().toISOString().split('T')[0];
          
          return (
            <button 
              key={date}
              onClick={() => setSelectedDate(date)}
              className={`flex flex-col items-center min-w-[88px] py-9 rounded-[3.2rem] border-2 transition-all duration-300 snap-center ${isSelected ? 'bg-emerald-700 border-emerald-500 text-white shadow-2xl scale-110 z-10' : 'bg-white border-emerald-50 text-emerald-950/40'}`}
            >
              <span className={`text-[10px] font-black uppercase tracking-[0.25em] mb-3 ${isSelected ? 'text-emerald-300' : 'text-emerald-200'}`}>
                {d.toLocaleDateString('en-US', { weekday: 'short' })}
              </span>
              <span className="text-3xl font-black tabular-nums tracking-tighter">{d.getDate()}</span>
              {isToday && <span className={`w-1.5 h-1.5 rounded-full mt-2 ${isSelected ? 'bg-white' : 'bg-emerald-400'}`} />}
            </button>
          );
        })}
      </div>

      {isAdding && (
        <div className="bg-white p-10 rounded-[4rem] border border-emerald-100 premium-shadow animate-slide-up space-y-8 card-texture">
          <input 
            autoFocus
            className="w-full bg-transparent border-none focus:ring-0 text-3xl font-black text-emerald-950 placeholder-emerald-100 p-0"
            placeholder="Plan focus..."
            value={newTaskTitle}
            onChange={(e) => setNewTaskTitle(e.target.value)}
          />
          <div className="space-y-6">
             <div className="flex bg-emerald-50 p-2 rounded-[2.2rem] gap-2 border border-emerald-100/50">
              {(['study', 'review', 'break'] as const).map((cat) => (
                <button
                  key={cat}
                  onClick={() => setTaskCategory(cat)}
                  className={`flex-1 py-5 rounded-[1.8rem] text-[10px] font-black uppercase transition-all ${taskCategory === cat ? 'bg-emerald-700 text-white shadow-lg' : 'text-emerald-800/30'}`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
          <button onClick={handleAdd} disabled={!newTaskTitle.trim()} className="w-full bg-emerald-900 text-white py-7 rounded-[2.5rem] font-black text-[11px] uppercase tracking-[0.4em] shadow-2xl active:scale-95 transition-all disabled:opacity-20 green-glow">Confirm Route</button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6">
        {filteredTasks.length === 0 && !isAdding ? (
          <div className="text-center py-24 bg-white/40 rounded-[4rem] border-2 border-dashed border-emerald-100 card-texture">
             <p className="text-[11px] font-black text-emerald-200 uppercase tracking-[0.4em]">A Quiet Glade</p>
          </div>
        ) : filteredTasks.map(task => (
          <div key={task.id} className={`flex items-center gap-6 p-7 rounded-[3.5rem] border transition-all ${task.isCompleted ? 'bg-emerald-50/50 border-emerald-100 opacity-60 scale-[0.98]' : 'bg-white border-emerald-50 premium-shadow'}`}>
            <button 
              onClick={() => onToggleTask(task.id)} 
              className={`w-14 h-14 rounded-[1.8rem] border-4 flex items-center justify-center shrink-0 ${task.isCompleted ? 'bg-emerald-600 border-emerald-600 text-white' : 'bg-emerald-50 border-emerald-100 text-transparent'}`}
            >
              <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={5} d="M5 13l4 4L19 7" /></svg>
            </button>
            <div className="flex-1">
              <h4 className={`text-xl font-black text-emerald-950 ${task.isCompleted ? 'line-through opacity-40' : ''}`}>{task.title}</h4>
              <p className="text-[11px] font-black text-emerald-600/50 uppercase tracking-widest mt-1">{task.category} • {task.durationMinutes}m</p>
            </div>
            <button onClick={() => onDeleteTask(task.id)} className="p-3 text-emerald-200 hover:text-rose-500 active:scale-90 transition-all">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Planner;
