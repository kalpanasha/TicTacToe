using TicTacToe.Api.Models;
using TicTacToe.Api.Services;
using Xunit;

namespace TicTacToe.Tests;

/// <summary>
/// Tests for the stateful service: move validation, turn switching, win/draw,
/// reset, undo (both modes), and scoreboard consistency.
/// </summary>
public class GameServiceTests
{
    private static GameService NewService() => new();

    [Fact]
    public void CreateGame_StartsInProgressWithEmptyBoardAndPlayerX()
    {
        var service = NewService();

        var game = service.CreateGame(GameModes.TwoPlayer);

        Assert.Equal(GameStatuses.InProgress, game.Status);
        Assert.Equal(Players.X, game.CurrentPlayer);
        Assert.Empty(game.MoveHistory);
        Assert.All(game.Board, row => Assert.All(row, Assert.Null));
    }

    [Fact]
    public void CreateGame_RejectsInvalidMode()
    {
        var service = NewService();

        Assert.Throws<InvalidMoveException>(() => service.CreateGame("SinglePlayer"));
    }

    [Fact]
    public void MakeMove_ValidMove_PlacesMarkAndRecordsHistory()
    {
        var service = NewService();
        var game = service.CreateGame(GameModes.TwoPlayer);

        var updated = service.MakeMove(game.Id, Players.X, 0, 0);

        Assert.Equal(Players.X, updated.Board[0][0]);
        Assert.Single(updated.MoveHistory);
        Assert.Equal(1, updated.MoveHistory[0].MoveNumber);
        Assert.Equal(Players.X, updated.MoveHistory[0].Player);
        Assert.Equal(0, updated.MoveHistory[0].Row);
        Assert.Equal(0, updated.MoveHistory[0].Col);
    }

    [Fact]
    public void MakeMove_SwitchesTurnAfterValidMove()
    {
        var service = NewService();
        var game = service.CreateGame(GameModes.TwoPlayer);

        var updated = service.MakeMove(game.Id, Players.X, 0, 0);

        Assert.Equal(Players.O, updated.CurrentPlayer);
    }

    [Fact]
    public void MakeMove_RejectsWrongPlayer()
    {
        var service = NewService();
        var game = service.CreateGame(GameModes.TwoPlayer);

        // It is X's turn, but O attempts to move.
        Assert.Throws<InvalidMoveException>(() => service.MakeMove(game.Id, Players.O, 0, 0));
    }

    [Fact]
    public void MakeMove_RejectsOccupiedCell()
    {
        var service = NewService();
        var game = service.CreateGame(GameModes.TwoPlayer);
        service.MakeMove(game.Id, Players.X, 0, 0);

        Assert.Throws<InvalidMoveException>(() => service.MakeMove(game.Id, Players.O, 0, 0));
    }

    [Theory]
    [InlineData(-1, 0)]
    [InlineData(3, 0)]
    [InlineData(0, 3)]
    public void MakeMove_RejectsOutOfBounds(int row, int col)
    {
        var service = NewService();
        var game = service.CreateGame(GameModes.TwoPlayer);

        Assert.Throws<InvalidMoveException>(() => service.MakeMove(game.Id, Players.X, row, col));
    }

    [Fact]
    public void MakeMove_AfterCompletion_IsRejected()
    {
        var service = NewService();
        var game = service.CreateGame(GameModes.TwoPlayer);
        PlayXWinTopRow(service, game.Id);

        // Game is won; any further move must be rejected.
        Assert.Throws<InvalidMoveException>(() => service.MakeMove(game.Id, Players.O, 2, 2));
    }

    [Fact]
    public void MakeMove_RowWin_SetsWonAndWinningCellsAndScore()
    {
        var service = NewService();
        var game = service.CreateGame(GameModes.TwoPlayer);

        var final = PlayXWinTopRow(service, game.Id);

        Assert.Equal(GameStatuses.Won, final.Status);
        Assert.Equal(Players.X, final.Winner);
        Assert.Equal(new[] { new[] { 0, 0 }, new[] { 0, 1 }, new[] { 0, 2 } }, final.WinningCells);
        Assert.Equal(1, service.GetScoreboard().XWins);
    }

    [Fact]
    public void MakeMove_ColumnWin_IsDetected()
    {
        var service = NewService();
        var game = service.CreateGame(GameModes.TwoPlayer);

        service.MakeMove(game.Id, Players.X, 0, 0);
        service.MakeMove(game.Id, Players.O, 0, 1);
        service.MakeMove(game.Id, Players.X, 1, 0);
        service.MakeMove(game.Id, Players.O, 1, 1);
        var final = service.MakeMove(game.Id, Players.X, 2, 0);

        Assert.Equal(GameStatuses.Won, final.Status);
        Assert.Equal(Players.X, final.Winner);
    }

    [Fact]
    public void MakeMove_DiagonalWin_IsDetected()
    {
        var service = NewService();
        var game = service.CreateGame(GameModes.TwoPlayer);

        service.MakeMove(game.Id, Players.X, 0, 0);
        service.MakeMove(game.Id, Players.O, 0, 1);
        service.MakeMove(game.Id, Players.X, 1, 1);
        service.MakeMove(game.Id, Players.O, 0, 2);
        var final = service.MakeMove(game.Id, Players.X, 2, 2);

        Assert.Equal(GameStatuses.Won, final.Status);
        Assert.Equal(Players.X, final.Winner);
    }

