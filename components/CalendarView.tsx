import React, { useState } from 'react';
import { Subject, StudySession } from '../types';
import { ChevronLeft, ChevronRight, RefreshCw, CalendarDays } from 'lucide-react';
import SessionModal from './SessionModal';
import SwipeableSessionItem from './SwipeableSessionItem';

interface CalendarViewProps {
  subjects: Subject[];
  sessions: StudySession[];
  onToggleComplete: (id: string) => void;
  onRebalance: () => void;
  isRebalancing: boolean;
}

const CalendarView: React.FC<CalendarViewProps> = ({ 
  subjects, 
  sessions, 
  onToggleComplete,
  onRebalance,
  isRebalancing
}) => {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);

  if (sessions.length === 0) {
    return (
      <div className="text-center py-20 text-slate-400 bg-white rounded-xl border border-dashed border-slate-300">
        <p>No study plan generated yet.</p>
        <p className="text-sm">Add subjects and click generate to start.</p>
      </div>
    );
  }

  // Helper to get days in current month
  const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

  const currentYear = selectedDate.getFullYear();
  const currentMonth = selectedDate.getMonth();
  const daysInMonth = getDaysInMonth(currentYear, currentMonth);
  const firstDay = getFirstDayOfMonth(currentYear, currentMonth);

  // Group sessions by date
  const sessionsByDate: Record<string, StudySession[]> = {};
  sessions.forEach(s => {
    if (!sessionsByDate[s.date]) sessionsByDate[s.date] = [];
    sessionsByDate[s.date].push(s);
  });

  // Get missions for the currently selected date context (defaulting to today in logic if needed, but here we view the whole month)
  // Let's add a "Selected Day" view feature. By default, pick today if visible, else the first of month.
  const [activeDayStr, setActiveDayStr] = useState<string>(new Date().toISOString().split('T')[0]);

  const handlePrevMonth = () => setSelectedDate(new Date(currentYear, currentMonth - 1, 1));
  const handleNextMonth = () => setSelectedDate(new Date(currentYear, currentMonth + 1, 1));

  const selectedSession = sessions.find(s => s.id === selectedSessionId);
  const selectedSubject = selectedSession ? subjects.find(s => s.id === selectedSession.subjectId) : null;

  // Check if any past sessions are missed (incomplete and date < today)
  const todayStr = new Date().toISOString().split('T')[0];
  const hasMissedSessions = sessions.some(s => !s.completed && s.date < todayStr);
  
  // Sessions for the active selected day in the UI
  const activeDaySessions = sessionsByDate[activeDayStr] || [];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Calendar Grid Section */}
      <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b border-slate-100">
          <h2 className="text-xl font-bold text-slate-800">
            {selectedDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </h2>
          <div className="flex items-center gap-3">
              <div className="flex bg-slate-100 rounded-lg p-1">
              <button onClick={handlePrevMonth} className="p-1 hover:bg-white rounded-md transition-colors text-slate-600">
                  <ChevronLeft className="w-5 h-5" />
              </button>
              <button onClick={handleNextMonth} className="p-1 hover:bg-white rounded-md transition-colors text-slate-600">
                  <ChevronRight className="w-5 h-5" />
              </button>
              </div>
          </div>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-7 mb-4">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className="text-center text-xs font-semibold text-slate-400 uppercase tracking-wider">
                {day}
              </div>
            ))}
          </div>
          
          <div className="grid grid-cols-7 gap-3">
            {Array.from({ length: firstDay }).map((_, i) => (
              <div key={`empty-${i}`} className="h-24 rounded-lg bg-slate-50/50"></div>
            ))}

            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
              const daysSessions = sessionsByDate[dateStr] || [];
              const isToday = dateStr === todayStr;
              const isActive = dateStr === activeDayStr;

              // Calculate dot indicators
              const total = daysSessions.length;
              const completed = daysSessions.filter(s => s.completed).length;
              
              return (
                <div 
                  key={day} 
                  onClick={() => setActiveDayStr(dateStr)}
                  className={`h-24 p-2 rounded-lg border transition-all cursor-pointer relative group
                    ${isActive ? 'ring-2 ring-indigo-500 border-indigo-500 z-10' : ''}
                    ${isToday && !isActive ? 'bg-indigo-50 border-indigo-200' : 'bg-white border-slate-100 hover:border-indigo-200'}
                  `}
                >
                  <div className={`text-sm font-semibold mb-1 w-6 h-6 flex items-center justify-center rounded-full
                      ${isToday ? 'bg-indigo-600 text-white' : isActive ? 'bg-slate-800 text-white' : 'text-slate-500'}`}>
                    {day}
                  </div>
                  
                  {/* Mini visual indicators for load */}
                  <div className="flex flex-wrap gap-1 mt-2">
                     {daysSessions.slice(0, 6).map(s => {
                         const subj = subjects.find(sub => sub.id === s.subjectId);
                         return (
                            <div 
                                key={s.id} 
                                className={`w-1.5 h-1.5 rounded-full ${s.completed ? 'opacity-30' : 'opacity-100'}`}
                                style={{ backgroundColor: subj?.color || '#cbd5e1' }}
                            />
                         );
                     })}
                     {daysSessions.length > 6 && <span className="text-[8px] text-slate-400">+</span>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Side Panel: Daily Missions List with Gestures */}
      <div className="lg:col-span-1 space-y-4">
         
         {/* Rebalance Action */}
         {hasMissedSessions && (
            <div className="bg-amber-50 border border-amber-100 p-4 rounded-xl flex items-center justify-between">
                <div>
                    <h4 className="font-semibold text-amber-800 text-sm">Missed Missions?</h4>
                    <p className="text-xs text-amber-600">Don't worry, we can fix it.</p>
                </div>
                <button 
                  onClick={onRebalance}
                  disabled={isRebalancing}
                  className="p-2 bg-white rounded-lg shadow-sm text-amber-600 hover:text-amber-700 hover:shadow disabled:opacity-50"
                >
                    <RefreshCw className={`w-4 h-4 ${isRebalancing ? 'animate-spin' : ''}`} />
                </button>
            </div>
         )}

         {/* Active Day List */}
         <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-4 h-full max-h-[600px] overflow-y-auto">
             <div className="flex items-center gap-2 mb-4 pb-2 border-b border-slate-50">
                <CalendarDays className="w-5 h-5 text-indigo-500" />
                <h3 className="font-bold text-slate-800">
                    {new Date(activeDayStr).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric'})}
                </h3>
             </div>

             {activeDaySessions.length === 0 ? (
                 <div className="text-center py-10 text-slate-400">
                     <p>No missions scheduled.</p>
                     <p className="text-xs mt-1">Enjoy your free time!</p>
                 </div>
             ) : (
                 <div className="space-y-1">
                     <p className="text-xs text-slate-400 mb-2 font-medium uppercase tracking-wider text-center">Swipe right to complete</p>
                     {activeDaySessions.map(session => {
                        const subject = subjects.find(s => s.id === session.subjectId);
                        if (!subject) return null;
                        return (
                            <SwipeableSessionItem 
                                key={session.id}
                                session={session}
                                subject={subject}
                                onComplete={onToggleComplete}
                                onClick={() => setSelectedSessionId(session.id)}
                            />
                        );
                     })}
                 </div>
             )}
         </div>
      </div>

      {/* Modal Details */}
      {selectedSession && selectedSubject && (
        <SessionModal 
            session={selectedSession} 
            subject={selectedSubject} 
            onClose={() => setSelectedSessionId(null)}
            onToggleComplete={onToggleComplete}
        />
      )}

    </div>
  );
};

export default CalendarView;