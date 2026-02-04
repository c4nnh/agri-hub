#!/bin/bash

echo "🧹 Teardown e2e"

# Stop test database if using Docker
if [ -f "./test/e2e-configs/docker-compose.e2e.yml" ]; then
  echo "📦 Stopping test database..."
  docker-compose -f ./test/e2e-configs/docker-compose.e2e.yml down
fi

echo "✅ E2E teardown complete"
