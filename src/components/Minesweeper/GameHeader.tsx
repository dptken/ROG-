import React from 'react';
import { Timer, Flag, RotateCcw, Trophy, Skull } from 'lucide-react';
import { GameStatus } from '../../types';

interface GameHeaderProps {
  timer: number;
  minesLeft: number;
  status: GameStatus;
  onReset: () => void;
}

const GameHeader: React.FC<GameHeaderProps> = ({ timer, minesLeft, status, onReset }) => {
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getStatusIcon = () => {
    switch (status) {
      case 'won': return <Trophy className="w-8 h-8 text-amber-400 drop-shadow-[0_0_10px_rgba(251,191,36,0.8)] animate-bounce" />;
      case 'lost': return <Skull className="w-8 h-8 text-rog-red drop-shadow-[0_0_10px_rgba(255,0,50,0.8)] animate-pulse" />;
      default: return <RotateCcw className="w-6 h-6 text-white group-hover:rotate-180 transition-transform duration-500" />;
    }
  };

  return (
    <div className="flex items-center justify-between w-full max-w-md bg-rog-gray p-4 rounded-sm shadow-xl border-b-2 border-rog-red mb-6 relative overflow-hidden">
      {/* ROG Accent Line */}
      <div className="absolute top-0 left-0 w-1 h-full bg-rog-red" />
      
      <div className="flex flex-col items-center">
        <div className="flex items-center gap-2 text-rog-red text-[10px] uppercase font-black tracking-widest mb-1">
          <Flag className="w-3 h-3" /> Ammo
        </div>
        <div className="font-mono text-3xl font-black text-white rog-text-glow">
          {minesLeft.toString().padStart(3, '0')}
        </div>
      </div>

      <button
        onClick={onReset}
        className="group p-4 rounded-sm bg-rog-light hover:bg-rog-red transition-all duration-300 shadow-lg border border-white/10 hover:border-white/50"
        title="Reset System"
      >
        {getStatusIcon()}
      </button>

      <div className="flex flex-col items-center">
        <div className="flex items-center gap-2 text-rog-red text-[10px] uppercase font-black tracking-widest mb-1">
          <Timer className="w-3 h-3" /> Uptime
        </div>
        <div className="font-mono text-3xl font-black text-white rog-text-glow">
          {formatTime(timer)}
        </div>
      </div>
    </div>
  );
};

export default GameHeader;
