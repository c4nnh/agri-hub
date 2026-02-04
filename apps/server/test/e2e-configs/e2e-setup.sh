#!/bin/bash

echo "🚀 Setting up E2E test environment..."

# Start test database if using Docker
if [ -f "./test/e2e-configs/docker-compose.e2e.yml" ]; then
  echo "📦 Starting test database..."
  docker-compose -f ./test/e2e-configs/docker-compose.e2e.yml up -d
  sleep 5
fi

# Run migrations
echo "🔄 Running migrations..."
npx prisma migrate deploy --schema=./prisma/schema.prisma

echo "✅ E2E setup complete"
