namespace TicTacToe.Api.Models;

/// <summary>
/// Game constants kept as plain strings so the JSON payload matches the
/// frontend's string-literal unions exactly (no enum casing surprises).
/// </summary>
public static class GameModes
{
    public const string TwoPlayer = "TwoPlayer";
    public const string Computer = "Computer";

    public static bool IsValid(string? mode) =>
        mode is TwoPlayer or Computer;
}

public static class GameStatuses
{
    public const string InProgress = "InProgress";
    public const string Won = "Won";
    public const string Draw = "Draw";
}

public static class Players
{
    public const string X = "X";
    public const string O = "O";

    public static string Opponent(string player) => player == X ? O : X;

    public static bool IsValid(string? player) => player is X or O;
}

/// <summary>
/// The complete, serializable state of a single Tic Tac Toe game. This is the
/// backend's source of truth and is shaped to match the frontend
/// <c>GameState</c> type one-to-one.
/// </summary>
public sealed class GameState
{
    public string Id { get; set; } = string.Empty;

    /// <summary>3x3 board. Each cell is "X", "O" or null.</summary>
    public string?[][] Board { get; set; } = CreateEmptyBoard();

    /// <summary>"X" or "O".</summary>
    public string CurrentPlayer { get; set; } = Players.X;

    /// <summary>"TwoPlayer" or "Computer".</summary>
    public string Mode { get; set; } = GameModes.TwoPlayer;

    /// <summary>"InProgress", "Won" or "Draw".</summary>
    public string Status { get; set; } = GameStatuses.InProgress;

    /// <summary>"X", "O" or null.</summary>
    public string? Winner { get; set; }

    /// <summary>Winning cells as [row, col] pairs; empty when there is no winner.</summary>
    public List<int[]> WinningCells { get; set; } = new();

    public List<Move> MoveHistory { get; set; } = new();

    public static string?[][] CreateEmptyBoard() =>
    [
        [null, null, null],
        [null, null, null],
        [null, null, null],
    ];
}
