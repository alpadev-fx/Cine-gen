#!/bin/sh
set -e

echo ""
echo "  CineGen Studio — Setup"
echo "  ======================"
echo ""

# 1. Check Node.js
if ! command -v node >/dev/null 2>&1; then
  echo "  [x] Node.js not found. Install Node.js 20+ first."
  exit 1
fi
echo "  [ok] Node.js $(node -v)"

# 2. Check Docker
if ! command -v docker >/dev/null 2>&1; then
  echo "  [x] Docker not found. Install Docker Desktop first."
  exit 1
fi
echo "  [ok] Docker installed"

# 3. Check ffmpeg
if ! command -v ffmpeg >/dev/null 2>&1; then
  echo "  [!] ffmpeg not found. Install it: brew install ffmpeg"
  echo "      Video merging won't work without it."
else
  echo "  [ok] ffmpeg installed"
fi

# 4. Install dependencies
echo ""
echo "  Installing dependencies..."
npm install --silent

# 5. Create .env.local if missing
if [ ! -f .env.local ]; then
  cp .env.example .env.local
  echo "  [ok] Created .env.local (edit to add API keys)"
else
  echo "  [ok] .env.local exists"
fi

# 6. Start Docker (Postgres)
echo ""
echo "  Starting PostgreSQL via Docker..."
docker compose up -d --wait 2>/dev/null || docker-compose up -d 2>/dev/null

# Wait for Postgres to accept connections
echo "  Waiting for database..."
RETRIES=15
until docker compose exec -T postgres pg_isready -U cinegen >/dev/null 2>&1 || [ "$RETRIES" -eq 0 ]; do
  RETRIES=$((RETRIES - 1))
  sleep 1
done

if [ "$RETRIES" -eq 0 ]; then
  echo "  [x] Database not ready after 15s. Check: docker compose logs postgres"
  exit 1
fi
echo "  [ok] PostgreSQL ready on port 5450"

# 7. Generate Prisma client + run migrations
echo ""
echo "  Running database migrations..."
npx prisma generate
npx prisma migrate dev --skip-generate --name init 2>/dev/null || npx prisma migrate deploy

# 8. Seed database
echo "  Seeding providers, models, and default project..."
npm run db:seed

echo ""
echo "  Setup complete!"
echo ""
echo "  Start the app:"
echo "    npm run dev"
echo ""
echo "  Frontend:  http://localhost:3100"
echo "  API:       http://localhost:3200"
echo "  Database:  localhost:5450"
echo ""
