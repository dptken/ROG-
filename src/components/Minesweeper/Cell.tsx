import React from 'react';
import { motion } from 'motion/react';
import { Bomb, Flag } from 'lucide-react';
import { CellData } from '../../types';

interface CellProps {
  data: CellData;
  onClick: () => void;
  onContextMenu: (e: React.MouseEvent) => void;
  gameOver: boolean;
}

const Cell: React.FC<CellProps> = ({ data, onClick, onContextMenu, gameOver }) => {
  const { isRevealed, isMine, isFlagged, neighborMines } = data;

  const getNumberColor = (num: number) => {
    const colors = [
      '',
      'text-blue-400',
      'text-emerald-400',
      'text-rog-red',
      'text-indigo-400',
      'text-amber-400',
      'text-cyan-400',
      'text-purple-400',
      'text-gray-400',
    ];
    return colors[num] || 'text-gray-400';
  };

  return (
    <motion.div
      initial={false}
      animate={{
        backgroundColor: isRevealed ? (isMine ? '#ff0032' : '#1a1a1a') : '#2a2a2a',
        scale: isRevealed ? 1 : 0.98,
        borderColor: isRevealed ? 'rgba(255, 0, 50, 0.2)' : 'rgba(255, 255, 255, 0.1)',
      }}
      whileHover={!isRevealed && !gameOver ? { backgroundColor: '#3a3a3a', scale: 1.05, borderColor: '#ff0032' } : {}}
      whileTap={!isRevealed && !gameOver ? { scale: 0.95 } : {}}
      onClick={onClick}
      onContextMenu={onContextMenu}
      className={`
        w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center cursor-pointer
        border rounded-sm text-sm sm:text-base font-black select-none
        transition-all duration-150
        ${isRevealed ? 'shadow-[inset_0_0_10px_rgba(0,0,0,0.5)]' : 'shadow-lg'}
        ${!isRevealed && !gameOver ? 'hover:shadow-[0_0_15px_rgba(255,0,50,0.4)]' : ''}
      `}
    >
      {isRevealed ? (
        isMine ? (
          <Bomb className="w-5 h-5 text-white animate-pulse" />
        ) : (
          neighborMines > 0 && (
            <span className={`${getNumberColor(neighborMines)} rog-text-glow`}>{neighborMines}</span>
          )
        )
      ) : (
        isFlagged && <Flag className="w-4 h-4 text-rog-red fill-rog-red drop-shadow-[0_0_5px_rgba(255,0,50,0.8)]" />
      )}
    </motion.div>
  );
};

export default React.memo(Cell);
