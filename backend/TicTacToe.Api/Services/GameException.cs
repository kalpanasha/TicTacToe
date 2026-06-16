namespace TicTacToe.Api.Services;

/// <summary>Thrown when a requested game cannot be found. Maps to HTTP 404.</summary>
public sealed class GameNotFoundException(string id)
    : Exception($"Game '{id}' not found");

/// <summary>Thrown when a move/operation is invalid. Maps to HTTP 400.</summary>
public sealed class InvalidMoveException(string message) : Exception(message);
