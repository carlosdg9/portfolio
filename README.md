# Portfolio (`carlosdiaz.pro`)

Portfolio web fullstack con panel de administración para gestionar proyectos y galería de imágenes en S3.

- **Frontend:** React 19 + TypeScript + Vite + Tailwind CSS (desplegado en Vercel en `carlosdiaz.pro`).
- **Backend:** FastAPI + SQLAlchemy + Alembic + MySQL 8.4 + AWS S3 (desplegado en Docker sobre AWS EC2 detrás de Nginx en `api.carlosdiaz.pro`).

## Documentación (Docs-First)

- [Mapa de Contexto](./docs/context-map.md)
- [Arquitectura](./docs/architecture.md)
- [Contratos de API](./docs/api-contract.md)
- [Seguridad y Cumplimiento](./docs/security-and-compliance.md)
- [Flujo de Comunicaciones (DNS, TLS, Nginx, CORS)](./docs/flujo-comunicaciones.md)
- [Decisiones (ADRs)](./docs/adr/)

## Arranque Rápido Local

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
