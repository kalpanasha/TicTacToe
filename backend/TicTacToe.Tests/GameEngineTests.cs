using TicTacToe.Api.Models;
using TicTacToe.Api.Services;
using Xunit;

namespace TicTacToe.Tests;

/// <summary>Unit tests for the pure rules engine (win/draw/computer logic).</summary>
public class GameEngineTests
{
    private static string?[][] Board(params string?[] cells)
    {
        // Builds a board from 9 row-major cells ("X", "O" or null).
        return
        [
            [cells[0], cells[1], cells[2]],
            [cells[3], cells[4], cells[5]],
            [cells[6], cells[7], cells[8]],
        ];
    }

    [Fact]
    public void CheckWin_DetectsRow()
    {
        var board = Board(
            "X", "X", "X",
            "O", "O", null,
            null, null, null);

        var result = GameEngine.CheckWin(board);

        Assert.NotNull(result);
        Assert.Equal("X", result!.Winner);
        Assert.Equal(new[] { new[] { 0, 0 }, new[] { 0, 1 }, new[] { 0, 2 } }, result.WinningCells);
    }

    [Fact]
    public void CheckWin_DetectsColumn()
    {
        var board = Board(
            "O", "X", null,
            "O", "X", null,
            "O", null, null);

        var result = GameEngine.CheckWin(board);

        Assert.NotNull(result);
        Assert.Equal("O", result!.Winner);
        Assert.Equal(new[] { new[] { 0, 0 }, new[] { 1, 0 }, new[] { 2, 0 } }, result.WinningCells);
    }

    [Fact]
    public void CheckWin_DetectsDiagonal()
    {
        var board = Board(
            "X", "O", null,
            "O", "X", null,
            null, null, "X");

        var result = GameEngine.CheckWin(board);

        Assert.NotNull(result);
        Assert.Equal("X", result!.Winner);
        Assert.Equal(new[] { new[] { 0, 0 }, new[] { 1, 1 }, new[] { 2, 2 } }, result.WinningCells);
    }

    [Fact]
    public void CheckWin_ReturnsNull_WhenNoWinner()
    {
        var board = Board(
            "X", "O", "X",
            "X", "O", "O",
            "O", "X", null);

        Assert.Null(GameEngine.CheckWin(board));
    }

    [Fact]
    public void IsBoardFull_TrueOnlyWhenAllCellsFilled()
    {
        var full = Board(
            "X", "O", "X",
            "X", "O", "O",
            "O", "X", "X");
        var notFull = Board(
            "X", "O", "X",
            "X", "O", "O",
            "O", "X", null);

        Assert.True(GameEngine.IsBoardFull(full));
        Assert.False(GameEngine.IsBoardFull(notFull));
    }

    [Fact]
    public void ComputerMove_TakesWinningMove()
    {
        // O can complete the middle row at (1,2).
        var board = Board(
            "X", "X", null,
            "O", "O", null,
            null, null, null);

        Assert.Equal(new[] { 1, 2 }, GameEngine.GetComputerMove(board));
    }

    [Fact]
    public void ComputerMove_BlocksOpponentWin()
    {
        // O cannot win; X threatens the top row, so O must block at (0,2).
        var board = Board(
            "X", "X", null,
            "O", null, null,
            null, null, null);

        Assert.Equal(new[] { 0, 2 }, GameEngine.GetComputerMove(board));
    }

    [Fact]
    public void ComputerMove_TakesCenter_WhenNoWinOrBlock()
    {
        var board = Board(
            "X", null, null,
            null, null, null,
            null, null, null);

        Assert.Equal(new[] { 1, 1 }, GameEngine.GetComputerMove(board));
    }

    [Fact]
    public void ComputerMove_TakesCorner_WhenCenterTaken()
    {
        var board = Board(
            null, null, null,
            null, "X", null,
            null, null, null);

        Assert.Equal(new[] { 0, 0 }, GameEngine.GetComputerMove(board));
    }
}
