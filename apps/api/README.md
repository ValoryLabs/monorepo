<div align="center">

# Backend

</div>

---

## 📦 Requirements

To run the backend, you need to have these installed:

- **Go 1.25+**: Core programming language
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
   APP_FRONTEND=http://localhost:3000
   APP_BACKEND=http://localhost:8000
   ```

3. Initialize the database schema:

```bash
go run . migrate
```

4. Launch the application:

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

Database migrations

```bash
# Apply the schema (idempotent, runs before the first backend start)
docker compose run --rm backend migrate
```

---

## 🛡 API Documentation

Access the auto-generated API documentation at:

- OpenAPI: [http://localhost:8000/openapi.json](http://localhost:8000/openapi.json)
- Scalar: [http://localhost:8000/sdocs](http://localhost:8000/sdocs)
- Swagger UI (DEBUG only): [http://localhost:8000/docs](http://localhost:8000/docs)
- ReDoc (DEBUG only): [http://localhost:8000/redoc](http://localhost:8000/redoc)

Use these interfaces to explore and test the API endpoints.
