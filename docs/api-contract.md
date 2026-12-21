# Contratos de API — portfolio

Contratos compartidos entre `backend/` (FastAPI) y `frontend/` (React).

- **Base URL local:** `http://localhost:8000`
- **Base URL producción:** `https://api.carlosdiaz.pro`
- **Autenticación:** Bearer JWT (`Authorization: Bearer <token>`) obtenido en `POST /auth/login`. Expiración por defecto: `60` minutos (`ACCESS_TOKEN_EXPIRE_MINUTES`).
- **CORS:** Controlado por la variable `CORS_ORIGINS` (lista separada por comas).

## Endpoints

| Método | Ruta | Auth | Descripción | Request / Response |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/health` | Pública | Verifica disponibilidad de API y conexión a MySQL (`SELECT 1`) | `200`: `{ "status": "ok" }` |
| `POST` | `/auth/login` | Pública (`5/min`) | Autenticación admin (`OAuth2PasswordRequestForm`: `username`, `password`) | `200`: `{ "access_token": "...", "token_type": "bearer" }` · `401` si credenciales inválidas |
| `GET` | `/projects` | Pública | Lista todos los proyectos ordenados por `display_order` | `200`: `ProjectOut[]` |
| `GET` | `/projects/{project_id}` | Pública | Obtiene un proyecto por ID | `200`: `ProjectOut` · `404` si no existe |
| `POST` | `/projects` | Admin JWT | Crea un nuevo proyecto | Body: `ProjectCreate` → `201`: `ProjectOut` |
| `PUT` | `/projects/{project_id}` | Admin JWT | Actualiza parcialmente un proyecto (`exclude_unset=True`) | Body: `ProjectUpdate` → `200`: `ProjectOut` · `404` |
| `DELETE` | `/projects/{project_id}` | Admin JWT | Elimina un proyecto | `204 No Content` · `404` |
| `POST` | `/projects/{project_id}/images` | Admin JWT | Sube una imagen (`multipart/form-data`, campo `file`; JPEG/PNG/WebP, máx. 5 MB) a S3 | `201`: `ProjectImageOut` · `400` / `404` |
| `DELETE` | `/projects/{project_id}/images/{image_id}` | Admin JWT | Elimina la imagen en S3 y su registro en MySQL | `204 No Content` · `404` |
| `GET` | `/cv/status` | Pública | Indica si la integración LinkedIn OIDC está activa en el servidor | `200`: `{ "linkedin_enabled": bool }` |
| `GET` | `/cv/linkedin/authorize` | Pública (`10/min`) | Genera URL de autorización LinkedIn OIDC con `state` firmado en JWT (`10 min`, sin cookies) | `200`: `{ "authorization_url": "..." }` · `503` si no está configurado |
| `POST` | `/cv/linkedin/exchange` | Pública (`10/min`) | Valida `state` y canjea `code` OAuth en servidor; devuelve contacto directo y URL PDF opcional sin persistir PII | Body: `{ "code": "...", "state": "..." }` → `200`: `CvUnlockedOut` · `400` / `401` / `502` / `503` |

## Esquemas Principales

### `ProjectOut`

```json
{
  "id": 1,
  "title": "Nombre del proyecto",
  "description": "Descripción",
  "stack": ["FastAPI", "React"],
  "status": "active",
  "display_order": 0,
  "start_date": "2026-01-01",
  "end_date": null,
  "created_at": "2026-01-01T12:00:00Z",
  "updated_at": "2026-01-01T12:00:00Z",
  "images": [
    {
      "id": 10,
      "s3_key": "projects/1/uuid.webp",
      "display_order": 1
    }
  ]
}
```

### `ProjectCreate` / `ProjectUpdate`

- `ProjectCreate`: `title`, `description`, `stack` (`string[]`), `status` (requeridos); `display_order` (default `0`), `start_date`, `end_date` (opcionales).
- `ProjectUpdate`: todos los campos anteriores son opcionales.

### `CvUnlockedOut`

```json
{
  "viewer_name": "Nombre Verificado",
  "direct_email": "correo@dominio.com",
  "direct_phone": "+34 600 000 000",
  "pdf_download_url": null
}
```
