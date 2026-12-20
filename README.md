# ♞ Chess Game Review

Paste a **Chess.com** or **Lichess** game link (or a raw PGN) and get a move-by-move review powered by **Stockfish 18**, running entirely in your browser:

- Classification of every move: brilliant, great, best, excellent, good, inaccuracy, mistake, miss and blunder
- Coach panel with explanations (missed mates, hanging pieces, missed captures, best move…)
- Top 3 engine lines for every position, with their evaluation
- Evaluation bar, clickable evaluation graph, and the best move drawn as an arrow
- Accuracy per player and an **estimated Elo** for the game, calibrated against Chess.com
- Results appear move by move while the engine is still running
- Navigate with the buttons, the keyboard (← → Home End), autoplay, or by swiping the board on mobile
- Responsive (mobile first), English and Spanish 🇪🇸 (easy to add more languages)

> **Español:** App para revisar tus partidas de Chess.com/Lichess con Stockfish. El código está en inglés y la interfaz se puede usar en español (selector de idioma arriba a la derecha).

## Quick start

Requirements: Node.js 20+

```bash
npm install      # also copies the Stockfish WASM build into apps/web/public/engine
npm run dev      # API on :3001 + web on :5173
```

Open http://localhost:5173 and press **Try an example** to analyze Morphy's Opera Game.

| Script          | What it does                                                  |
| --------------- | ------------------------------------------------------------- |
| `npm run dev`   | Runs the API and the Vite dev server together                 |
| `npm test`      | Unit, API and Stockfish integration tests (Vitest)            |
| `npm run lint`  | ESLint                                                        |
| `npm run build` | Builds the frontend into `apps/web/dist`                      |
| `npm start`     | Production: the API also serves the built frontend on `:3001` |

Configuration lives in `apps/server/.env.example` (port, CORS, User-Agent, rate limits…).

## Architecture

```
apps/
├── server/                     Express API (only job: fetch the game safely)
│   └── src/
│       ├── config/             Environment-based configuration
│       ├── shared/             Errors, TTL cache, allowlisted HTTP client, middlewares
│       └── features/
│           └── game-import/
│               ├── domain/     normalizeGame → one DTO for every source
│               └── providers/  chesscom · lichess · pgn  (registry pattern)
└── web/                        React + Vite
    └── src/
        ├── app/                App shell and global styles
        ├── i18n/               i18next setup + locales/en.json, es.json
        ├── shared/             HTTP client, UI primitives, utils
        └── features/
            ├── game-import/    Import form, API call, example game
            ├── engine/         UCI parser + Stockfish client (Web Worker transport)
            ├── analysis/       Pure domain: scores, classification, accuracy, Elo, explanations
            └── game-review/    Store (Zustand), board, coach, move list, graph, summary
```

**Design decisions**

- **Feature-based folders**: each feature owns its components, hooks, API and domain logic.
- **Pure domain layer** (`features/analysis/domain`): no React, no DOM. It is unit-tested with a fake engine and integration-tested with the real Stockfish in Node.
- **The engine is injected** (`UciEngine` works over any transport): Web Worker in the browser, Node in tests. Swapping in a server-side or cloud engine only needs a new transport.
- **Providers registry** on the server: supporting a new site means adding one `{ id, canHandle, fetchGame }` object.
- **Strategies and thresholds in one place**: classification thresholds (`THRESHOLDS`) and the Elo model (`acplEloModel`) can be tuned or replaced without touching the rest.
- **i18n by keys**: the domain returns `{ key, params }` explanations; the UI translates them.

## How the analysis works

1. The PGN is replayed with chess.js to get every position.
2. Stockfish (WASM, single-threaded lite build, MultiPV 3) evaluates each position at the chosen depth.
3. Each score is converted to **win probability** (logistic curve used by Lichess). The win% the mover loses with their move decides the classification:

| Win % lost                 | Classification                                                                  |
| -------------------------- | ------------------------------------------------------------------------------- |
| ≤ 1 (or engine's top move) | Best (Great if it was the only good move, Brilliant if it is a sound sacrifice) |
| ≤ 2                        | Excellent                                                                       |
| ≤ 5                        | Good                                                                            |
| ≤ 10                       | Inaccuracy                                                                      |
| ≤ 20                       | Mistake                                                                         |
| > 20                       | Blunder                                                                         |

A **miss** is a non-losing move that fails to punish the opponent's previous mistake.

4. **Accuracy per move**: Lichess' published curve `103.1668 · e^(−0.04354 · winLoss) − 3.1669`.
5. **Game accuracy** (summary): `100 / (1 + (avgWinLoss / 5.9)^1.5)`, where `avgWinLoss` is the average win % the player lost per move. Chess.com's formula (CAPS2) is private, so this curve was fitted to real Chess.com Game Review results (`apps/web/test/fixtures/chesscomCalibration.js`).
6. **Estimated Elo**: logistic curve on the game accuracy, fitted to Chess.com's estimated ratings. Chess.com also weighs position complexity, so a single game can differ by a few hundred points: use it as a trend, not a rating.

To improve the calibration, add games (Chess.com accuracy, estimated rating and our per-move win% losses) to the fixture and refit the parameters in `accuracy.js` and `eloEstimate.js`. `npm test` checks the models stay within tolerance.

## Importing games

| Source    | How                                                                                                                                                                                                                                                                                                                       |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Lichess   | Official export endpoint: `GET https://lichess.org/game/export/{id}`                                                                                                                                                                                                                                                      |
| Chess.com | The public API has no "game by ID" endpoint, so the server reads the players and date from the game page data, then finds the PGN in the player's monthly archive (`/pub/player/{user}/games/{yyyy}/{mm}`). If the archive is not updated yet (it is cached up to ~24 h), it decodes Chess.com's compact move list (TCN). |
| PGN       | Pasted directly, validated on the server                                                                                                                                                                                                                                                                                  |

## Security notes

- **SSRF protection**: the server only calls `lichess.org`, `www.chess.com` and `api.chess.com` over HTTPS, builds URLs from IDs it parsed itself, and refuses redirects.
- **Rate limiting** on our own API (`express-rate-limit`) and graceful handling of upstream `429 Too Many Requests`.
- **Identifiable User-Agent** for third-party APIs (configure `USER_AGENT` with your contact).
- **Helmet** security headers with a Content-Security-Policy that only allows what WebAssembly + Web Workers need.
- Input size limits, no stack traces leaked to clients, stable error codes translated in the UI.

## Adding features

- **New language**: copy `apps/web/src/i18n/locales/en.json`, translate it and register it in `i18n/index.js`.
- **New game source**: add a provider in `apps/server/src/features/game-import/providers/` and register it in `providers/index.js`.
- **New explanation rule**: add a function to `RULES` in `features/analysis/domain/explanations.js` and its key in the locales.
- **Better Elo model**: implement `{ id, estimate({ acpl }) }` and pass it to `estimateElo`.

## Third-party

Stockfish.js is GPLv3. It is installed from npm and copied at install time; it is not committed to this repository.
