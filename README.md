# Portfolio (`carlosdiaz.pro`)

Fullstack web portfolio with an admin panel to manage projects and an S3 image gallery.

- **Frontend:** React 19 + TypeScript + Vite + Tailwind CSS (deployed on Vercel at `carlosdiaz.pro`).
- **Backend:** FastAPI + SQLAlchemy + Alembic + MySQL 8.4 + AWS S3 (deployed with Docker on AWS EC2 behind Nginx at `api.carlosdiaz.pro`).

## Documentation (Docs-First)

- [Context Map](./docs/context-map.md)
- [Architecture](./docs/architecture.md)
- [API Contracts](./docs/api-contract.md)
- [Security and Compliance](./docs/security-and-compliance.md)
- [Communication Flow (DNS, TLS, Nginx, CORS)](./docs/flujo-comunicaciones.md)
- [Decisions (ADRs)](./docs/adr/)

## Local Quick Start

```bash
# 1. Backend + MySQL
cd backend
cp .env.example .env
docker compose up --build

# 2. Frontend
cd ../frontend
cp .env.example .env
npm install
npm run dev
```
