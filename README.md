# Agri Hub

A comprehensive farm management application for livestock and poultry.

## Tech Stack

- **Backend**: NestJS (TypeScript)
- **Frontend**: React + Vite (TypeScript)
- **Mobile**: React Native + Expo (TypeScript)
- **Database**: PostgreSQL
- **Cache**: Redis
- **Package Manager**: Bun
- **Monorepo**: Turbo

## Project Structure

```
agri-hub/
├── apps/
│   ├── server/      # NestJS backend API
│   ├── web/         # React web application
│   └── mobile/      # React Native mobile app (Expo)
├── packages/
│   ├── eslint-config/      # Shared ESLint configuration
│   ├── typescript-config/  # Shared TypeScript configuration
│   └── ui/                 # Shared UI components (future)
├── docker-compose.yml       # Docker services (PostgreSQL, Redis, pgAdmin)
└── package.json            # Root package.json for monorepo
```

## Prerequisites

- **Node.js** >= 18
- **Bun** >= 1.1.0
- **Docker** and **Docker Compose** (for database services)
- **PostgreSQL** 17+ (or use Docker)
- **Redis** 7+ (or use Docker)

### Optional (for mobile development)
- **Xcode** (for iOS development on macOS)
- **Android Studio** (for Android development)

## Getting Started

### 1. Clone the Repository

```bash
git clone <repository-url>
cd agri-hub
```

### 2. Install Dependencies

```bash
# Install all dependencies for all apps
bun install
```

### 3. Start Infrastructure Services

Start PostgreSQL, Redis, and pgAdmin using Docker Compose:

```bash
docker-compose up -d
```

