import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { useMinesweeper } from './hooks/useMinesweeper';
import Board from './components/Minesweeper/Board';
import GameHeader from './components/Minesweeper/GameHeader';
import DifficultySelector from './components/Minesweeper/DifficultySelector';
import Leaderboard from './components/Minesweeper/Leaderboard';
import { Difficulty } from './types';
import { Trophy, X } from 'lucide-react';

export default function App() {
  const [difficulty, setDifficulty] = useState<Difficulty>('Beginner');
  const { board, status, timer, minesLeft, revealCell, toggleFlag, resetGame } = useMinesweeper(difficulty);
  const [showWinModal, setShowWinModal] = useState(false);
  const [username, setUsername] = useState('');
  const [refreshLeaderboard, setRefreshLeaderboard] = useState(0);

  useEffect(() => {
    if (status === 'won') {
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#10b981', '#3b82f6', '#f59e0b']
      });
      setShowWinModal(true);
    }
  }, [status]);

  const handleSubmitScore = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) return;

    try {
      await fetch('/api/leaderboard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: username.trim(),
          score: timer,
          difficulty
        })
      });
      setShowWinModal(false);
      setUsername('');
      setRefreshLeaderboard(prev => prev + 1);
    } catch (err) {
      console.error('Failed to submit score:', err);
    }
  };

  return (
    <div className="min-h-screen bg-rog-dark flex flex-col items-center py-12 px-4 font-sans text-white relative overflow-hidden">
      {/* Background Grid Effect */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,0,50,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,0,50,0.05)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none" />
      
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-12 relative z-10"
      >
        <h1 className="text-6xl font-black tracking-tighter mb-2 italic">
          <span className="text-white">ROG</span> <span className="text-rog-red rog-text-glow">SWEEPER</span>
        </h1>
        <p className="text-white/40 font-black uppercase tracking-[0.3em] text-[10px]">Republic of Gamers • Elite Division</p>
      </motion.div>

      <DifficultySelector current={difficulty} onSelect={setDifficulty} />

      <div className="flex flex-col items-center relative z-10">
        <GameHeader 
          timer={timer} 
          minesLeft={minesLeft} 
          status={status} 
          onReset={resetGame} 
        />
        
        <motion.div
          layout
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', damping: 20 }}
          className="rog-glow p-1 bg-rog-red/20 rounded-sm"
        >
          <Board 
            board={board} 
            onCellClick={revealCell} 
            onCellContextMenu={toggleFlag}
            gameOver={status === 'lost' || status === 'won'}
          />
        </motion.div>
      </div>

      <Leaderboard difficulty={difficulty} refreshKey={refreshLeaderboard} />

      <AnimatePresence>
        {showWinModal && (
          <div className="fixed inset-0 bg-rog-dark/90 backdrop-blur-md flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-rog-gray rounded-sm shadow-[0_0_50px_rgba(255,0,50,0.3)] p-8 w-full max-w-md relative overflow-hidden border border-rog-red/50"
            >
              <div className="absolute top-0 left-0 w-full h-1 bg-rog-red" />
              
              <button 
                onClick={() => setShowWinModal(false)}
                className="absolute top-4 right-4 text-white/40 hover:text-rog-red transition-colors"
              >
                <X className="w-6 h-6" />
              </button>

              <div className="text-center mb-8">
                <div className="inline-flex p-4 bg-rog-red/10 rounded-full mb-4 border border-rog-red/30">
                  <Trophy className="w-10 h-10 text-rog-red" />
                </div>
                <h2 className="text-4xl font-black text-white mb-2 italic tracking-tighter">MISSION ACCOMPLISHED</h2>
                <p className="text-white/60 font-medium">System cleared in <span className="font-black text-rog-red">{timer}s</span>.</p>
              </div>

              <form onSubmit={handleSubmitScore} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-black text-rog-red uppercase tracking-widest mb-2">
                    Operator Identity
                  </label>
                  <input
                    autoFocus
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="ENTER CODENAME"
                    className="w-full px-4 py-4 bg-rog-light border border-white/10 focus:border-rog-red focus:bg-rog-light/80 text-white rounded-sm outline-none transition-all font-black uppercase tracking-widest"
                    maxLength={20}
                  />
                </div>
                <button
                  type="submit"
                  disabled={!username.trim()}
                  className="w-full py-4 bg-rog-red text-white font-black rounded-sm hover:bg-rog-red/80 disabled:opacity-30 disabled:cursor-not-allowed transition-all shadow-[0_0_20px_rgba(255,0,50,0.4)] uppercase tracking-widest text-sm"
                >
                  Upload to Mainframe
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <footer className="mt-16 text-white/20 text-[10px] font-black uppercase tracking-[0.4em]">
        L-Click: Reveal • R-Click: Flag • ROG Elite Division
      </footer>
    </div>
  );
}

