# VIGIL: Get Fooled Here, Not Out There

A practice game for spotting scams. The player faces 10 realistic scam (and genuine) messages, makes choices,
sees what they would have cost, then gets a review of mistakes. No login, no database. All names, numbers and links are fictional.

## Run it

You need JDK 21, Maven and Node.js 18+.

```bash
# Terminal 1: backend on http://localhost:8080
cd backend
mvn spring-boot:run

# Terminal 2: frontend on http://localhost:5173
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. Run backend tests with `mvn test`.
The frontend reads the API address from `VITE_API_URL` (default `http://localhost:8080`, see `frontend/.env.example`).
The Vite port is fixed at 5173 because the backend allows only that origin (CORS).

## Folders

- `backend/` Spring Boot 3.3.5, Java 21. Scenarios are in `src/main/resources/scenarios.json`.
- `frontend/` React 18 + Vite + React Router + Recharts, plain CSS.

## API

| Endpoint | Purpose |
|---|---|
| `GET /api/scenarios` | Scenario content: first stage only, no outcomes, no category, no answers |
| `POST /api/answer` `{scenarioId, stage, choiceId, timedOut?}` | Outcome, money lost, and the next stage if the scam continues. Red flags, explanation and correct action come only when the scenario ends |
| `POST /api/results` `{answers:[{scenarioId, steps:[{stage, choiceId}], timedOut?}]}` | Score, category percentages, money saved/lost and the review. The chain of stages is validated |

Errors always look like `{"error": "clear message"}`.

## Scoring rules

- **Safe**: no unsafe choice at any stage. **Recovered**: an unsafe choice, then a safe escape later (shown separately, not safe).
  **Fell for it**: ended on an unsafe choice. **Not handled**: the 20 second timer ran out (no extra money lost).
- Genuine messages: acting sensibly is safe; reporting as a scam, or sharing data, is wrong.
- Wallet starts at ₹50,000, is reduced in play order and never goes below ₹0.
- Money saved = for each scenario, the loss on the worst possible path minus what the player actually lost.
- The red flag hunt never changes the score.

## Notes

- Progress is kept in `sessionStorage`, so a refresh keeps the game. Refreshing mid-decision restarts that decision's 20 second timer.
- Scenarios with a timer: 1, 2, 3, 5, 6 (the "urgent" flag in the JSON). The timer can be switched off in the game.
- The recovery drill order is stored in the frontend (it is not one of the three API endpoints).
- To add a scenario, edit `scenarios.json`. The backend refuses to start if a red flag phrase is not in its message,
  if a stage points to a missing stage, or if a stage does not have 3 or 4 choices.
- Category is hidden in `/api/scenarios` on purpose: the "Genuine" category would give the answer away.