This will start:
- **PostgreSQL** on port `5432`
- **Redis** on port `6379`
- **pgAdmin** on port `5050` (http://localhost:5050)

### 4. Configure Environment Variables

#### Server (`apps/server/.env`)

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/agri_hub?schema=public"
JWT_SECRET="your-secret-key-here"
NODE_ENV="development"
```

#### Web (`apps/web/.env`)

```env
VITE_API_BASE_URL="http://localhost:3000"
```

#### Mobile (`apps/mobile/.env`)

```env
EXPO_PUBLIC_API_BASE_URL="http://localhost:3000"
```

### 5. Setup Database

```bash
# Navigate to server directory
cd apps/server

# Generate Prisma client
npx prisma generate

# Run database migrations
npx prisma migrate dev

# Seed admin account
npm run seed
```

## Running Applications

### Run All Apps (Monorepo)

```bash
# From root directory
bun run dev
```

This will start all apps in parallel using Turbo.

### Run Individual Apps

#### Server (Backend API)

```bash
cd apps/server

# Development mode (with hot reload)
npm run start:dev

# Production mode
npm run start:prod

# Debug mode
npm run start:debug
```

**Server runs on:** http://localhost:3000

**API Documentation:** http://localhost:3000/api (Swagger)

#### Web (Frontend)

```bash
cd apps/web

# Development mode
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

**Web app runs on:** http://localhost:5173

#### Mobile (React Native)

```bash
cd apps/mobile

# Start Expo development server
npm start

# Run on iOS simulator
npm run ios

# Run on Android emulator
npm run android

# Run on web browser
npm run web
```

**Mobile app:**
- Opens Expo DevTools in browser
- Scan QR code with Expo Go app (iOS/Android)
- Or press `i` for iOS simulator, `a` for Android emulator

## Development Workflow

### Code Quality

```bash
# Lint all apps
bun run lint

# Format code
bun run format

# Type check (server)
cd apps/server && npm run tsc

# Type check (web)
cd apps/web && npm run tsc
```

### Database Management

```bash
cd apps/server

# View database in Prisma Studio
npx prisma studio

# Create a new migration
npx prisma migrate dev --name migration_name

# Reset database (WARNING: deletes all data)
npx prisma migrate reset
```

### Testing

See detailed testing documentation:
- [UNIT_TEST.md](./UNIT_TEST.md) - Unit testing guide
- [E2E_TEST.md](./E2E_TEST.md) - E2E testing guide

## Project Scripts

### Root Level

```bash
bun run dev      # Start all apps in development mode
bun run build    # Build all apps
bun run lint     # Lint all apps
bun run format   # Format all code
```

### Server Scripts

```bash
cd apps/server

npm run start:dev      # Development mode
npm run start:prod    # Production mode
npm run build         # Build for production
npm run test          # Run unit tests
npm run test:e2e      # Run E2E tests
npm run seed          # Seed admin account
```

### Web Scripts

```bash
cd apps/web

npm run dev              # Development server
npm run build            # Build for production
npm run preview          # Preview production build
npm run test             # Run unit tests
npm run test:integration # Run integration tests
```

### Mobile Scripts

```bash
cd apps/mobile

npm start                # Start Expo dev server
npm run ios              # Run on iOS simulator
npm run android          # Run on Android emulator
npm run test             # Run unit tests
npm run test:e2e:ios     # Run E2E tests on iOS
npm run test:e2e:android # Run E2E tests on Android
```

## Features

- 🔐 **Authentication & Authorization** - JWT-based auth with role-based access control
- 🐷 **Livestock Management** - Track pigs, cattle, and other livestock
- 🐔 **Poultry Management** - Manage poultry operations
- 🔄 **Breeding Cycle Tracking** - Monitor breeding cycles and schedules
- 🍽️ **Feeding History** - Record and track feeding schedules
- 💉 **Vaccination Records** - Maintain vaccination history
- 💰 **Cost Management** - Track expenses and costs
- 👥 **Employee Management** - Manage farm employees
- 🏢 **Multi-Farm Support** - Support multiple farms
- 🏭 **Multi-Company Support** - Support multiple companies

## Architecture

### Backend (Server)
- **Framework**: NestJS
- **ORM**: Prisma
- **Database**: PostgreSQL
- **Authentication**: JWT
- **API**: RESTful API with Swagger documentation

### Frontend (Web)
- **Framework**: React 18
- **Build Tool**: Vite
- **State Management**: Zustand
- **Data Fetching**: React Query (TanStack Query)
- **Routing**: React Router
- **Styling**: Tailwind CSS

### Mobile
- **Framework**: React Native
- **Runtime**: Expo
- **State Management**: Zustand
- **Data Fetching**: React Query (TanStack Query)
- **Routing**: Expo Router
- **Styling**: NativeWind (Tailwind CSS for React Native)

## Environment Variables

### Server

| Variable | Description | Default |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | Required |
| `JWT_SECRET` | Secret key for JWT tokens | Required |
| `NODE_ENV` | Environment (development/production/test) | `development` |
| `PORT` | Server port | `3000` |

### Web

| Variable | Description | Default |
|----------|-------------|---------|
| `VITE_API_BASE_URL` | Backend API URL | `http://localhost:3000` |

### Mobile

| Variable | Description | Default |
|----------|-------------|---------|
| `EXPO_PUBLIC_API_BASE_URL` | Backend API URL | `http://localhost:3000` |

## Troubleshooting

### Database Connection Issues

```bash
# Check if PostgreSQL is running
docker-compose ps

# Check database logs
docker-compose logs postgres

# Restart database
docker-compose restart postgres
```

### Port Already in Use

If port 3000, 5173, or other ports are already in use:

```bash
# Find process using port
lsof -i :3000

# Kill process
kill -9 <PID>
```

### Mobile App Not Connecting

- Ensure backend server is running
- Check `EXPO_PUBLIC_API_BASE_URL` in mobile `.env`
- For physical device: Use your computer's IP address instead of `localhost`
- For iOS Simulator: `localhost` works
- For Android Emulator: Use `10.0.2.2` instead of `localhost`

### Prisma Issues

```bash
cd apps/server

# Regenerate Prisma client
npx prisma generate

# Reset database and migrations
npx prisma migrate reset
```

## Contributing

1. Create a feature branch: `git checkout -b feat/feature-name`
2. Make your changes
3. Run tests: See [UNIT_TEST.md](./UNIT_TEST.md) and [E2E_TEST.md](./E2E_TEST.md)
4. Commit changes: `git commit -m "feat: add feature"`
5. Push to branch: `git push origin feat/feature-name`
6. Create Pull Request

## License

UNLICENSED
