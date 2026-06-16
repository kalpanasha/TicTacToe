// `Scoreboard` shows accumulated wins and draws for each player.
// It's a simple presentational component driven entirely by the
// `scoreboard` prop which is updated by the game logic / API.
import React from 'react';
import { ScoreboardState } from '../types';

interface ScoreboardProps {
  scoreboard: ScoreboardState;
}

// Display the three counters: X wins, O wins, and draws.
export const Scoreboard: React.FC<ScoreboardProps> = ({ scoreboard }) => {
  return (
    <div className="bg-slate-800 text-white p-5 rounded-xl shadow-lg shrink-0">
      <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Scoreboard</h2>
      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="bg-slate-700 p-3 rounded-lg">
          <div className="text-xs text-slate-400 mb-1">Player X</div>
          <div className="text-2xl font-bold">
            {scoreboard.xWins.toString().padStart(2, '0')}
          </div>
        </div>
        <div className="bg-slate-700 p-3 rounded-lg">
          <div className="text-xs text-slate-400 mb-1">Player O</div>
          <div className="text-2xl font-bold">
            {scoreboard.oWins.toString().padStart(2, '0')}
          </div>
        </div>
        <div className="bg-slate-700 p-3 rounded-lg">
          <div className="text-xs text-slate-400 mb-1">Draws</div>
          <div className="text-2xl font-bold">
            {scoreboard.draws.toString().padStart(2, '0')}
          </div>
        </div>
      </div>
    </div>
  );
};
