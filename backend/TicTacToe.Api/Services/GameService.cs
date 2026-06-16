using System.Collections.Concurrent;
using TicTacToe.Api.Models;

namespace TicTacToe.Api.Services;

/// <summary>
/// Owns all game sessions and the session-level scoreboard. This is the backend
/// "source of truth": it validates moves, advances game state, drives the
/// computer opponent, and keeps the scoreboard consistent.
///
/// Registered as a singleton. A single lock guards the in-memory state, which is
/// more than enough for a local, single-user review tool.
/// </summary>
public sealed class GameService
{
    private readonly ConcurrentDictionary<string, GameState> _games = new();
    private readonly ScoreboardState _scoreboard = new();
    private readonly object _lock = new();
    private int _counter;

    // ---- Game lifecycle -------------------------------------------------

    public GameState CreateGame(string? mode)
    {
        var resolvedMode = mode ?? GameModes.TwoPlayer;
        if (!GameModes.IsValid(resolvedMode))
        {
            throw new InvalidMoveException($"Invalid mode '{mode}'. Use 'TwoPlayer' or 'Computer'.");
        }

        lock (_lock)
        {
            var id = $"game-{++_counter}";
            var game = new GameState
            {
                Id = id,
                Board = GameState.CreateEmptyBoard(),
                CurrentPlayer = Players.X,
                Mode = resolvedMode,
                Status = GameStatuses.InProgress,
                Winner = null,
                WinningCells = new List<int[]>(),
                MoveHistory = new List<Move>(),
            };
            _games[id] = game;
            return game;
        }
    }

    public GameState GetGame(string id)
    {
        if (!_games.TryGetValue(id, out var game))
        {
            throw new GameNotFoundException(id);
        }

        return game;
    }

    /// <summary>
    /// Applies a human move, then (in Computer mode) the computer's reply.
    /// Validates the move against all rules before mutating state.
    /// </summary>
    public GameState MakeMove(string id, string? player, int row, int col)
    {
        lock (_lock)
        {
            var game = GetGame(id);

            ValidateMove(game, player, row, col);

            // 1. Apply the human move.
            game.Board[row][col] = player;
            RecordMove(game, player!, row, col);

            // If the human move ends the game, finalize and stop (computer must
            // not move after completion).
            if (TryCompleteGame(game))
            {
                return game;
            }

            // Switch turn.
            game.CurrentPlayer = Players.Opponent(player!);

            // 2. Computer replies automatically when it is O's turn.
            if (game.Mode == GameModes.Computer && game.CurrentPlayer == Players.O)
            {
                var move = GameEngine.GetComputerMove(game.Board);
                game.Board[move[0]][move[1]] = Players.O;
                RecordMove(game, Players.O, move[0], move[1]);

                if (!TryCompleteGame(game))
                {
                    game.CurrentPlayer = Players.X;
                }
            }

            return game;
        }
    }

    /// <summary>
    /// Undo. Uses Option B from the brief: undo is allowed even after the game is
    /// completed, and the scoreboard is corrected when a finished result is
    /// reversed. Two-player mode removes one move; computer mode removes the
    /// computer move plus the preceding human move.
    /// </summary>
    public GameState Undo(string id)
    {
        lock (_lock)
        {
            var game = GetGame(id);

            // If the game was completed, reverse its scoreboard effect first and
            // reopen it.
            if (game.Status != GameStatuses.InProgress)
            {
                ReverseScore(game);
                game.Status = GameStatuses.InProgress;
                game.Winner = null;
                game.WinningCells = new List<int[]>();
            }

            if (game.MoveHistory.Count == 0)
            {
                return game;
            }

            if (game.Mode == GameModes.TwoPlayer)
            {
                var last = PopMove(game);
                game.CurrentPlayer = last.Player;
            }
            else // Computer mode
            {
                var last = PopMove(game);

                if (last.Player == Players.O && game.MoveHistory.Count > 0)
                {
                    // Remove the human X move that preceded the computer's reply.
                    var previous = PopMove(game);
                    game.CurrentPlayer = previous.Player;
                }
                else
                {
                    game.CurrentPlayer = last.Player;
                }
            }

            return game;
        }
    }

