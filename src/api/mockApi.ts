// Mock in-memory game API for local development and testing.
// This module implements the GameApi interface without network calls,
// storing state in module-level variables. Includes AI logic for
// Computer mode and full undo/reset capabilities.

import { GameApi } from './types';
import { GameState, ScoreboardState, GameMode, Player, Move } from '../types';

// === Global State ===
let scoreboard: ScoreboardState = { xWins: 0, oWins: 0, draws: 0 };
let currentGame: GameState | null = null;
let gameCounter = 1;

// Simulate network delay
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// === Helper Functions ===

// Initialize an empty 3x3 board
const createEmptyBoard = (): Player[][] => [
  [null, null, null],
  [null, null, null],
  [null, null, null],
];

// Check if a player has won. Returns the winner and winning cells if true.
const checkWin = (board: Player[][]): { winner: Player; winningCells: [number, number][] } | null => {
  // Check rows
  for (let r = 0; r < 3; r++) {
    if (board[r][0] && board[r][0] === board[r][1] && board[r][1] === board[r][2]) {
      return { winner: board[r][0], winningCells: [[r, 0], [r, 1], [r, 2]] };
    }
  }
  // Check columns
  for (let c = 0; c < 3; c++) {
    if (board[0][c] && board[0][c] === board[1][c] && board[1][c] === board[2][c]) {
      return { winner: board[0][c], winningCells: [[0, c], [1, c], [2, c]] };
    }
  }
  // Check diagonals
  if (board[0][0] && board[0][0] === board[1][1] && board[1][1] === board[2][2]) {
    return { winner: board[0][0], winningCells: [[0, 0], [1, 1], [2, 2]] };
  }
  if (board[0][2] && board[0][2] === board[1][1] && board[1][1] === board[2][0]) {
    return { winner: board[0][2], winningCells: [[0, 2], [1, 1], [2, 0]] };
  }
  return null;
};

// Check if board is completely full (draw condition)
const checkDraw = (board: Player[][]): boolean => {
  return board.every((row) => row.every((cell) => cell !== null));
};

// Update game state based on board: check for win/draw and update scoreboard
const computeGameState = (state: GameState): GameState => {
  const winStatus = checkWin(state.board);
  if (winStatus) {
    state.status = 'Won';
    state.winner = winStatus.winner;
    state.winningCells = winStatus.winningCells;
    
    // Update scoreboard once
    if (state.winner === 'X') scoreboard.xWins++;
    if (state.winner === 'O') scoreboard.oWins++;
  } else if (checkDraw(state.board)) {
    state.status = 'Draw';
    scoreboard.draws++;
  }
  return state;
};

// === Computer AI Logic ===

// Try to find a move that wins for the specified player
function findWinningMove(board: Player[][], player: 'X' | 'O'): [number, number] | null {
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      if (!board[r][c]) {
        board[r][c] = player;
        const won = checkWin(board);
        board[r][c] = null;
        if (won) return [r, c];
      }
    }
  }
  return null;
}

// Determine the computer's next move using strategy:
// 1. Win if possible
// 2. Block opponent's win
// 3. Take center
// 4. Take corner
// 5. Take any available cell
function getComputerMove(board: Player[][]): [number, number] {
  // 1. Win if O can win
  let move = findWinningMove(board, 'O');
  if (move) return move;

  // 2. Block if X can win next
  move = findWinningMove(board, 'X');
  if (move) return move;

  // 3. Take center if available
  if (!board[1][1]) return [1, 1];

  // 4. Take a corner if available
  const corners: [number, number][] = [[0, 0], [0, 2], [2, 0], [2, 2]];
  const availableCorners = corners.filter(([r, c]) => !board[r][c]);
  if (availableCorners.length > 0) {
    return availableCorners[Math.floor(Math.random() * availableCorners.length)];
  }

  // 5. Take any available cell
  const available: [number, number][] = [];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      if (!board[r][c]) available.push([r, c]);
    }
  }
  return available[Math.floor(Math.random() * available.length)];
}

// === GameApi Implementation ===

