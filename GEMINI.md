# Contexto Local — portfolio

Antes de explorar código fuente, consulta [docs/context-map.md](./docs/context-map.md), [docs/architecture.md](./docs/architecture.md) y [docs/api-contract.md](./docs/api-contract.md).

## Stack

- **Backend (`backend/`):** Python 3.12+ (`uv`), FastAPI, SQLAlchemy 2.0, Alembic, Pydantic Settings, `python-jose` (JWT), `bcrypt`, `slowapi` (rate limiting), `boto3` (AWS S3).
- **Frontend (`frontend/`):** React 19, TypeScript, Vite 8, Tailwind CSS 4, React Router 8, TanStack React Query, Framer Motion.
- **Base de datos / Infra:** MySQL 8.4 (Docker), Nginx + Certbot en AWS EC2 (`api.carlosdiaz.pro`), AWS S3 (imágenes de proyectos), Vercel (`carlosdiaz.pro`).

## Comandos Frecuentes

- **Backend (Docker local):** `cd backend && docker compose up --build` (API en `:8000`, MySQL en `:3307`).
- **Backend (local con `uv`):** `cd backend && uv run uvicorn app.main:app --reload`
- **Migraciones Alembic:** `cd backend && uv run alembic upgrade head`
- **Frontend (desarrollo):** `cd frontend && npm run dev`
- **Frontend (build / lint):** `cd frontend && npm run build` / `cd frontend && npm run lint`

## Notas Operativas

- Las variables sensibles viven en `backend/.env` y `frontend/.env` (ver `.env.example` en cada carpeta). Nunca subir secretos al repositorio.
- Cualquier cambio en endpoints, schemas o flujo entre `backend/` y `frontend/` debe reflejarse en `docs/api-contract.md` y `docs/architecture.md`.
