// `Board` is a presentational component that renders the 3x3 grid
// for the TicTacToe game. It receives the current board state,
// the winning cells (for highlighting), and a click handler that
// notifies the parent when a cell is selected.
import React from 'react';
import { Player } from '../types';

interface BoardProps {
  board: Player[][];
  winningCells: [number, number][];
  onCellClick: (row: number, col: number) => void;
  disabled: boolean;
}

export const Board: React.FC<BoardProps> = ({ board, winningCells, onCellClick, disabled }) => {
  // Helper to determine whether a given cell is part of the winning
  // combination so we can apply a different style.
  const isWinningCell = (row: number, col: number) => {
    return winningCells.some(([r, c]) => r === row && c === col);
  };

  return (
    <div className="grid grid-cols-3 gap-2 sm:gap-4 p-4 sm:p-8 bg-slate-100 rounded-xl border border-slate-200 w-full max-w-fit mx-auto">
      {board.map((row, rIdx) =>
        row.map((cell, cIdx) => {
          const isWinner = isWinningCell(rIdx, cIdx);
          return (
            <button
              key={`${rIdx}-${cIdx}`}
              onClick={() => onCellClick(rIdx, cIdx)}
              disabled={disabled || cell !== null}
              className={`
                w-20 h-20 sm:w-24 sm:h-24 md:w-32 md:h-32 bg-white rounded-lg flex items-center justify-center text-4xl sm:text-5xl md:text-6xl font-black shadow-sm border
                ${isWinner 
                  ? '!bg-green-50 border-green-500 border-2' 
                  : 'border-slate-200'
                }
                ${cell === null && !disabled ? 'cursor-pointer hover:bg-slate-50' : 'cursor-default'}
                ${cell === 'X' ? 'text-blue-600' : ''}
                ${cell === 'O' ? 'text-rose-500' : ''}
              `}
              aria-label={`Cell ${rIdx}-${cIdx}`}
            >
              {cell}
            </button>
          );
        })
      )}
    </div>
  );
};
