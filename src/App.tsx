// Top-level application component. Composes the UI by consuming the
// `useGame` hook and passing state and handlers down into
// presentational components like `Board`, `Scoreboard`, and
// `MoveHistory`.
import React from 'react';
import { useGame } from './hooks/useGame';
import { Board } from './components/Board';
import { Scoreboard } from './components/Scoreboard';
import { MoveHistory } from './components/MoveHistory';
import { GameMode } from './types';

export default function App() {
  const { 
    gameState, 
    scoreboard, 
    loading, 
    error, 
    createGame, 
    makeMove, 
    undoMove, 
    resetGame, 
    resetScoreboard 
  } = useGame();

  if (!gameState) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-slate-50">
        <div className="animate-pulse text-slate-400 font-medium tracking-wide">Loading Game Environment...</div>
      </div>
    );
  }

  // When user selects a different mode, confirm and start a fresh
  // game session via the `createGame` handler from the hook.
  const handleModeChange = (mode: GameMode) => {
    if (mode !== gameState.mode) {
      if (window.confirm("Changing modes will start a new game. Proceed?")) {
        createGame(mode);
      }
    }
  };

  // Helper that returns the appropriate status card depending on
  // current game state: won/draw/in-progress.
  const getStatusDisplay = () => {
    if (gameState.status === 'Won') {
      return (
        <div className="flex flex-col items-center py-6 bg-green-50 rounded-lg border border-green-100">
          <span className="text-xs font-bold text-green-600 uppercase tracking-widest mb-1">Game Over</span>
          <span className={`text-5xl font-black ${gameState.winner === 'X' ? 'text-blue-600' : 'text-rose-500'}`}>{gameState.winner}</span>
          <span className="text-sm font-medium text-green-700 mt-2">Wins the sequence</span>
        </div>
      );
    }
    if (gameState.status === 'Draw') {
      return (
        <div className="flex flex-col items-center py-6 bg-slate-100 rounded-lg border border-slate-200">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Game Over</span>
          <span className="text-5xl font-black text-slate-400">-</span>
          <span className="text-sm font-medium text-slate-600 mt-2">It's a draw</span>
        </div>
      );
    }
    
    const isX = gameState.currentPlayer === 'X';
    return (
        <div className={`flex flex-col items-center py-6 rounded-lg border ${isX ? 'bg-blue-50 border-blue-100' : 'bg-rose-50 border-rose-100'}`}>
          <span className={`text-xs font-bold uppercase tracking-widest mb-1 ${isX ? 'text-blue-600' : 'text-rose-600'}`}>Current Turn</span>
          <span className={`text-5xl font-black ${isX ? 'text-blue-900' : 'text-rose-900'}`}>{gameState.currentPlayer}</span>
          <span className={`text-sm font-medium mt-2 ${isX ? 'text-blue-700' : 'text-rose-700'}`}>
            {gameState.mode === 'Computer' && !isX ? "Computer's Move" : "Player's Move"}
          </span>
        </div>
    );
  };

  return (
    <div className="flex flex-col min-h-screen lg:h-screen w-full bg-slate-50 font-sans text-slate-900 overflow-hidden">
      {/* Header Section */}
      <header className="bg-white border-b border-slate-200 px-4 sm:px-8 py-4 flex flex-col sm:flex-row justify-between items-center shrink-0 gap-4 sm:gap-0 z-10 relative">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight text-center sm:text-left">TicTacToe<span className="text-blue-600">.Pro</span></h1>
          <p className="text-xs text-slate-500 font-medium uppercase tracking-widest text-center sm:text-left">.NET API & React TypeScript Edition</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={resetScoreboard} 
            disabled={loading}
            className="px-4 py-2 bg-white border border-slate-300 text-slate-700 text-sm font-semibold rounded shadow-sm hover:bg-slate-50 disabled:opacity-50 transition-colors"
          >
            Reset Scoreboard
          </button>
          <button 
            onClick={() => createGame(gameState.mode)} 
            disabled={loading}
            className="px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded shadow-sm hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            New Game Session
          </button>
        </div>
      </header>

      {/* Main Content Layout */}
      <main className="flex flex-col lg:flex-row flex-1 overflow-y-auto lg:overflow-hidden p-4 sm:p-6 gap-6 relative">
             {error && (
               <div className="absolute top-2 left-1/2 -translate-x-1/2 z-50 bg-rose-100 text-rose-700 px-4 py-2 rounded-lg text-sm font-bold border border-rose-200 shadow-md">
                  {error}
               </div>
             )}

        {/* Left Sidebar: Controls & Status */}
        <section className="w-full lg:w-72 flex flex-col gap-6 shrink-0 lg:max-w-72">
          {/* Game Mode Selection */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm shrink-0">
            <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Game Mode</h2>
            <div className="flex flex-col gap-2">
              <label className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors ${gameState.mode === 'TwoPlayer' ? 'bg-slate-50 border border-slate-200' : 'border border-transparent hover:bg-slate-50'}`}>
                <input type="radio" name="mode" className="w-4 h-4 text-blue-600" checked={gameState.mode === 'TwoPlayer'} onChange={() => handleModeChange('TwoPlayer')} disabled={loading} />
                <span className={`text-sm font-medium ${gameState.mode === 'TwoPlayer' ? 'text-slate-900' : 'text-slate-600'}`}>Two Player Mode</span>
              </label>
              <label className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors ${gameState.mode === 'Computer' ? 'bg-slate-50 border border-slate-200' : 'border border-transparent hover:bg-slate-50'}`}>
                <input type="radio" name="mode" className="w-4 h-4 text-blue-600" checked={gameState.mode === 'Computer'} onChange={() => handleModeChange('Computer')} disabled={loading} />
                <span className={`text-sm font-medium ${gameState.mode === 'Computer' ? 'text-slate-900' : 'text-slate-600'}`}>Against Computer</span>
              </label>
            </div>
          </div>

          {/* Status Card */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col shrink-0 lg:flex-1 lg:min-h-0">
            <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Current Session</h2>
            <div className="flex flex-col gap-6 justify-between flex-1">
              {getStatusDisplay()}
              
              <div className="space-y-3">
                <button 
                  onClick={undoMove}
                  disabled={loading || gameState.moveHistory.length === 0}
                  className="w-full py-3 bg-slate-800 text-white rounded-lg font-bold text-sm shadow-md flex items-center justify-center gap-2 hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6"/></svg>
                  Undo Last Move
                </button>
                <button 
                  onClick={resetGame}
                  disabled={loading}
                  className="w-full py-3 bg-white border-2 border-slate-200 text-slate-700 rounded-lg font-bold text-sm hover:border-slate-300 disabled:opacity-50 transition-colors"
                >
                  Reset Board
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Center: The Game Board */}
        <section className="flex-1 flex flex-col items-center justify-center bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden min-h-[400px]">
           <Board 
             board={gameState.board}
             winningCells={gameState.winningCells}
             onCellClick={makeMove}
             disabled={loading || gameState.status !== 'InProgress'}
           />
        </section>

        {/* Right Sidebar: Stats & History */}
        <section className="w-full lg:w-80 flex flex-col gap-6 lg:overflow-hidden shrink-0 lg:max-w-80 h-[500px] lg:h-auto">
          <Scoreboard scoreboard={scoreboard} />
          <MoveHistory history={gameState.moveHistory} />
        </section>

      </main>
    </div>
  );
}
