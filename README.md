# Atelier_Comm

NETOPTIM — Smart 4G/5G Network Resource Optimization.

The repository now links the React frontend to the Python MOMOA optimizer that
lives in `backend/`. The live integration is exposed through a small Flask API
in `backend/server.py`.

## Stack

- **Frontend**: React 18, Vite 5, Tailwind CSS, lucide-react, recharts (`src/`)
- **Optimizer**: Multi-Objective Mother Optimization Algorithm, numpy/scipy (`backend/`)
- **HTTP link**: Flask JSON API (`backend/server.py`)

## Run locally

### 1. Backend API (port 8000)

```bash
py -m backend          # Windows
python -m backend      # macOS / Linux
```

or:

```bash
npm run backend        # uses `py -m backend` (Windows)
```

Health check: <http://localhost:8000/api/health>

### 2. Frontend (port 5173)

```bash
npm install
npm run dev
```

Open <http://127.0.0.1:5173/command> for the live Command Center.

- `Run MOA` sends the selected dataset + parameters to the Python optimizer.
- The dataset selector is populated from `backend/datasets.py` presets.
- KPIs, technology allocation, objective score, environmental impact, Pareto
  front size and runtime all come from the real backend response.
- If the API is down, the page clearly switches to `Demo` mode instead of
  breaking.

The API base URL is read from `VITE_API_BASE_URL` (default
`http://localhost:8000`). The Command Center always tries the live backend first.

## API endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Service status + available datasets |
| GET | `/api/datasets` | Preset benchmark instances |
| POST | `/api/optimization/run` | Run MOMOA and return a frontend-ready payload |
| GET | `/api/optimization/results?runId=latest` | Last serialized run |
| GET | `/api/optimization/history` | Recent run summaries |
| POST | `/api/optimization/compare` | MOMOA vs exact Simplex comparison |

Example run body:

```json
{
  "dataset": "urban-8",
  "population": 50,
  "iterations": 100,
  "archiveSize": 100,
  "seed": 42
}
```

## Tests and build

```bash
py -m pytest -q        # optimizer + API tests
npm run build          # production frontend build
```