    /// <summary>
    /// Resets the current game to a fresh board while keeping the same session id,
    /// mode and (crucially) the scoreboard.
    /// </summary>
    public GameState ResetGame(string id)
    {
        lock (_lock)
        {
            var game = GetGame(id);
            game.Board = GameState.CreateEmptyBoard();
            game.CurrentPlayer = Players.X;
            game.Status = GameStatuses.InProgress;
            game.Winner = null;
            game.WinningCells = new List<int[]>();
            game.MoveHistory = new List<Move>();
            return game;
        }
    }

    // ---- Scoreboard -----------------------------------------------------

    public ScoreboardState GetScoreboard()
    {
        lock (_lock)
        {
            return Clone(_scoreboard);
        }
    }

    public ScoreboardState ResetScoreboard()
    {
        lock (_lock)
        {
            _scoreboard.XWins = 0;
            _scoreboard.OWins = 0;
            _scoreboard.Draws = 0;
            return Clone(_scoreboard);
        }
    }

    // ---- Helpers --------------------------------------------------------

    private static void ValidateMove(GameState game, string? player, int row, int col)
    {
        if (game.Status != GameStatuses.InProgress)
        {
            throw new InvalidMoveException("Game already completed.");
        }

        if (!Players.IsValid(player))
        {
            throw new InvalidMoveException($"Invalid player '{player}'. Use 'X' or 'O'.");
        }

        if (row is < 0 or > 2 || col is < 0 or > 2)
        {
            throw new InvalidMoveException("Move is outside the board.");
        }

        if (game.CurrentPlayer != player)
        {
            throw new InvalidMoveException($"It is {game.CurrentPlayer}'s turn.");
        }

        if (game.Board[row][col] is not null)
        {
            throw new InvalidMoveException("Cell is already occupied.");
        }
    }

    private static void RecordMove(GameState game, string player, int row, int col)
    {
        game.MoveHistory.Add(new Move
        {
            MoveNumber = game.MoveHistory.Count + 1,
            Player = player,
            Row = row,
            Col = col,
        });
    }

    /// <summary>
    /// If the board is now won or drawn, finalizes status/winner/winningCells and
    /// updates the scoreboard exactly once. Returns true when the game ended.
    /// </summary>
    private bool TryCompleteGame(GameState game)
    {
        var win = GameEngine.CheckWin(game.Board);
        if (win is not null)
        {
            game.Status = GameStatuses.Won;
            game.Winner = win.Winner;
            game.WinningCells = win.WinningCells;

            if (win.Winner == Players.X)
            {
                _scoreboard.XWins++;
            }
            else
            {
                _scoreboard.OWins++;
            }

            return true;
        }

        if (GameEngine.IsBoardFull(game.Board))
        {
            game.Status = GameStatuses.Draw;
            _scoreboard.Draws++;
            return true;
        }

        return false;
    }

    private void ReverseScore(GameState game)
    {
        if (game.Status == GameStatuses.Won)
        {
            if (game.Winner == Players.X && _scoreboard.XWins > 0)
            {
                _scoreboard.XWins--;
            }
            else if (game.Winner == Players.O && _scoreboard.OWins > 0)
            {
                _scoreboard.OWins--;
            }
        }
        else if (game.Status == GameStatuses.Draw && _scoreboard.Draws > 0)
        {
            _scoreboard.Draws--;
        }
    }

    private static Move PopMove(GameState game)
    {
        var last = game.MoveHistory[^1];
        game.MoveHistory.RemoveAt(game.MoveHistory.Count - 1);
        game.Board[last.Row][last.Col] = null;
        return last;
    }

    private static ScoreboardState Clone(ScoreboardState s) => new()
    {
        XWins = s.XWins,
        OWins = s.OWins,
        Draws = s.Draws,
    };
}
