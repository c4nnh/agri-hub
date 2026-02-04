# Testing Guide

This document explains how to run and write tests for the Agri Hub server.

## Test Structure

Tests are organized into two categories:

1. **Unit Tests** (`src/**/test/unit/**/*.spec.ts`): Test individual components in isolation
2. **E2E Tests** (`src/**/test/e2e/**/*.e2e-spec.ts`): Test API endpoints end-to-end

## Test Configuration

### Unit Tests
- Configuration: `package.json` -> `jest`
- Pattern: `src/**/test/unit/**/*.spec.ts`
- Coverage: Excludes test files, mocks, and index files

### E2E Tests
- Configuration: `jest-e2e.json`
- Pattern: `src/**/test/e2e/**/*.e2e-spec.ts`
- Setup: `test/e2e-configs/e2e-setup.ts`
- Teardown: `test/e2e-configs/e2e-teardown.ts`
- Environment: `test/e2e-configs/.test.env`

## Running Tests

### Run Unit Tests
```bash
npm test
# or
npm run test:watch  # Watch mode
npm run test:cov     # With coverage
```

### Run E2E Tests
```bash
npm run test:e2e
```

**Note**: E2E tests require a test database. Make sure:
1. Test database is running (configured in `.test.env`)
2. Migrations are applied (handled automatically by setup script)

## Test Utilities

### Mock Fixtures
Located in `src/__mocks__/fixtures/`:
- `users.fixture.ts`: Mock user data for testing

### Mock Guards
Located in `src/__mocks__/guards/`:
- `auth.guard.ts`: Mock authentication guard for E2E tests

### Helper Functions
Located in `src/__mocks__/helpers/utils.ts`:
- `setupE2E()`: Initialize test application
- `seedAdmin()`: Seed admin user in test database
- `seedUser()`: Seed regular user in test database
- `clearDatabase()`: Clean up test database

## Writing Tests

### Unit Test Example
```typescript
import { Test, TestingModule } from "@nestjs/testing";
import { AuthService } from "../../auth.service";

describe("AuthService", () => {
  let service: AuthService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        // Mock dependencies
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it("should do something", () => {
    // Test implementation
  });
});
```

### E2E Test Example
```typescript
import { INestApplication } from "@nestjs/common";
import * as supertest from "supertest";
import { setupE2E, clearDatabase, seedUser } from "~/__mocks__/helpers/utils";
import { PrismaService } from "~/prisma/prisma.service";

describe("Feature - Endpoint", () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let request: supertest.SuperTest<supertest.Test>;

  beforeAll(async () => {
    const setup = await setupE2E();
    app = setup.app;
    prisma = setup.prisma;
    request = setup.request;
  });

  afterEach(async () => {
    await clearDatabase(prisma);
  });

  afterAll(async () => {
    await prisma.$disconnect();
    await app.close();
  });

  it("should test endpoint", async () => {
    await seedUser(prisma);
    const res = await request.get("/api/endpoint");
    expect(res.status).toBe(200);
  });
});
```

## Test Database Setup

E2E tests use a separate test database configured in `test/e2e-configs/.test.env`:

```env
DATABASE_URL="postgresql://test:test@localhost:5432/agri_hub_test?schema=public"
JWT_SECRET="test-jwt-secret-key-for-e2e-tests"
NODE_ENV="test"
```

The setup script automatically:
1. Starts test database (if using Docker)
2. Runs migrations
3. Prepares the environment

## Best Practices

1. **Isolation**: Each test should be independent and not rely on other tests
2. **Cleanup**: Always clean up test data in `afterEach` hooks
3. **Fixtures**: Use mock fixtures for consistent test data
4. **Coverage**: Aim for high test coverage, especially for business logic
5. **Naming**: Use descriptive test names that explain what is being tested

## Troubleshooting

### E2E tests fail to connect to database
- Check that test database is running
- Verify `DATABASE_URL` in `.test.env` is correct
- Ensure migrations have been run

### Tests are slow
- E2E tests run sequentially (`maxWorkers: 1`) to avoid database conflicts
- Consider optimizing database queries in tests
- Use `test:watch` for faster feedback during development
