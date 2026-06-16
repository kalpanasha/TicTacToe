# Tic Tac Toe — React + .NET

A browser-based Tic Tac Toe application with a **React + TypeScript** frontend and a
**.NET 9 Web API** backend, both running locally. Play two-player or against a basic
computer opponent, with move history, undo, win/draw detection, and a session
scoreboard owned by the backend.

---

## Project Overview

The backend is the **source of truth** for all game state. The React frontend renders
whatever state the backend returns and calls REST endpoints for every game action
(create, move, undo, reset, scoreboard). Game rules, move validation, win/draw
detection, move history, and the scoreboard all live in the .NET API.

- **Frontend:** `src/` — React 19 + TypeScript + Vite + Tailwind (already provided).
- **Backend:** `backend/` — .NET 9 minimal Web API + xUnit tests (this implementation).

## Tech Stack

| Layer        | Technology                                   |
|--------------|----------------------------------------------|
| Frontend     | React 19, TypeScript, Vite, Tailwind CSS     |
| Backend      | .NET 9, ASP.NET Core Minimal APIs            |
| API style    | REST (JSON)                                   |
| API docs     | Swagger UI / OpenAPI (Swashbuckle)           |
| Storage      | In-memory (singleton service)                |
| Tests        | xUnit (backend game logic)                   |
| Source ctrl  | GitHub                                        |

## Features Implemented

