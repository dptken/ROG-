import React from 'react';
import { Difficulty } from '../../types';

interface DifficultySelectorProps {
  current: Difficulty;
  onSelect: (d: Difficulty) => void;
}

const DifficultySelector: React.FC<DifficultySelectorProps> = ({ current, onSelect }) => {
  const difficulties: Difficulty[] = ['Beginner', 'Intermediate', 'Expert'];

  return (
    <div className="flex gap-2 mb-8 bg-rog-gray p-1 rounded-sm border border-white/10">
      {difficulties.map((d) => (
        <button
          key={d}
          onClick={() => onSelect(d)}
          className={`
            px-6 py-2 rounded-sm text-xs font-black uppercase tracking-widest transition-all
            ${current === d 
              ? 'bg-rog-red text-white shadow-[0_0_15px_rgba(255,0,50,0.5)]' 
              : 'text-white/40 hover:text-white hover:bg-rog-light'}
          `}
        >
          {d}
        </button>
      ))}
    </div>
  );
};

export default DifficultySelector;
