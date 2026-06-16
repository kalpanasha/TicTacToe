// `Status` component centralizes the presentation of current game
// status: in-progress (current turn), draw, or won. It highlights
// the winning player and uses small presentational fragments.
import React from 'react';
import { GameStatus, Player } from '../types';

interface GameStatusProps {
  status: GameStatus;
  winner: Player;
  currentPlayer: Player;
}

// Shows a compact card indicating current turn or final outcome.
export const Status: React.FC<GameStatusProps> = ({ status, winner, currentPlayer }) => {
  if (status === 'Won') {
    return (
      <div className="bg-green-50 text-green-800 p-4 rounded-xl text-center border border-green-100 flex flex-col items-center justify-center animate-in fade-in slide-in-from-bottom-2">
        <span className="text-sm font-semibold uppercase tracking-widest text-green-600 mb-1">Game Over</span>
        <div className="text-3xl font-bold flex items-center gap-2">
          Player <span className={winner === 'X' ? 'text-indigo-600' : 'text-orange-500'}>{winner}</span> Wins!
        </div>
      </div>
    );
  }

  if (status === 'Draw') {
    return (
      <div className="bg-gray-100 text-gray-800 p-4 rounded-xl text-center border border-gray-200 flex flex-col items-center justify-center animate-in fade-in slide-in-from-bottom-2">
         <span className="text-sm font-semibold uppercase tracking-widest text-gray-500 mb-1">Game Over</span>
        <div className="text-3xl font-bold">It's a Draw!</div>
      </div>
    );
  }

  return (
    <div className="bg-white p-4 rounded-xl text-center border border-gray-100 shadow-sm flex items-center justify-center gap-4">
      <div className="text-sm font-medium text-gray-500">Current Turn:</div>
      <div className={`text-2xl font-bold px-4 py-1 rounded-md ${currentPlayer === 'X' ? 'bg-indigo-50 text-indigo-600' : 'bg-orange-50 text-orange-500'}`}>
        {currentPlayer}
      </div>
    </div>
  );
};