    [Fact]
    public void MakeMove_Draw_SetsDrawAndUpdatesScore()
    {
        var service = NewService();
        var game = service.CreateGame(GameModes.TwoPlayer);

        // X O X / X O O / O X X  -> full board, no winner.
        service.MakeMove(game.Id, Players.X, 0, 0);
        service.MakeMove(game.Id, Players.O, 0, 1);
        service.MakeMove(game.Id, Players.X, 0, 2);
        service.MakeMove(game.Id, Players.O, 1, 1);
        service.MakeMove(game.Id, Players.X, 1, 0);
        service.MakeMove(game.Id, Players.O, 1, 2);
        service.MakeMove(game.Id, Players.X, 2, 1);
        service.MakeMove(game.Id, Players.O, 2, 0);
        var final = service.MakeMove(game.Id, Players.X, 2, 2);

        Assert.Equal(GameStatuses.Draw, final.Status);
        Assert.Null(final.Winner);
        Assert.Equal(1, service.GetScoreboard().Draws);
    }

    [Fact]
    public void ResetGame_ClearsBoardButKeepsScoreboard()
    {
        var service = NewService();
        var game = service.CreateGame(GameModes.TwoPlayer);
        PlayXWinTopRow(service, game.Id);

        var reset = service.ResetGame(game.Id);

        Assert.Equal(GameStatuses.InProgress, reset.Status);
        Assert.Equal(Players.X, reset.CurrentPlayer);
        Assert.Empty(reset.MoveHistory);
        Assert.All(reset.Board, row => Assert.All(row, Assert.Null));
        // Scoreboard from the completed game is preserved.
        Assert.Equal(1, service.GetScoreboard().XWins);
    }

    [Fact]
    public void Undo_TwoPlayerMode_RemovesOnlyLastMove()
    {
        var service = NewService();
        var game = service.CreateGame(GameModes.TwoPlayer);
        service.MakeMove(game.Id, Players.X, 0, 0);
        service.MakeMove(game.Id, Players.O, 1, 1);

        var afterUndo = service.Undo(game.Id);

        Assert.Single(afterUndo.MoveHistory);
        Assert.Null(afterUndo.Board[1][1]);
        Assert.Equal(Players.X, afterUndo.Board[0][0]);
        // O's move was removed, so it is O's turn again.
        Assert.Equal(Players.O, afterUndo.CurrentPlayer);
    }

    [Fact]
    public void Undo_ComputerMode_RemovesComputerAndHumanMove()
    {
        var service = NewService();
        var game = service.CreateGame(GameModes.Computer);

        // Human X plays; the service auto-plays computer O.
        var afterMove = service.MakeMove(game.Id, Players.X, 0, 0);
        Assert.Equal(2, afterMove.MoveHistory.Count);

        var afterUndo = service.Undo(game.Id);

        Assert.Empty(afterUndo.MoveHistory);
        Assert.Equal(Players.X, afterUndo.CurrentPlayer);
        Assert.All(afterUndo.Board, row => Assert.All(row, Assert.Null));
    }

    [Fact]
    public void Undo_WhenNoMoves_IsNoOp()
    {
        var service = NewService();
        var game = service.CreateGame(GameModes.TwoPlayer);

        var afterUndo = service.Undo(game.Id);

        Assert.Empty(afterUndo.MoveHistory);
        Assert.Equal(Players.X, afterUndo.CurrentPlayer);
    }

    [Fact]
    public void Undo_AfterWin_ReopensGameAndCorrectsScoreboard()
    {
        var service = NewService();
        var game = service.CreateGame(GameModes.TwoPlayer);
        PlayXWinTopRow(service, game.Id);
        Assert.Equal(1, service.GetScoreboard().XWins);

        var afterUndo = service.Undo(game.Id);

        Assert.Equal(GameStatuses.InProgress, afterUndo.Status);
        Assert.Null(afterUndo.Winner);
        Assert.Empty(afterUndo.WinningCells);
        // Option B: reversing a completed win decrements the scoreboard.
        Assert.Equal(0, service.GetScoreboard().XWins);
    }

    [Fact]
    public void ComputerMode_ComputerRespondsAutomatically()
    {
        var service = NewService();
        var game = service.CreateGame(GameModes.Computer);

        var afterMove = service.MakeMove(game.Id, Players.X, 0, 0);

        Assert.Equal(2, afterMove.MoveHistory.Count);
        Assert.Equal(Players.O, afterMove.MoveHistory[1].Player);
        Assert.Equal(Players.X, afterMove.CurrentPlayer);
    }

    [Fact]
    public void Scoreboard_UpdatesOnlyOncePerCompletedGame()
    {
        var service = NewService();
        var game = service.CreateGame(GameModes.TwoPlayer);
        PlayXWinTopRow(service, game.Id);

        // A redundant move after completion is rejected and must not change score.
        Assert.Throws<InvalidMoveException>(() => service.MakeMove(game.Id, Players.O, 2, 2));
        Assert.Equal(1, service.GetScoreboard().XWins);
    }

    [Fact]
    public void ResetScoreboard_ZeroesAllCounters()
    {
        var service = NewService();
        var game = service.CreateGame(GameModes.TwoPlayer);
        PlayXWinTopRow(service, game.Id);

        var reset = service.ResetScoreboard();

        Assert.Equal(0, reset.XWins);
        Assert.Equal(0, reset.OWins);
        Assert.Equal(0, reset.Draws);
    }

    [Fact]
    public void GetGame_UnknownId_Throws()
    {
        var service = NewService();

        Assert.Throws<GameNotFoundException>(() => service.GetGame("nope"));
    }

    // Plays X across the top row to a win: X(0,0) O(1,0) X(0,1) O(1,1) X(0,2).
    private static GameState PlayXWinTopRow(GameService service, string id)
    {
        service.MakeMove(id, Players.X, 0, 0);
        service.MakeMove(id, Players.O, 1, 0);
        service.MakeMove(id, Players.X, 0, 1);
        service.MakeMove(id, Players.O, 1, 1);
        return service.MakeMove(id, Players.X, 0, 2);
    }
}
