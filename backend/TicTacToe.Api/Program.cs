using Microsoft.OpenApi;
using TicTacToe.Api.Models;
using TicTacToe.Api.Services;

var builder = WebApplication.CreateBuilder(args);

// Listen on the URL the React frontend expects (see src/api/restApi.ts).
builder.WebHost.UseUrls("http://localhost:5000");

// The game/scoreboard state lives in this singleton for the app's lifetime.
builder.Services.AddSingleton<GameService>();

// Swagger / OpenAPI.
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(options =>
{
    options.SwaggerDoc("v1", new OpenApiInfo
    {
        Title = "Tic Tac Toe API",
        Version = "v1",
        Description =
            "REST API for the Tic Tac Toe game. The backend owns all game state, " +
            "move validation, win/draw detection, move history, and the scoreboard.",
    });
});

const string CorsPolicy = "frontend";
builder.Services.AddCors(options =>
{
    options.AddPolicy(CorsPolicy, policy =>
        policy.AllowAnyOrigin().AllowAnyMethod().AllowAnyHeader());
});

var app = builder.Build();

// Serve the OpenAPI document and interactive Swagger UI (at /swagger).
app.UseSwagger();
app.UseSwaggerUI(options =>
{
    options.SwaggerEndpoint("/swagger/v1/swagger.json", "Tic Tac Toe API v1");
    options.DocumentTitle = "Tic Tac Toe API";
});

app.UseCors(CorsPolicy);

// Translate domain exceptions into clean HTTP status codes + JSON messages.
app.Use(async (context, next) =>
{
    try
    {
        await next();
    }
    catch (GameNotFoundException ex)
    {
        await WriteError(context, StatusCodes.Status404NotFound, ex.Message);
    }
    catch (InvalidMoveException ex)
    {
        await WriteError(context, StatusCodes.Status400BadRequest, ex.Message);
    }
});

static Task WriteError(HttpContext context, int statusCode, string message)
{
    context.Response.StatusCode = statusCode;
    context.Response.ContentType = "application/json";
    return context.Response.WriteAsJsonAsync(new { error = message });
}

// ---- Game endpoints ----------------------------------------------------

var games = app.MapGroup("/api/games").WithTags("Games");

// Create a new game session.
games.MapPost("/", (CreateGameRequest? body, GameService service) =>
        Results.Ok(service.CreateGame(body?.Mode)))
    .WithName("CreateGame")
    .WithSummary("Create a new game session")
    .Produces<GameState>(StatusCodes.Status200OK)
    .ProducesProblem(StatusCodes.Status400BadRequest);

// Get current game state.
games.MapGet("/{id}", (string id, GameService service) =>
        Results.Ok(service.GetGame(id)))
    .WithName("GetGame")
    .WithSummary("Get current game state")
    .Produces<GameState>(StatusCodes.Status200OK)
    .ProducesProblem(StatusCodes.Status404NotFound);

// Submit a player move (and the computer's reply in Computer mode).
games.MapPost("/{id}/moves", (string id, MoveRequest body, GameService service) =>
        Results.Ok(service.MakeMove(id, body.Player, body.Row, body.Col)))
    .WithName("MakeMove")
    .WithSummary("Submit a player move")
    .Produces<GameState>(StatusCodes.Status200OK)
    .ProducesProblem(StatusCodes.Status400BadRequest)
    .ProducesProblem(StatusCodes.Status404NotFound);

// Undo the last move (mode-aware).
games.MapPost("/{id}/undo", (string id, GameService service) =>
        Results.Ok(service.Undo(id)))
    .WithName("UndoMove")
    .WithSummary("Undo the last move (mode-aware)")
    .Produces<GameState>(StatusCodes.Status200OK)
    .ProducesProblem(StatusCodes.Status404NotFound);

// Reset the current game; scoreboard is preserved.
games.MapPost("/{id}/reset", (string id, GameService service) =>
        Results.Ok(service.ResetGame(id)))
    .WithName("ResetGame")
    .WithSummary("Reset the current game (scoreboard preserved)")
    .Produces<GameState>(StatusCodes.Status200OK)
    .ProducesProblem(StatusCodes.Status404NotFound);

// ---- Scoreboard endpoints ---------------------------------------------

var scoreboard = app.MapGroup("/api/scoreboard").WithTags("Scoreboard");

scoreboard.MapGet("/", (GameService service) =>
        Results.Ok(service.GetScoreboard()))
    .WithName("GetScoreboard")
    .WithSummary("Get the session scoreboard")
    .Produces<ScoreboardState>(StatusCodes.Status200OK);

scoreboard.MapPost("/reset", (GameService service) =>
        Results.Ok(service.ResetScoreboard()))
    .WithName("ResetScoreboard")
    .WithSummary("Reset the session scoreboard")
    .Produces<ScoreboardState>(StatusCodes.Status200OK);

// Simple health check.
app.MapGet("/", () => Results.Ok(new { name = "TicTacToe.Api", status = "ok" }))
    .WithTags("Health")
    .WithSummary("Health check")
    .ExcludeFromDescription();

app.Run();

// Exposed so the integration/unit test project can reference the app assembly.
public partial class Program;
