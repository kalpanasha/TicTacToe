namespace TicTacToe.Api.Models;

/// <summary>
/// A single recorded move in a game. Serialized to camelCase to match the
/// React frontend's <c>Move</c> type (moveNumber, player, row, col).
/// </summary>
public sealed class Move
{
    public int MoveNumber { get; set; }

    /// <summary>"X" or "O".</summary>
    public string Player { get; set; } = string.Empty;

    public int Row { get; set; }

    public int Col { get; set; }
}
