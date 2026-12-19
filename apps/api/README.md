<div align="center">

# Backend

</div>

---

## 📦 Requirements

To run the backend, you need to have these installed:

- **Go 1.27.5**: Core programming language
- **PostgreSQL 18** and **Valkey** (provided by `docker-compose.dev.yml`)

---

## 📦 Key Dependencies

| Dependency        | Purpose                                        |
| ----------------- | ---------------------------------------------- |
| [fiber/v2](https://github.com/gofiber/fiber)     | HTTP framework                          |
| [huma](https://github.com/danielgtaylor/huma)    | Typed routes with generated OpenAPI     |
| [gorm](https://gorm.io)                          | ORM over PostgreSQL                     |
| [godotenv](https://github.com/joho/godotenv)     | Environment loading from `.env`         |
| [go-redis](https://github.com/redis/go-redis)    | Valkey/Redis cache client               |

---

## 🛠 Setup Guide

### 1. **Environment Setup**

1. Clone the repository:
   ```bash
   git clone https://github.com/haxgun/Valory.git
   cd apps/api
   ```
2. Create a `.env` file at the repository root:

   ```env
   DEBUG=True

   TWITCH_CLIENT_ID=your_twitch_client_id
   TWITCH_CLIENT_SECRET=your_twitch_client_secret

   DATABASE_LOGIN=valory_user
   DATABASE_PASSWORD=secure_password
   DATABASE_IP=postgres
   DATABASE_PORT=5432
   DATABASE_NAME=valory_db

   REDIS_LOGIN=default
   REDIS_PASSWORD=secure_password
   REDIS_IP=localhost
   REDIS_PORT=6379

   SECRET_KEY=your_secret_key_here
   ALGORITHM="HS256"
   APP_FRONTEND=http://localhost:3005
   APP_BACKEND=http://localhost:8000
   ```

3. Launch the application. Pending migrations run before HTTP starts:

```bash
go run .
```

---

## 🐳 Docker Compose

Run commands

```bash
# Build and start all services
docker compose up --build

# Build with force recreate and start all services
docker compose up --build --force-recreate

# Run in background
docker compose up -d --build

# View logs
docker compose logs -f

# Stop services
docker compose down
```

`APP_FRONTEND` and `APP_BACKEND` accept a host with optional port or an origin (HTTP in debug, HTTPS in production). Set `COOKIE_DOMAIN` to share auth cookies between sibling hosts. By default production cookies use the frontend domain when the API is its subdomain, otherwise they are host-only.

`/api/utils/ping` reports liveness. The container probes `/api/utils/ready` (503 if PostgreSQL is unavailable). Redis is optional. The streamers scheduler is intentionally disabled.

### Database migrations

Goose applies embedded SQL on startup under a PostgreSQL session advisory lock.
The first run on a pre-Goose database replays the idempotent migrations 001 and 002
and records them in `goose_db_version`. Each file runs in its own transaction.
The API starts only after migration and schema verification succeed.

Add a new `migrations/003_description.sql` with `-- +goose Up` and increment the
version for each later change. Never edit applied migrations. Wrap procedural
blocks in `-- +goose StatementBegin` and `-- +goose StatementEnd`. Rebuild the
binary to include new files. No separate CLI is required.

Migration 002 removes `users.is_active` and enforces one overlay per user. If duplicates exist, the transaction rolls back. Review the public IDs before resolving conflicts and retrying:

```sql
SELECT user_id, array_agg(id) FROM overlays GROUP BY user_id HAVING count(*) > 1;
```

```bash
# Optional: apply migrations without starting the server
go run . migrate  # from apps/api
# or from the repository root:
docker compose run --rm --build backend /app/api migrate
```

---

## 🛡 API Documentation

Access the auto-generated API documentation at:

- OpenAPI: [http://localhost:8000/openapi.json](http://localhost:8000/openapi.json)
- Scalar: [http://localhost:8000/sdocs](http://localhost:8000/sdocs)
- Swagger UI (DEBUG only): [http://localhost:8000/docs](http://localhost:8000/docs)
- ReDoc (DEBUG only): [http://localhost:8000/redoc](http://localhost:8000/redoc)

Use these interfaces to explore and test the API endpoints.

### Overlay colors

`POST /api/users/me/overlay` accepts `#RRGGBB` and `#RRGGBBAA` for all seven color fields.
The last byte sets opacity, from `00` (transparent) to `FF` (opaque). For example,
`{"backgroundColor":"#07090E80"}` sets the background to approximately 50% opacity.
Six-digit colors keep the preset's default opacity. `GET /api/overlay/{id}` returns
uppercase hex values and preserves the alpha byte when supplied.
