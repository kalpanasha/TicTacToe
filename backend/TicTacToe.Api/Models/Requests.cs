namespace TicTacToe.Api.Models;

/// <summary>Body for <c>POST /api/games</c>.</summary>
public sealed class CreateGameRequest
{
    /// <summary>"TwoPlayer" (default) or "Computer".</summary>
    public string? Mode { get; set; }
}

/// <summary>Body for <c>POST /api/games/{id}/moves</c>.</summary>
public sealed class MoveRequest
{
    /// <summary>"X" or "O".</summary>
    public string? Player { get; set; }

    public int Row { get; set; }

    public int Col { get; set; }
}
