import React from 'react';
import { motion, PanInfo } from 'framer-motion';
import { StudySession, Subject } from '../types';
import { Check, ChevronRight, Clock } from 'lucide-react';
import confetti from 'canvas-confetti';

interface SwipeableSessionItemProps {
  session: StudySession;
  subject: Subject;
  onComplete: (id: string) => void;
  onClick: () => void;
}

const SwipeableSessionItem: React.FC<SwipeableSessionItemProps> = ({ session, subject, onComplete, onClick }) => {
  const handleDragEnd = (event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.x > 100 && !session.completed) {
      // Swipe threshold met
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { x: 0.5, y: 0.7 },
        colors: [subject.color, '#FFD700']
      });
      onComplete(session.id);
    }
  };

  return (
    <div className="relative mb-3 overflow-hidden rounded-xl h-20">
      {/* Background Layer (Success State) */}
      <div className="absolute inset-0 bg-emerald-500 flex items-center px-6 rounded-xl">
        <span className="text-white font-bold flex items-center gap-2">
          <Check className="w-6 h-6" /> Completed!
        </span>
      </div>

      {/* Foreground Layer (Swipeable Card) */}
      <motion.div
        drag={!session.completed ? "x" : false}
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.2}
        onDragEnd={handleDragEnd}
        whileTap={{ cursor: "grabbing" }}
        className={`relative h-full bg-white border border-slate-100 rounded-xl shadow-sm flex items-center p-4 cursor-grab active:cursor-grabbing z-10
          ${session.completed ? 'opacity-70 bg-slate-50' : ''}
        `}
        style={{ x: 0 }} // Initial position
      >
        <div 
          className="w-1.5 h-10 rounded-full mr-4 flex-shrink-0" 
          style={{ backgroundColor: subject.color }}
        ></div>
        
        <div className="flex-1 min-w-0 mr-4" onClick={onClick}>
          <h4 className={`font-semibold text-slate-800 truncate ${session.completed ? 'line-through text-slate-400' : ''}`}>
            {subject.name}
          </h4>
          <p className="text-sm text-slate-500 truncate">{session.topic}</p>
        </div>

        <div className="flex flex-col items-end gap-1 flex-shrink-0">
          <div className="flex items-center gap-1 text-xs text-slate-500 bg-slate-100 px-2 py-1 rounded-md">
            <Clock className="w-3 h-3" />
            {session.durationMinutes}m
          </div>
          {!session.completed && (
             <div className="text-[10px] text-slate-400 animate-pulse flex items-center">
                Swipe <ChevronRight className="w-3 h-3" />
             </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default SwipeableSessionItem;