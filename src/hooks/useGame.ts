// `useGame` is a custom React hook that encapsulates the core game
// state, interactions with the API layer, and derived UI state
// (loading / error). Components import and call this hook to get
// the current `gameState` and action handlers (createGame, makeMove,
// undoMove, resetGame, resetScoreboard).
import { useState, useCallback, useEffect } from 'react';
import { GameState, ScoreboardState, GameMode, Player } from '../types';
import { api } from '../api';

export function useGame() {
  // Primary game state stored locally and kept in sync with the API
  const [gameState, setGameState] = useState<GameState | null>(null);
  // Scoreboard aggregated across games
  const [scoreboard, setScoreboard] = useState<ScoreboardState>({ xWins: 0, oWins: 0, draws: 0 });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch the latest scoreboard from the API and update local state
  const refreshScoreboard = useCallback(async () => {
    try {
        const stats = await api.getScoreboard();
        setScoreboard(stats);
    } catch (err: any) {
        console.error("Failed to fetch scoreboard:", err);
    }
  }, []);

  // Create a new game session (TwoPlayer or Computer)
  const createGame = useCallback(async (mode: GameMode) => {
    setLoading(true);
    setError(null);
    try {
      const newGame = await api.createGame(mode);
      setGameState(newGame);
    } catch (err: any) {
      setError(err.message || 'Failed to create game');
    } finally {
      setLoading(false);
    }
  }, []);

  // Make a move for the current player at (row, col). The API
  // authoritatively returns the updated GameState which we store.
  const makeMove = useCallback(async (row: number, col: number) => {
    if (!gameState) return;
    setLoading(true);
    setError(null);
    try {
      const updatedGame = await api.makeMove(gameState.id, gameState.currentPlayer as 'X'|'O', row, col);
      setGameState(updatedGame);
      // If the game finished, refresh the scoreboard to reflect the result
      if (updatedGame.status !== 'InProgress') {
         await refreshScoreboard();
      }
    } catch (err: any) {
      setError(err.message || 'Invalid move');
    } finally {
      setLoading(false);
    }
  }, [gameState, refreshScoreboard]);

  // Undo the last move(s). The API returns the corrected GameState;
  // we refresh the scoreboard because undoing can change recorded results.
  const undoMove = useCallback(async () => {
    if (!gameState) return;
    setLoading(true);
    setError(null);
    try {
      const updatedGame = await api.undoMove(gameState.id);
      setGameState(updatedGame);
      await refreshScoreboard(); // Required because undoing a Win/Draw will decrement score
    } catch (err: any) {
      setError(err.message || 'Failed to undo');
    } finally {
      setLoading(false);
    }
  }, [gameState, refreshScoreboard]);

  // Reset the current board to a fresh state for the same game session
  const resetGame = useCallback(async () => {
    if (!gameState) return;
    setLoading(true);
    setError(null);
    try {
      const updatedGame = await api.resetGame(gameState.id);
      setGameState(updatedGame);
    } catch (err: any) {
      setError(err.message || 'Failed to reset game');
    } finally {
      setLoading(false);
    }
  }, [gameState]);

  // Reset scoreboard counters to zero via API
  const resetScoreboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const newScore = await api.resetScoreboard();
      setScoreboard(newScore);
    } catch (err: any) {
      setError(err.message || 'Failed to reset scoreboard');
    } finally {
      setLoading(false);
    }
  }, []);

  // Initialize the hook: create a default TwoPlayer game and fetch
  // the scoreboard on mount.
  useEffect(() => {
     // Initialize game on load
     createGame('TwoPlayer');
     refreshScoreboard();
  }, [createGame, refreshScoreboard]);

  return {
    gameState,
    scoreboard,
    loading,
    error,
    createGame,
    makeMove,
    undoMove,
    resetGame,
    resetScoreboard,
  };
}
