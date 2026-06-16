namespace TicTacToe.Api.Models;

/// <summary>
/// Session-level scoreboard. Matches the frontend <c>ScoreboardState</c> type.
/// </summary>
public sealed class ScoreboardState
{
    public int XWins { get; set; }

    public int OWins { get; set; }

    public int Draws { get; set; }
}