- ✅ Standard 3×3 board; empty cells clickable, occupied cells locked.
- ✅ Player X / Player O turns with clear current-player display; turns alternate only on valid moves.
- ✅ Win detection for any row, column, or diagonal, with **winning cells highlighted**.
- ✅ Draw detection when the board is full with no winner.
- ✅ Reset Game (clears board/history/status, keeps scoreboard).
- ✅ Move history (move number, player, cell position) updated every valid move.
- ✅ Undo Last Move, mode-aware (see [Undo behaviour](#undo-behaviour)).
- ✅ Session scoreboard (X wins / O wins / draws), served by the backend, updated once per completed game.
- ✅ Reset Scoreboard (separate from Reset Game).
- ✅ Two Player Mode and Play Against Computer.
- ✅ Computer opponent following the required priority (win → block → center → corner → any).
- ✅ Full server-side move validation (out of board, occupied cell, after completion, wrong player).
- ✅ Backend unit tests covering all required game-logic scenarios.

---

## How to Run the Backend Locally

**Prerequisites:** [.NET SDK 9.0+](https://dotnet.microsoft.com/download)

```bash
cd backend
dotnet run --project TicTacToe.Api
```

The API starts on **http://localhost:5000**. A health check is available at `GET /`.

**Interactive API docs (Swagger UI):** once the backend is running, open
**http://localhost:5000/swagger** to explore and try every endpoint. The raw
OpenAPI document is served at `http://localhost:5000/swagger/v1/swagger.json`.

## How to Run the Frontend Locally

**Prerequisites:** Node.js 18+

```bash
# from the repository root
npm install
npm run dev
```

The app runs on **http://localhost:3000** and talks to the backend at
`http://localhost:5000/api`.

- The frontend/backend switch lives in [`src/api/index.ts`](src/api/index.ts):
  `USE_REAL_BACKEND` is set to `true` so the UI uses the real .NET API. Set it to
  `false` to fall back to the in-browser mock (useful for frontend-only demos).
- The backend base URL can be overridden with the `VITE_API_BASE_URL` environment
  variable (default `http://localhost:5000/api`).

**Run order:** start the backend first, then the frontend.

---

## API Endpoint Summary

Base URL: `http://localhost:5000/api`

> 💡 An interactive **Swagger UI** is available at `http://localhost:5000/swagger`
> when the backend is running, with the full OpenAPI spec at
> `http://localhost:5000/swagger/v1/swagger.json`.

| Method | Endpoint                  | Purpose                          |
|--------|---------------------------|----------------------------------|
| POST   | `/games`                  | Create a new game session        |
| GET    | `/games/{id}`             | Get current game state           |
| POST   | `/games/{id}/moves`       | Submit a player move             |
| POST   | `/games/{id}/undo`        | Undo last move (mode-aware)      |
| POST   | `/games/{id}/reset`       | Reset the current game           |
| GET    | `/scoreboard`             | Get scoreboard                   |
| POST   | `/scoreboard/reset`       | Reset scoreboard                 |

### Create game — `POST /api/games`

```json
// request
{ "mode": "TwoPlayer" }     // or "Computer"  (defaults to "TwoPlayer")
```

### Submit move — `POST /api/games/{id}/moves`

```json
// request
{ "player": "X", "row": 0, "col": 0 }
```

In Computer mode, when the human (X) plays, the response already includes the
computer's (O) reply.

### Game State response (returned by create / move / undo / reset / get)

```json
{
  "id": "game-1",
  "board": [["X", null, null], [null, "O", null], [null, null, null]],
  "currentPlayer": "X",
  "mode": "TwoPlayer",
  "status": "InProgress",
  "winner": null,
  "winningCells": [],
  "moveHistory": [
    { "moveNumber": 1, "player": "X", "row": 0, "col": 0 },
    { "moveNumber": 2, "player": "O", "row": 1, "col": 1 }
  ]
}
```

- `board`: 3×3 array; each cell is `"X"`, `"O"`, or `null`.
- `status`: `"InProgress"`, `"Won"`, or `"Draw"`.
- `winner`: `"X"`, `"O"`, or `null`.
- `winningCells`: array of `[row, col]` pairs (empty unless won).

### Scoreboard response

```json
{ "xWins": 0, "oWins": 0, "draws": 0 }
```

### Error responses

Invalid operations return a JSON body with an `error` field:

- `400 Bad Request` — invalid move (out of board, occupied cell, wrong player, after completion) or invalid mode.
- `404 Not Found` — unknown game id.

```json
{ "error": "Cell is already occupied." }
```

---

## How to Run Tests

```bash
cd backend
dotnet test
```

The backend test suite (xUnit) covers the required scenarios:

- Valid move, invalid move (wrong player / occupied / out of bounds / after completion)
- Turn switching
- Row win, column win, diagonal win
- Draw
- Reset game (and scoreboard preserved)
- Undo in two-player mode
- Undo in computer mode
- Scoreboard update (and "update only once" guarantee)
- Computer move selection (win / block / center / corner priority)
- Move after game completion

Tests are split into:
- `GameEngineTests.cs` — pure rules (win/draw/computer logic).
- `GameServiceTests.cs` — stateful transitions and scoreboard consistency.

---

## Undo behaviour

Undo is **mode-aware**, as required:

- **Two Player Mode** — removes only the most recent move. If X then O played and you
  undo, O's move is removed and it becomes O's turn again.
- **Computer Mode** — removes the computer's last move **and** the human's previous
  move together, returning control to X.

Undo is disabled in the UI when there are no moves to undo.

---

## Design Decisions

- **Backend owns the state.** Per the brief's "Backend State Ownership" clarification,
  the .NET service is the single source of truth. The frontend only renders backend
  responses. The previous in-browser mock (`src/api/mockApi.ts`) is retained behind a
  flag for frontend-only demos.
- **Scoreboard & Undo — Option B (Allow Undo After Completion).** Undo is allowed even
  after a game is won or drawn. When a completed result is reversed, the scoreboard is
  corrected (the recorded win/draw is decremented). This matches the behaviour the
  frontend already assumed (`useGame` refreshes the scoreboard after every undo).
- **Deterministic computer moves.** The required priority is win → block → center →
  corner → any cell. Corner/any-cell selection is deterministic (board scan order)
  rather than random, so behaviour is reproducible and easy to unit-test.
- **In-memory storage.** A singleton `GameService` holds games (keyed by id) and the
  scoreboard, guarded by a lock. This is sufficient for a local review tool; no
  database is required.
- **Strings over enums on the wire.** `mode`, `status`, and player values are plain
  strings so the JSON payload matches the frontend's TypeScript string-literal unions
  exactly, with no enum-casing surprises.
- **CORS** is open (`AllowAnyOrigin`) for local development convenience.

## Clarifications and Assumptions

- Computer is always **O**; human is always **X** in Computer mode.
- The scoreboard is **session-level** and resets when the backend process restarts
  (in-memory).
- Only one active game is tracked by the frontend at a time; multiple game ids can
  coexist in the backend dictionary.
- Mode is fixed for a game's lifetime; changing modes starts a new game (frontend
  confirms this with the user).
- A move after game completion is rejected by the backend and does **not** affect the
  scoreboard.

## Known Limitations

- State is in-memory only; restarting the backend clears all games and the scoreboard.
- No authentication or multi-user separation (single local user assumed).
- The computer uses a fixed heuristic (not a full minimax), so it is beatable — this
  matches the "basic computer mode" requirement.
- Frontend tests are not included in this submission (backend unit tests are the
  primary coverage, as preferred by the brief).

## Future Improvements

- Persist games and scoreboard with SQLite/EF Core.
- Add an unbeatable minimax difficulty option.
- Per-session game lists and game-history browsing.
- Frontend component/integration tests (Vitest + React Testing Library).

---

## AI Tools and Prompt Summary

AI-assisted development (Claude Code) was used to scaffold and implement the backend.

**Workflow:**
1. **Requirement → specification.** Parsed the problem statement and extracted the API
   contract directly from the existing frontend (`src/api/restApi.ts`, `src/types.ts`,
   `src/api/mockApi.ts`) so the backend would match the UI's expected shapes exactly.
2. **Prompts used (summary):**
   - "Implement a .NET Web API backend matching the React frontend's REST contract for
     Tic Tac Toe (create/move/undo/reset/scoreboard), with in-memory state."
   - "Port the mock game logic (win/draw/computer priority/undo) to a testable C#
     service; use Option B for undo-after-completion scoreboard adjustment."
   - "Write xUnit tests covering valid/invalid moves, turn switching, row/column/
     diagonal wins, draw, reset, undo in both modes, scoreboard update, computer move
     selection, and move after completion."
3. **What the AI generated:** project structure, models, the pure `GameEngine`, the
   stateful `GameService`, minimal-API endpoints with error mapping, and the test suite.
4. **What was reviewed/changed manually:** the JSON contract was verified field-by-field
   against the frontend types; the API was run and every endpoint smoke-tested with
   `curl`; computer-move selection was made deterministic for testability; scoreboard
   "update once" and Option-B undo adjustment were validated with dedicated tests.
5. **Trade-offs:** chose in-memory storage and a heuristic computer over SQLite/minimax
   to keep the solution simple to run and review, as the brief allows.

All 32 backend tests pass (`dotnet test`).
