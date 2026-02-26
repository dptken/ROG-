import React from 'react';
import Cell from './Cell';
import { CellData } from '../../types';

interface BoardProps {
  board: CellData[][];
  onCellClick: (r: number, c: number) => void;
  onCellContextMenu: (r: number, c: number) => void;
  gameOver: boolean;
}

const Board: React.FC<BoardProps> = ({ board, onCellClick, onCellContextMenu, gameOver }) => {
  return (
    <div 
      className="inline-grid gap-1 p-4 bg-rog-gray rounded-sm shadow-[0_0_30px_rgba(0,0,0,0.5)] border-2 border-rog-red/30 relative overflow-hidden"
      style={{
        gridTemplateColumns: `repeat(${board[0]?.length || 0}, minmax(0, 1fr))`,
      }}
    >
      {/* Decorative ROG scanline effect */}
      <div className="absolute inset-0 pointer-events-none bg-gradient-to-b from-transparent via-rog-red/5 to-transparent h-20 w-full animate-[scanline_4s_linear_infinite] opacity-30" />
      
      {board.map((row, r) =>
        row.map((cell, c) => (
          <Cell
            key={`${r}-${c}`}
            data={cell}
            onClick={() => onCellClick(r, c)}
            onContextMenu={(e) => {
              e.preventDefault();
              onCellContextMenu(r, c);
            }}
            gameOver={gameOver}
          />
        ))
      )}
    </div>
  );
};

export default Board;
