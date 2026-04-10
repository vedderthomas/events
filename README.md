# UWV Events & Inspiration Hub

Intern platform voor het UWV-team om inspirerende events en cursussen te ontdekken (via een agent die het web scant), in een agenda te plannen, en learnings te delen die gekoppeld zijn aan UWV-problemen.

## Structuur

```
.
├── backend/      # FastAPI JSON API + agent + SQLAlchemy models
└── frontend/     # React + Vite + Tailwind SPA
```

## Lokaal draaien

**Backend** (terminal 1):
```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -e ".[dev]"
export DATABASE_URL=sqlite:///./dev.db
python -m app.seed
uvicorn app.main:app --reload --port 8000
```

**Frontend** (terminal 2):
```bash
cd frontend
npm install
npm run dev   # Vite op :5173
```

Open http://localhost:5173.

## Tests

```bash
cd backend && pytest -q
```

## Deploy

Multi-stage Dockerfile (Node bouwt React, Python runtime serveert via FastAPI):
```bash
docker build -t uwv-events:latest .
docker run -p 8000:8000 -e DATABASE_URL=sqlite:///./prod.db uwv-events:latest
```

In Azure Container Apps achter een VNet, geen externe ingress, geen auth.
