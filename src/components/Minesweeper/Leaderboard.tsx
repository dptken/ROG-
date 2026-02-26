import React, { useEffect, useState } from 'react';
import { Trophy, Medal } from 'lucide-react';
import { LeaderboardEntry, Difficulty } from '../../types';

interface LeaderboardProps {
  difficulty: Difficulty;
  refreshKey: number;
}

const Leaderboard: React.FC<LeaderboardProps> = ({ difficulty, refreshKey }) => {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/leaderboard?difficulty=${difficulty}`);
        const data = await res.json();
        setEntries(data);
      } catch (err) {
        console.error('Failed to fetch leaderboard:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchLeaderboard();
  }, [difficulty, refreshKey]);

  return (
    <div className="w-full max-w-md bg-rog-gray p-6 rounded-sm shadow-2xl border border-white/5 mt-8 relative overflow-hidden">
      {/* Decorative ROG corner */}
      <div className="absolute top-0 right-0 w-16 h-16 bg-rog-red rotate-45 translate-x-10 -translate-y-10 opacity-20" />
      
      <div className="flex items-center gap-3 mb-6">
        <Trophy className="w-6 h-6 text-rog-red" />
        <h2 className="text-xl font-black text-white uppercase tracking-tighter">Hall of Fame - {difficulty}</h2>
      </div>

      {loading ? (
        <div className="flex justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-rog-red"></div>
        </div>
      ) : entries.length > 0 ? (
        <div className="space-y-2">
          {entries.map((entry, idx) => (
            <div 
              key={idx}
              className="flex items-center justify-between p-3 rounded-sm bg-rog-light border-l-2 border-transparent hover:border-rog-red transition-all group"
            >
              <div className="flex items-center gap-3">
                <span className="w-6 text-xs font-black text-white/30 group-hover:text-rog-red">
                  {idx === 0 ? <Medal className="w-5 h-5 text-amber-400" /> : (idx + 1).toString().padStart(2, '0')}
                </span>
                <span className="font-bold text-white/80 group-hover:text-white uppercase tracking-tight">{entry.username}</span>
              </div>
              <div className="flex flex-col items-end">
                <span className="font-mono font-black text-rog-red text-lg">{entry.score}s</span>
                <span className="text-[9px] text-white/20 uppercase tracking-widest">
                  {new Date(entry.created_at).toLocaleDateString()}
                </span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-8 text-white/20 italic font-medium">
          No records found in the mainframe.
        </div>
      )}
    </div>
  );
};

export default Leaderboard;
