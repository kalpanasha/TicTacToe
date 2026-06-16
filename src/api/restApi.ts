// REST API client that communicates with a .NET backend.
// This module implements the GameApi interface by making HTTP requests
// to endpoints configured via VITE_API_BASE_URL environment variable.

import { GameApi } from './types';
import { GameState, ScoreboardState, GameMode, Player } from '../types';

// Configurable API base URL; defaults to localhost:5000 if not set
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

// Generic fetch wrapper with error handling
async function fetchApi<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });
  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`API Error: ${response.status} ${errorText}`);
  }
  return response.json();
}

// Implement GameApi interface by delegating to HTTP endpoints
export const restApi: GameApi = {
  // POST /games to create a new game session
  createGame: (mode: GameMode) => 
    fetchApi<GameState>('/games', { method: 'POST', body: JSON.stringify({ mode }) }),
    
  // GET /games/{id} to retrieve a game's current state
  getGame: (id: string) => 
    fetchApi<GameState>(`/games/${id}`),
    
  // POST /games/{id}/moves to submit a move
  makeMove: (id: string, player: 'X' | 'O', row: number, col: number) => 
    fetchApi<GameState>(`/games/${id}/moves`, { method: 'POST', body: JSON.stringify({ player, row, col }) }),
    
  // POST /games/{id}/undo to undo the last move(s)
  undoMove: (id: string) => 
    fetchApi<GameState>(`/games/${id}/undo`, { method: 'POST' }),
    
  // POST /games/{id}/reset to clear the board
  resetGame: (id: string) => 
    fetchApi<GameState>(`/games/${id}/reset`, { method: 'POST' }),
    
  // GET /scoreboard to fetch stats
  getScoreboard: () => 
    fetchApi<ScoreboardState>('/scoreboard'),
    
  // POST /scoreboard/reset to zero out stats
  resetScoreboard: () => 
    fetchApi<ScoreboardState>('/scoreboard/reset', { method: 'POST' })
};
