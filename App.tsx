import React, { useState, useEffect } from 'react';
import { Subject, StudySession } from './types';
import { generateStudySchedule, rebalanceSchedule } from './services/geminiService';
import SubjectForm from './components/SubjectForm';
import CalendarView from './components/CalendarView';
import Dashboard from './components/Dashboard';
import Mascot from './components/Mascot';
import { GraduationCap, LayoutGrid, Calendar as CalendarIcon, Settings, Trophy, Star } from 'lucide-react';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'calendar' | 'dashboard' | 'subjects'>('subjects');
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [sessions, setSessions] = useState<StudySession[]>([]);
  const [points, setPoints] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isRebalancing, setIsRebalancing] = useState(false);
  
  // Mascot State
  const [mascotMood, setMascotMood] = useState<'idle' | 'happy' | 'thinking' | 'sleeping'>('idle');

  // Leveling Logic: 500 XP per level
  const XP_PER_LEVEL = 500;
  const level = Math.floor(points / XP_PER_LEVEL) + 1;
  const xpIntoLevel = points % XP_PER_LEVEL;
  const progressPercent = (xpIntoLevel / XP_PER_LEVEL) * 100;

  // Load from local storage
  useEffect(() => {
    const savedSubjects = localStorage.getItem('smartStudySubjects');
    const savedSessions = localStorage.getItem('smartStudySessions');
    const savedPoints = localStorage.getItem('smartStudyPoints');
    
    if (savedSubjects) setSubjects(JSON.parse(savedSubjects));
    if (savedSessions) setSessions(JSON.parse(savedSessions));
    if (savedPoints) setPoints(parseInt(savedPoints, 10));
  }, []);

  // Save to local storage
  useEffect(() => {
    localStorage.setItem('smartStudySubjects', JSON.stringify(subjects));
    localStorage.setItem('smartStudySessions', JSON.stringify(sessions));
    localStorage.setItem('smartStudyPoints', points.toString());
  }, [subjects, sessions, points]);

  // Mascot idle behavior
  useEffect(() => {
    const timer = setInterval(() => {
       if (mascotMood === 'happy' || mascotMood === 'thinking') return;
       // 10% chance to sleep for a bit
       if (Math.random() > 0.9) {
           setMascotMood('sleeping');
           setTimeout(() => setMascotMood('idle'), 4000);
       }
    }, 10000);
    return () => clearInterval(timer);
  }, [mascotMood]);

  const handleGeneratePlan = async () => {
    setIsGenerating(true);
    setMascotMood('thinking');
    try {
      const today = new Date().toISOString().split('T')[0];
      const newSessions = await generateStudySchedule(subjects, today);
      setSessions(newSessions);
      setActiveTab('calendar');
      setMascotMood('happy');
      setTimeout(() => setMascotMood('idle'), 3000);
    } catch (error) {
      alert("Failed to generate plan. Please ensure your API Key is valid and try again.");
      setMascotMood('idle');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRebalance = async () => {
    setIsRebalancing(true);
    setMascotMood('thinking');
    try {
      const today = new Date().toISOString().split('T')[0];
      const history = sessions.filter(s => s.completed || s.date < today);
      const newFutureSessions = await rebalanceSchedule(subjects, sessions, today);
      setSessions([...history, ...newFutureSessions]);
      setMascotMood('happy');
      setTimeout(() => setMascotMood('idle'), 3000);
    } catch (error) {
      console.error(error);
      alert("Failed to rebalance schedule.");
      setMascotMood('idle');
    } finally {
      setIsRebalancing(false);
    }
  };

  const handleToggleComplete = (id: string) => {
    setSessions(prevSessions => {
      const session = prevSessions.find(s => s.id === id);
      if (!session) return prevSessions;

      // Logic: If marking as complete, add 50 XP
      if (!session.completed) {
        setPoints(p => p + 50);
        setMascotMood('happy');
        setTimeout(() => setMascotMood('idle'), 3000);
      } else {
        setPoints(p => Math.max(0, p - 50));
      }

      return prevSessions.map(s => 
        s.id === id ? { ...s, completed: !s.completed } : s
      );
    });
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row font-sans">
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-72 bg-slate-900 text-white flex-shrink-0 flex flex-col relative overflow-hidden">
        {/* Decorative Background Elements */}
        <div className="absolute top-0 left-0 w-full h-32 bg-indigo-600/10 rounded-b-[50%] blur-3xl"></div>

        <div className="p-6 relative z-10 flex flex-col items-center">
          <div className="flex items-center gap-3 text-indigo-400 mb-6 w-full">
            <GraduationCap className="w-8 h-8" />
            <div>
                <h1 className="text-xl font-bold tracking-tight text-white leading-none">SmartStudy</h1>
                <p className="text-[10px] text-slate-400">AI Planner</p>
            </div>
          </div>
          
          {/* Mascot Section */}
          <div className="mb-6">
             <Mascot mood={mascotMood} />
          </div>

          {/* Gamer Profile Card */}
          <div className="w-full bg-slate-800/50 rounded-xl p-4 border border-slate-700/50 backdrop-blur-sm relative overflow-hidden group mb-2">
            <div className="absolute -right-4 -top-4 bg-indigo-500/20 w-24 h-24 rounded-full blur-2xl group-hover:bg-indigo-500/30 transition-all"></div>
            
            <div className="flex justify-between items-end mb-2 relative z-10">
              <div>
                <p className="text-xs text-indigo-300 font-bold uppercase tracking-wider mb-0.5">Level {level}</p>
                <div className="text-xl font-black text-white flex items-center gap-2">
                   {points} XP
                </div>
              </div>
              <Trophy className="w-5 h-5 text-yellow-400 drop-shadow-[0_0_8px_rgba(250,204,21,0.5)]" />
            </div>

            <div className="relative h-2 bg-slate-700 rounded-full overflow-hidden mb-1">
              <div 
                className="absolute top-0 left-0 h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 transition-all duration-1000 ease-out"
                style={{ width: `${progressPercent}%` }}
              ></div>
            </div>
            <p className="text-[10px] text-right text-slate-500">{XP_PER_LEVEL - xpIntoLevel} XP to next level</p>
          </div>
        </div>

        <nav className="flex-1 px-4 space-y-2 relative z-10">
          <button
            onClick={() => setActiveTab('subjects')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200
              ${activeTab === 'subjects' 
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/50 translate-x-1' 
                : 'text-slate-400 hover:bg-slate-800 hover:text-white hover:translate-x-1'}`}
          >
            <Settings className="w-5 h-5" /> Setup Subjects
          </button>
          
          <button
            onClick={() => setActiveTab('calendar')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200
              ${activeTab === 'calendar' 
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/50 translate-x-1' 
                : 'text-slate-400 hover:bg-slate-800 hover:text-white hover:translate-x-1'}`}
          >
            <CalendarIcon className="w-5 h-5" /> Mission Calendar
          </button>

          <button
            onClick={() => setActiveTab('dashboard')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200
              ${activeTab === 'dashboard' 
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/50 translate-x-1' 
                : 'text-slate-400 hover:bg-slate-800 hover:text-white hover:translate-x-1'}`}
          >
            <LayoutGrid className="w-5 h-5" /> Stats & Achievements
          </button>
        </nav>

        <div className="p-6 border-t border-slate-800/50 text-xs text-slate-500 relative z-10 text-center">
          <p>&copy; 2024 Smart Study App</p>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 bg-slate-50 overflow-y-auto h-screen relative">
        <div className="max-w-7xl mx-auto p-6 md:p-12">
          
          <header className="mb-8">
            <h2 className="text-3xl md:text-4xl font-extrabold text-slate-800 tracking-tight">
              {activeTab === 'subjects' && 'Setup Your Campaign'}
              {activeTab === 'calendar' && 'Mission Schedule'}
              {activeTab === 'dashboard' && 'Player Statistics'}
            </h2>
            <p className="text-slate-500 mt-2 text-lg">
              {activeTab === 'subjects' && 'Define your subjects to generate the ultimate strategy.'}
              {activeTab === 'calendar' && 'Select a day on the calendar and swipe missions right to complete them.'}
              {activeTab === 'dashboard' && 'Track your performance and study velocity.'}
            </p>
          </header>

          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            {activeTab === 'subjects' && (
              <div className="max-w-3xl">
                <SubjectForm 
                  subjects={subjects} 
                  setSubjects={setSubjects} 
                  onGenerate={handleGeneratePlan}
                  isGenerating={isGenerating}
                />
              </div>
            )}

            {activeTab === 'calendar' && (
              <CalendarView 
                subjects={subjects} 
                sessions={sessions} 
                onToggleComplete={handleToggleComplete}
                onRebalance={handleRebalance}
                isRebalancing={isRebalancing}
              />
            )}

            {activeTab === 'dashboard' && (
              <Dashboard 
                subjects={subjects} 
                sessions={sessions}
              />
            )}
          </div>

        </div>
      </main>
    </div>
  );
};

export default App;