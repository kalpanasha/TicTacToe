// `GameControls` renders the UI controls for switching game modes
// and performing actions like undo and restart. This file contains
// a presentational React component with props describing the
// available handlers and current control state.
import React from 'react';
import { GameMode } from '../types';
import { RotateCcw, Undo2, Monitor, Users } from 'lucide-react';

// Props accepted by the GameControls component
interface GameControlsProps {
  currentMode: GameMode;
  onModeChange: (mode: GameMode) => void;
  onResetGame: () => void;
  onUndo: () => void;
  canUndo: boolean;
  disabled: boolean;
}

// Main exported component that displays mode buttons and action
// buttons. It's intentionally presentational — behavior is passed
// down through the props so parent components control game state.
export const GameControls: React.FC<GameControlsProps> = ({
  currentMode,
  onModeChange,
  onResetGame,
  onUndo,
  canUndo,
  disabled,
}) => {
  return (
    <div className="flex flex-col gap-4">
      {/* Mode Selector */}
      <div className="bg-gray-100 p-1.5 rounded-xl flex items-center">
        <button
          disabled={disabled}
          onClick={() => onModeChange('TwoPlayer')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-medium transition-all ${
            currentMode === 'TwoPlayer' 
              ? 'bg-white text-gray-900 shadow-sm' 
              : 'text-gray-500 hover:text-gray-700 hover:bg-gray-200'
          }`}
        >
          <Users size={16} /> Two Player
        </button>
        <button
          disabled={disabled}
          onClick={() => onModeChange('Computer')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-medium transition-all ${
            currentMode === 'Computer' 
              ? 'bg-white text-gray-900 shadow-sm' 
              : 'text-gray-500 hover:text-gray-700 hover:bg-gray-200'
          }`}
        >
          <Monitor size={16} /> Computer
        </button>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3">
        <button
          onClick={onUndo}
          disabled={disabled || !canUndo}
          className="flex items-center justify-center gap-2 p-3 sm:px-6 rounded-xl font-semibold bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 hover:border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm flex-1"
        >
          <Undo2 size={18} /> <span className="hidden sm:inline">Undo Move</span>
        </button>
        <button
          onClick={onResetGame}
          disabled={disabled}
          className="flex items-center justify-center gap-2 p-3 sm:px-6 rounded-xl font-semibold bg-gray-900 text-white hover:bg-gray-800 disabled:opacity-75 transition-all shadow-md flex-[2]"
        >
          <RotateCcw size={18} /> Restart Game
        </button>
      </div>
    </div>
  );
};
