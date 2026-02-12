import React, { useState } from 'react';
import { X, Sparkles, CheckCircle, Circle, Clock, Trophy } from 'lucide-react';
import { StudySession, Subject } from '../types';
import { getStudyTips } from '../services/geminiService';
import confetti from 'canvas-confetti';

interface SessionModalProps {
  session: StudySession;
  subject: Subject;
  onClose: () => void;
  onToggleComplete: (id: string) => void;
}

const SessionModal: React.FC<SessionModalProps> = ({ session, subject, onClose, onToggleComplete }) => {
  const [tips, setTips] = useState<string | null>(null);
  const [loadingTips, setLoadingTips] = useState(false);

  const handleGetTips = async () => {
    setLoadingTips(true);
    const result = await getStudyTips(subject.name, session.topic);
    setTips(result);
    setLoadingTips(false);
  };

  const handleComplete = () => {
    if (!session.completed) {
      // Trigger confetti
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: [subject.color, '#FFD700', '#ffffff']
      });
    }
    onToggleComplete(session.id);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden transform transition-all scale-100 relative">
        
        {/* Header */}
        <div className="relative h-28 flex items-end p-6" style={{ backgroundColor: subject.color }}>
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 p-2 bg-white/20 hover:bg-white/30 rounded-full text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          
          <div className="w-full">
            <div className="flex justify-between items-end">
                <h2 className="text-3xl font-bold text-white tracking-tight drop-shadow-md">{subject.name}</h2>
                {!session.completed && (
                    <div className="bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-white text-xs font-bold flex items-center gap-1 border border-white/30">
                        <Trophy className="w-3 h-3 text-yellow-300" />
                        +50 XP
                    </div>
                )}
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="p-6">
          <div className="flex items-start justify-between mb-6">
            <div>
              <p className="text-sm font-medium text-slate-500 uppercase tracking-wide mb-1">Topic</p>
              <h3 className="text-lg font-semibold text-slate-800 leading-tight">{session.topic}</h3>
            </div>
            <div className="text-right">
              <p className="text-sm font-medium text-slate-500 uppercase tracking-wide mb-1">Duration</p>
              <div className="flex items-center gap-1.5 text-slate-800 font-semibold">
                <Clock className="w-4 h-4 text-indigo-500" />
                {session.durationMinutes} min
              </div>
            </div>
          </div>

          {/* Action Button: Toggle Complete */}
          <button
            onClick={handleComplete}
            className={`w-full flex items-center justify-center gap-3 py-4 rounded-xl font-bold text-lg transition-all mb-6 transform hover:scale-[1.02] active:scale-[0.98] shadow-md
              ${session.completed 
                ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200 ring-2 ring-emerald-200' 
                : 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white hover:from-indigo-700 hover:to-violet-700 shadow-indigo-200'}`}
          >
            {session.completed ? <CheckCircle className="w-6 h-6" /> : <Circle className="w-6 h-6" />}
            {session.completed ? 'Session Completed!' : 'Complete Session (+50 XP)'}
          </button>

          {/* AI Tips Section */}
          <div className="bg-slate-50 rounded-xl p-5 border border-slate-100 relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-1 h-full bg-indigo-500"></div>
            <div className="flex items-center justify-between mb-3 relative z-10">
              <h4 className="font-semibold text-slate-800 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-500" />
                Smart Tips
              </h4>
              {!tips && !loadingTips && (
                <button 
                  onClick={handleGetTips}
                  className="text-xs font-semibold bg-indigo-100 text-indigo-700 px-3 py-1.5 rounded-full hover:bg-indigo-200 transition-colors"
                >
                  Ask AI
                </button>
              )}
            </div>
            
            {loadingTips && (
              <div className="flex items-center gap-2 text-indigo-600 text-sm py-2">
                <span className="animate-spin text-xl">✨</span> Analyzing subject matter...
              </div>
            )}
            
            {tips && (
              <div className="prose prose-sm prose-indigo text-slate-700 leading-relaxed animate-in fade-in slide-in-from-bottom-2">
                <p>{tips}</p>
              </div>
            )}
            
            {!tips && !loadingTips && (
              <p className="text-sm text-slate-500">
                Stuck? Get personalized AI advice for studying {session.topic}.
              </p>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};

export default SessionModal;