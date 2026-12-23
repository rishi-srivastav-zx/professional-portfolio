# Content Queue, Live Management & Media API Reference

Base URL: `http://localhost:5000` (configure via `PORT`).

## Authentication & Security
- **Admin auth:** HttpOnly JWT cookie (`COOKIE_NAME`, default `access_token`) + `UserRole.ADMIN` check (`requireAdmin`).
- **CSRF protection:** All state-changing requests (`POST`, `PATCH`, `DELETE`) require `X-CSRF-Token` matching the `CSRF_COOKIE_NAME` cookie (`csrf_token`).
- **Rate Limiting:** Seven independent policies return HTTP `429` with `Retry-After` headers when exceeded:
  - `auth`: `AUTH_RATE_LIMIT_MAX` / `AUTH_RATE_LIMIT_WINDOW_MS` (default `10 / 15m`)
  - `general-api`: `300 / 15m`
  - `content-write`: `60 / 15m`
  - `bulk-import`: `10 / 15m`
  - `imagekit-upload`: `30 / 15m`
  - `delete`: `30 / 15m`
  - `search`: `60 / 1m`

---

## Content Lifecycle Rules
`DRAFT → QUEUE → LIVE`
- `PATCH /api/content/:id` **ignores** any `status` field so editing a `QUEUE` item keeps it in `QUEUE` (preserving `queueOrder`) and editing a `LIVE` item keeps it `LIVE` (preserving `publishedAt`).
- Only `POST /api/content/:id/publish` (or explicit bulk status update) moves content to `LIVE`.
- Publishing an already-`LIVE` item returns `409 Conflict`.

---

## Endpoints

### Public Endpoints (No Auth)
| Method | Path | Description | Rate Limit |
|---|---|---|---|
| `GET` | `/api/content/public?limit=50` | List `LIVE` articles only | `search` |
| `GET` | `/api/content/public/:slug` | Fetch single `LIVE` article by slug | `general-api` |

### Admin Content & Queue Endpoints (`authenticate` + `requireAdmin`)
| Method | Path | CSRF | Rate Limit | Description |
|---|---|---|---|---|
| `GET` | `/api/content` | No | `search` | Paginated DB query (`page`, `limit`, `search`, `category`, `status`: `ALL\|NON_LIVE\|DRAFT\|QUEUE\|LIVE`, `sort`: `newest\|oldest\|updated\|queueOrder`) |
| `GET` | `/api/content/:id` | No | `general-api` | Fetch single content item |
| `POST` | `/api/content` | Yes | `content-write` | Create `DRAFT` or `QUEUE` item (`409` on duplicate slug) |
| `PATCH` | `/api/content/:id` | Yes | `content-write` | Edit fields while preserving lifecycle status & `publishedAt`; cleans up replaced unshared ImageKit asset |
| `POST` | `/api/content/:id/publish` | Yes | `content-write` | Atomically move `DRAFT`/`QUEUE` → `LIVE` and set `publishedAt` |
| `POST` | `/api/content/:id/queue` | Yes | `content-write` | Move `DRAFT` → `QUEUE` with next `queueOrder` |
| `DELETE` | `/api/content/:id` | Yes | `delete` | Delete item and clean up unshared ImageKit asset |
| `POST` | `/api/content/bulk-delete` | Yes | `delete` | Delete multiple IDs `{ ids: string[] }` |
| `POST` | `/api/content/bulk-status` | Yes | `content-write` | Bulk status transition `{ ids: string[], status }` |

### Bulk Import & Templates (`authenticate` + `requireAdmin`)
| Method | Path | CSRF | Rate Limit | Description |
|---|---|---|---|---|
| `GET` | `/api/content/template?format=xlsx\|csv` | No | `general-api` | Download 3-sheet `.xlsx` (`Sample Data`, `Column Instructions`, `Example Values`) or `.csv` template |
| `POST` | `/api/content/bulk-import/preview` | Yes | `bulk-import` | Multipart `file` (`.csv` or `.xlsx`, max 5 MB). Validates headers, required fields, duplicates, and returns row-level errors **without** inserting |
| `POST` | `/api/content/bulk-import/commit` | Yes | `bulk-import` | Commits `{ rows }` inside a Prisma transaction (rejects `LIVE` status on import) |

### ImageKit Media Endpoints (`authenticate` + `requireAdmin`)
| Method | Path | CSRF | Rate Limit | Description |
|---|---|---|---|---|
| `GET` | `/api/media/auth` | No | `general-api` | Short-lived upload auth signature (never exposes private key) |
| `POST` | `/api/media/upload` | Yes | `imagekit-upload` | Multipart `file` (max 5 MB). Validates magic bytes (JPEG, PNG, GIF, WebP) and uploads to ImageKit |
| `DELETE` | `/api/media/:fileId` | Yes | `delete` | Deletes ImageKit asset only if unreferenced in PostgreSQL (`409` if still in use) |
