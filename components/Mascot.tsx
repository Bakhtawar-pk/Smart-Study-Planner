import React from 'react';

type MascotMood = 'idle' | 'happy' | 'thinking' | 'sleeping';

interface MascotProps {
  mood: MascotMood;
}

const Mascot: React.FC<MascotProps> = ({ mood }) => {
  // Animation classes
  // 'animate-bounce-soft' provides the gentle breathing/floating effect for idle state
  const animationClass = 
    mood === 'happy' ? 'animate-bounce' : 
    mood === 'thinking' ? 'animate-think' : 
    mood === 'sleeping' ? 'animate-pulse' :
    'animate-bounce-soft';

  return (
    <div className={`w-32 h-32 relative ${animationClass} transition-all duration-500`}>
      {/* Speech Bubbles for Muzan's Personality */}
      {mood === 'thinking' && (
        <div className="absolute -top-6 -right-6 bg-white px-3 py-1 rounded-full text-xs border border-slate-200 shadow-lg animate-pulse z-20 font-bold text-red-800 whitespace-nowrap">
          Do not fail me...
        </div>
      )}
      {mood === 'happy' && (
        <div className="absolute -top-6 -right-6 bg-white px-3 py-1 rounded-full text-xs border border-slate-200 shadow-lg animate-bounce z-20 font-bold text-red-800 whitespace-nowrap">
          Acceptable.
        </div>
      )}
      {mood === 'sleeping' && (
        <div className="absolute -top-4 -right-6 bg-white px-3 py-1 rounded-full text-xs border border-slate-200 shadow-lg animate-pulse z-20 font-bold text-slate-800">
          ...
        </div>
      )}
      {mood === 'idle' && (
        <div className="absolute -top-8 -right-8 bg-white/90 px-2 py-1 rounded-full text-[10px] border border-slate-200 shadow-sm opacity-0 hover:opacity-100 transition-opacity duration-300 z-20 text-red-900 cursor-default font-semibold w-24 text-center">
          Does my complexion look pale to you?
        </div>
      )}

      {/* Muzan Kibutsuji SVG */}
      <svg viewBox="0 0 120 120" className="w-full h-full drop-shadow-xl">
        <defs>
          <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Aura for thinking (Blood Demon Art style) */}
        {mood === 'thinking' && (
             <circle cx="60" cy="60" r="50" fill="#7f1d1d" opacity="0.1" className="animate-pulse" />
        )}

        {/* --- Body & Suit --- */}
        {/* White Suit Jacket */}
        <path d="M25 120 L25 90 Q20 85 30 80 L35 120" fill="#f8fafc" /> {/* Left shoulder */}
        <path d="M95 120 L95 90 Q100 85 90 80 L85 120" fill="#f8fafc" /> {/* Right shoulder */}
        
        {/* Main Body/Chest area */}
        <path d="M30 80 Q60 90 90 80 L90 120 L30 120 Z" fill="#020617" /> {/* Black Shirt */}
        
        {/* White Jacket Lapels */}
        <path d="M30 80 L50 120 L40 120 Z" fill="#f1f5f9" />
        <path d="M90 80 L70 120 L80 120 Z" fill="#f1f5f9" />

        {/* White Tie */}
        <path d="M55 85 L65 85 L62 120 L58 120 Z" fill="#e2e8f0" />

        {/* --- Head --- */}
        {/* Pale Skin Face Shape */}
        <path d="M40 45 Q38 85 60 92 Q82 85 80 45 Q80 25 60 25 Q40 25 40 45" fill="#fefce8" />

        {/* --- Face Details --- */}
        
        {/* Eyes (Red, Cat-like) */}
        {mood !== 'sleeping' ? (
            <g>
                {/* Sclera/Shape */}
                <path d="M45 55 Q50 50 55 55 Q50 58 45 55" fill="#fff" />
                <path d="M65 55 Q70 50 75 55 Q70 58 65 55" fill="#fff" />
                
                {/* Red Iris */}
                <circle cx="50" cy="54" r="2.5" fill="#dc2626" />
                <circle cx="70" cy="54" r="2.5" fill="#dc2626" />
                
                {/* Cat Pupils */}
                <rect x="49.5" y="52" width="1" height="4" fill="#450a0a" />
                <rect x="69.5" y="52" width="1" height="4" fill="#450a0a" />
                
                {/* Eyeliner/Lashes */}
                <path d="M44 54 Q50 48 56 54" stroke="#000" strokeWidth="1" fill="none" />
                <path d="M64 54 Q70 48 76 54" stroke="#000" strokeWidth="1" fill="none" />
            </g>
        ) : (
            // Closed eyes
            <g>
                <path d="M45 55 Q50 58 55 55" stroke="#334155" strokeWidth="1.5" fill="none" />
                <path d="M65 55 Q70 58 75 55" stroke="#334155" strokeWidth="1.5" fill="none" />
            </g>
        )}

        {/* Mouth */}
        {mood === 'happy' && <path d="M52 75 Q60 78 68 75" stroke="#450a0a" strokeWidth="1" fill="none" />}
        {(mood === 'idle' || mood === 'sleeping') && <path d="M55 75 L65 75" stroke="#450a0a" strokeWidth="1" fill="none" />}
        {mood === 'thinking' && <path d="M55 78 Q60 75 65 78" stroke="#450a0a" strokeWidth="1" fill="none" />}

        {/* --- Hair (Black, Curly/Wavy) --- */}
        {/* Back Hair */}
        <path d="M30 40 Q20 60 25 80 L35 85 L35 60 Z" fill="#09090b" />
        <path d="M90 40 Q100 60 95 80 L85 85 L85 60 Z" fill="#09090b" />
        
        {/* Top/Front Wavy Hair */}
        <path d="M30 45 
                 C 20 20, 50 10, 60 15 
                 C 70 10, 100 20, 90 45
                 C 95 55, 85 70, 80 60
                 C 75 75, 65 50, 60 40
                 C 55 50, 45 75, 40 60
                 C 35 70, 25 55, 30 45 Z" 
                 fill="#09090b" />
        
        {/* Iconic Curly Bangs over face */}
        <path d="M45 25 Q40 40 50 50 Q55 45 52 30" fill="#09090b" />
        <path d="M75 25 Q80 40 70 50 Q65 45 68 30" fill="#09090b" />
        <path d="M60 20 Q55 35 60 45 Q65 35 60 20" fill="#09090b" />

        {/* Hat (White Fedora held or on head? Let's put it on head for the silhouette, 
           but cut slightly by hair to look integrated, or just hover it) 
           The image shows hair mostly, but the fedora is iconic. 
           Let's skip the hat to focus on the hair curls shown in the user's specific image 
           which is hatless/indoor Muzan. The user's image shows the black curly hair clearly.
        */}

        {/* Subtle Shine on Hair */}
        <path d="M40 25 Q50 20 60 22" stroke="#334155" strokeWidth="1" fill="none" opacity="0.5" />
        <path d="M70 25 Q80 20 85 28" stroke="#334155" strokeWidth="1" fill="none" opacity="0.5" />

      </svg>
    </div>
  );
};

export default Mascot;