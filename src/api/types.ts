// Abstract interface that defines all methods a game API must
// implement. Both `mockApi` and `restApi` conform to this interface.
// Components and hooks use `api` without caring which backend is active.

import { GameState, ScoreboardState, GameMode, Player } from '../types';

// Method signatures for game management
export interface GameApi {
  // Create a new game session in the specified mode
  createGame(mode: GameMode): Promise<GameState>;
  // Fetch an existing game by ID
  getGame(id: string): Promise<GameState>;
  // Submit a move for a player at given row/col; returns updated state
  makeMove(id: string, player: 'X' | 'O', row: number, col: number): Promise<GameState>;
  // Undo the last move(s) in the game
  undoMove(id: string): Promise<GameState>;
  // Clear the board without ending the session (keep the ID)
  resetGame(id: string): Promise<GameState>;
  // Fetch current scoreboard totals
  getScoreboard(): Promise<ScoreboardState>;
  // Reset scoreboard counters to zero
  resetScoreboard(): Promise<ScoreboardState>;
}
