// Shared TypeScript types and interfaces for the entire application.
// This module is imported across components, hooks, and API layers
// to ensure type safety throughout the project.

// A cell on the board can be empty (null) or occupied by player X or O
export type Player = 'X' | 'O' | null;
// Game mode: two humans or one human vs AI
export type GameMode = 'TwoPlayer' | 'Computer';
// Status of the current game session
export type GameStatus = 'InProgress' | 'Won' | 'Draw';

// Record of a single move: which player, where, and sequence number
export interface Move {
  moveNumber: number;
  player: 'X' | 'O';
  row: number;
  col: number;
}

// Aggregate scores across all games
export interface ScoreboardState {
  xWins: number;
  oWins: number;
  draws: number;
}

// Complete state of an active or completed game
export interface GameState {
  id: string; // Unique identifier for this game session
  board: Player[][]; // 3x3 grid
  currentPlayer: 'X' | 'O'; // Whose turn it is
  mode: GameMode; // TwoPlayer or Computer
  status: GameStatus; // Game lifecycle state
  winner: Player; // null unless status is 'Won'
  winningCells: [number, number][]; // Array of [row, col] for win highlighting
  moveHistory: Move[]; // Chronological list of moves played
}