export const mockApi: GameApi = {
  // Create a new game session
  async createGame(mode: GameMode) {
    await delay(200);
    currentGame = {
      id: `game-${gameCounter++}`,
      board: createEmptyBoard(),
      currentPlayer: 'X',
      mode,
      status: 'InProgress',
      winner: null,
      winningCells: [],
      moveHistory: [],
    };
    return JSON.parse(JSON.stringify(currentGame));
  },

  // Retrieve current game state
  async getGame(id: string) {
    await delay(100);
    if (!currentGame || currentGame.id !== id) throw new Error('Game not found');
    return JSON.parse(JSON.stringify(currentGame));
  },

  // Process a move and return updated state. In Computer mode, also
  // automatically plays the computer's response move.
  async makeMove(id: string, player: 'X' | 'O', row: number, col: number) {
    await delay(100);
    if (!currentGame || currentGame.id !== id) throw new Error('Game not found');
    if (currentGame.status !== 'InProgress') throw new Error('Game already completed');
    if (currentGame.currentPlayer !== player) throw new Error('Not your turn');
    if (currentGame.board[row][col] !== null) throw new Error('Cell occupied');

    // 1. Process human move
    currentGame.board[row][col] = player;
    currentGame.moveHistory.push({
      moveNumber: currentGame.moveHistory.length + 1,
      player,
      row,
      col,
    });
    
    // Evaluate if game ends after this move
    const gameEndedAfterHuman = checkWin(currentGame.board) || checkDraw(currentGame.board);
    
    if (gameEndedAfterHuman) {
       computeGameState(currentGame);
       return JSON.parse(JSON.stringify(currentGame));
    }
    
    // Switch turn
    currentGame.currentPlayer = player === 'X' ? 'O' : 'X';
    
    // 2. If computer mode, immediately process computer move
    if (currentGame.mode === 'Computer' && currentGame.currentPlayer === 'O') {
      const [cr, cc] = getComputerMove(currentGame.board);
      currentGame.board[cr][cc] = 'O';
      currentGame.moveHistory.push({
        moveNumber: currentGame.moveHistory.length + 1,
        player: 'O',
        row: cr,
        col: cc,
      });
      computeGameState(currentGame);
      if (currentGame.status === 'InProgress') {
         currentGame.currentPlayer = 'X';
      }
    }
    
    return JSON.parse(JSON.stringify(currentGame));
  },

  // Undo the last move(s). In Computer mode, undo both the computer's
  // move and the human's move before it. Update scoreboard if needed.
  async undoMove(id: string) {
    await delay(100);
    if (!currentGame || currentGame.id !== id) throw new Error('Game not found');
    
    // If game was completed (Won/Draw), adjust scoreboard and resume play
    const wasCompleted = currentGame.status !== 'InProgress';
    if (wasCompleted) {
        if (currentGame.status === 'Won') {
            if (currentGame.winner === 'X') scoreboard.xWins--;
            else if (currentGame.winner === 'O') scoreboard.oWins--;
        } else if (currentGame.status === 'Draw') {
            scoreboard.draws--;
        }
        currentGame.status = 'InProgress';
        currentGame.winner = null;
        currentGame.winningCells = [];
    }

    if (currentGame.moveHistory.length === 0) return JSON.parse(JSON.stringify(currentGame));

    if (currentGame.mode === 'TwoPlayer') {
        // Undo one move
        const lastMove = currentGame.moveHistory.pop()!;
        currentGame.board[lastMove.row][lastMove.col] = null;
        currentGame.currentPlayer = lastMove.player;
    } else if (currentGame.mode === 'Computer') {
        // Remove both O's move and previous X's move
        const lastMove = currentGame.moveHistory.pop()!;
        currentGame.board[lastMove.row][lastMove.col] = null;
        
        if (lastMove.player === 'O' && currentGame.moveHistory.length > 0) {
            // Remove the human X's move too
            const previousMove = currentGame.moveHistory.pop()!;
            currentGame.board[previousMove.row][previousMove.col] = null;
            currentGame.currentPlayer = previousMove.player;
        } else {
             currentGame.currentPlayer = lastMove.player;
        }
    }

    return JSON.parse(JSON.stringify(currentGame));
  },

  // Reset the board to empty but keep the game ID
  async resetGame(id: string) {
    await delay(100);
    if (!currentGame || currentGame.id !== id) throw new Error('Game not found');
    currentGame.board = createEmptyBoard();
    currentGame.currentPlayer = 'X';
    currentGame.status = 'InProgress';
    currentGame.winner = null;
    currentGame.winningCells = [];
    currentGame.moveHistory = [];
    return JSON.parse(JSON.stringify(currentGame));
  },

  // Fetch current scoreboard
  async getScoreboard() {
    await delay(50);
    return { ...scoreboard };
  },

  // Reset scoreboard counters to zero
  async resetScoreboard() {
    await delay(50);
    scoreboard = { xWins: 0, oWins: 0, draws: 0 };
    return { ...scoreboard };
  }
};
