
import React, { useState, useEffect, useRef } from 'react';
import { getMotivationalResponse } from '../services/geminiService';

interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

const AIMotivationChat: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>(() => {
    const stored = localStorage.getItem('lumina_chat_history');
    return stored ? JSON.parse(stored) : [
      { id: '1', role: 'model', text: "Peace, seeker. I'm Lumina. How does your garden of knowledge grow today?", timestamp: Date.now() }
    ];
  });
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    localStorage.setItem('lumina_chat_history', JSON.stringify(messages));
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isTyping) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: input,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    const history = messages.slice(-6).map(m => ({ role: m.role, text: m.text }));
    const aiText = await getMotivationalResponse(input, history);

    const aiMsg: Message = {
      id: (Date.now() + 1).toString(),
      role: 'model',
      text: aiText,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, aiMsg]);
    setIsTyping(false);
  };

  return (
    <div className="flex flex-col h-[78vh] animate-slide-up px-1">
      <header className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-3xl font-black text-emerald-950 tracking-tighter">AI Whisper</h2>
          <p className="text-emerald-700/50 text-xs font-bold uppercase tracking-widest">Ancient Wisdom • Modern Focus</p>
        </div>
        <button 
          onClick={() => {
            if(confirm("Fresh soil? (Clear chat)")) {
              setMessages([{ id: '1', role: 'model', text: "Reset complete. What's on your horizon?", timestamp: Date.now() }]);
            }
          }}
          className="p-3 text-emerald-300 hover:text-emerald-600 transition-colors bg-white rounded-2xl border border-emerald-50 shadow-sm"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
        </button>
      </header>

      <div className="flex-1 overflow-y-auto no-scrollbar space-y-5 pr-1 pb-8">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-slide-up`}>
            <div className={`max-w-[88%] px-6 py-5 rounded-[2.2rem] text-[15px] font-semibold leading-relaxed premium-shadow ${
              msg.role === 'user' 
                ? 'bg-emerald-700 text-white rounded-br-none' 
                : 'bg-white border border-emerald-50 text-emerald-950 rounded-bl-none card-texture'
            }`}>
              {msg.text}
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex justify-start animate-pulse">
            <div className="bg-white border border-emerald-50 px-6 py-4 rounded-[1.8rem] flex gap-2">
              <span className="w-2 h-2 bg-emerald-200 rounded-full animate-bounce" />
              <span className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce [animation-delay:0.2s]" />
              <span className="w-2 h-2 bg-emerald-600 rounded-full animate-bounce [animation-delay:0.4s]" />
            </div>
          </div>
        )}
        <div ref={scrollRef} />
      </div>

      <div className="mt-6 relative">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Whisper a struggle..."
          className="w-full bg-white border border-emerald-100 rounded-[2.5rem] py-6 pl-8 pr-20 text-[15px] font-bold text-emerald-950 focus:ring-8 focus:ring-emerald-100 outline-none premium-shadow placeholder-emerald-200"
        />
        <button 
          onClick={handleSend}
          disabled={!input.trim() || isTyping}
          className="absolute right-3 top-3 w-14 h-14 bg-emerald-600 text-white rounded-[1.6rem] flex items-center justify-center shadow-xl active:scale-90 transition-all disabled:opacity-30 green-glow"
        >
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 10l7-7m0 0l7 7m-7-7v18" /></svg>
        </button>
      </div>
    </div>
  );
};

export default AIMotivationChat;
