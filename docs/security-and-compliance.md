# Seguridad y Cumplimiento — portfolio

Checklist viva de producción (ver skill global `security-guardian`).

## 1. Zero-Leak de Secretos y Variables de Entorno

- [ ] `.env` y claves en `.gitignore` y `.dockerignore`; solo `.env.example` versionado.
- [ ] Cero secretos en variables públicas de frontend (`VITE_*`, `NEXT_PUBLIC_*`).
- [ ] `DEBUG=false` en producción; logs con redacción de tokens/contraseñas/PII.

## 2. Red, DDoS e Infraestructura

- [ ] Proxy/WAF (ej. Cloudflare) delante del dominio y puertos internos cerrados.
- [ ] Reverse proxy con rate limiting (`limit_req`/`limit_conn`), timeouts y `client_max_body_size`.
- [ ] TLS 1.2/1.3 + cabeceras (`HSTS`, `CSP`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`).
- [ ] Contenedores Docker con imagen mínima fijada, usuario no-root y BD en red privada.

## 3. Web, APIs y Lenguaje (OWASP Top 10 2025 + ASVS 5.0)

- [ ] Control de acceso en servidor (anti-BOLA/IDOR) y schemas estrictos (anti-Mass Assignment).
- [ ] Queries 100% parametrizadas/ORM; sin `eval`/`shell=True`; defensa SSRF si hay llamadas salientes.
- [ ] CORS con lista blanca exacta; rate limiting en auth y rutas críticas.
- [ ] Runtimes LTS/activos, lockfiles versionados y CI de seguridad activo (`gitleaks`, `trivy`, `semgrep`).

## 4. IA, RAG y Agentes (si aplica — OWASP LLM 2025 + ASI01–ASI10)

- [ ] Separación estricta de instrucciones de sistema vs. datos de usuario/externos.
- [ ] *Structured Outputs* y sanitización de salidas; sin ejecución directa de código/SQL generado.
- [ ] Mínimo privilegio en tools + Human-in-the-Loop (HITL) en acciones irreversibles.
- [ ] ACL por `tenant_id`/`user_id` en vector DB + Zero Data Retention en APIs de LLM.
- [ ] Circuit breakers: límite de tokens, `max_steps`, timeouts y cuotas por usuario.

## 5. Cumplimiento Legal y Privacidad (UE / España)

- [ ] **Cookies (LSSI-CE / AEPD):** cero cookies no esenciales antes del consentimiento; banner simétrico (*Aceptar* / *Rechazar* / *Configurar*) + revocación en footer (o analítica sin cookies).
- [ ] **RGPD / LOPDGDD:** minimización de datos, consentimiento granular, exportación/borrado en cascada y TTL de retención.
- [ ] **EU AI Act:** aviso claro al usuario cuando interactúa con IA o consume contenido sintético.
- [ ] Páginas legales publicadas (`/legal/aviso-legal`, `/legal/privacidad`, `/legal/cookies`, `/legal/terminos`).
