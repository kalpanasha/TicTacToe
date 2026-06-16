using TicTacToe.Api.Models;

namespace TicTacToe.Api.Services;

/// <summary>
/// Pure, stateless Tic Tac Toe rules: win/draw detection and computer move
/// selection. Kept free of any session or scoreboard state so the rules can be
/// unit-tested in isolation.
/// </summary>
public static class GameEngine
{
    /// <summary>The 8 winning lines, each as three [row, col] cells.</summary>
    private static readonly int[][][] WinningLines =
    [
        // Rows
        [[0, 0], [0, 1], [0, 2]],
        [[1, 0], [1, 1], [1, 2]],
        [[2, 0], [2, 1], [2, 2]],
        // Columns
        [[0, 0], [1, 0], [2, 0]],
        [[0, 1], [1, 1], [2, 1]],
        [[0, 2], [1, 2], [2, 2]],
        // Diagonals
        [[0, 0], [1, 1], [2, 2]],
        [[0, 2], [1, 1], [2, 0]],
    ];

    /// <summary>The result of a win check: the winning player and the three cells.</summary>
    public sealed record WinResult(string Winner, List<int[]> WinningCells);

    /// <summary>Returns the winner and winning cells, or null if there is no winner.</summary>
    public static WinResult? CheckWin(string?[][] board)
    {
        foreach (var line in WinningLines)
        {
            var a = board[line[0][0]][line[0][1]];
            var b = board[line[1][0]][line[1][1]];
            var c = board[line[2][0]][line[2][1]];

            if (a is not null && a == b && b == c)
            {
                var cells = new List<int[]>
                {
                    new[] { line[0][0], line[0][1] },
                    new[] { line[1][0], line[1][1] },
                    new[] { line[2][0], line[2][1] },
                };
                return new WinResult(a, cells);
            }
        }

        return null;
    }

    /// <summary>True when every cell is filled (used together with CheckWin to detect a draw).</summary>
    public static bool IsBoardFull(string?[][] board)
    {
        for (var r = 0; r < 3; r++)
        {
            for (var c = 0; c < 3; c++)
            {
                if (board[r][c] is null)
                {
                    return false;
                }
            }
        }

        return true;
    }

    /// <summary>
    /// Returns a move that lets <paramref name="player"/> win immediately, or null
    /// if no such move exists.
    /// </summary>
    public static int[]? FindWinningMove(string?[][] board, string player)
    {
        for (var r = 0; r < 3; r++)
        {
            for (var c = 0; c < 3; c++)
            {
                if (board[r][c] is not null)
                {
                    continue;
                }

                board[r][c] = player;
                var won = CheckWin(board) is not null;
                board[r][c] = null;

                if (won)
                {
                    return [r, c];
                }
            }
        }

        return null;
    }

    /// <summary>
    /// Selects the computer's move (computer always plays "O") using the required
    /// priority: win, block, center, corner, any cell. Selection is deterministic
    /// (scan order) so the behaviour is reproducible and easy to test.
    /// </summary>
    public static int[] GetComputerMove(string?[][] board)
    {
        // 1. Win if O can win.
        var move = FindWinningMove(board, Players.O);
        if (move is not null)
        {
            return move;
        }

        // 2. Block if X can win next.
        move = FindWinningMove(board, Players.X);
        if (move is not null)
        {
            return move;
        }

        // 3. Take center if available.
        if (board[1][1] is null)
        {
            return [1, 1];
        }

        // 4. Take a corner if available.
        int[][] corners = [[0, 0], [0, 2], [2, 0], [2, 2]];
        foreach (var corner in corners)
        {
            if (board[corner[0]][corner[1]] is null)
            {
                return corner;
            }
        }

        // 5. Take any available cell.
        for (var r = 0; r < 3; r++)
        {
            for (var c = 0; c < 3; c++)
            {
                if (board[r][c] is null)
                {
                    return [r, c];
                }
            }
        }

        throw new InvalidOperationException("No available cell for the computer to play.");
    }
}
