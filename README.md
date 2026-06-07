# CampusArena

Nigerian university multi-campus gaming platform.

## Prerequisites

- Node 18+
- Bun
- Docker Desktop

## Quick Start

```bash
# 1. Install dependencies
bun install

# 2. Start Postgres + Redis
docker compose up -d

# 3. Copy env files
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
cp apps/mobile/.env.example apps/mobile/.env

# 4. Run database migrations
cd apps/api && bun run migration:run && cd ../..

# 5. Start all services
bun run dev
```

API: http://localhost:4000 · Web: http://localhost:3000

## Environment Variables

### API (apps/api/.env)
| Variable | Description | Default |
|----------|-------------|---------|
| NODE_ENV | Environment | production |
| PORT | Server port | 4000 |
| DATABASE_URL | PostgreSQL connection string | postgres://campusarena:campusarena@localhost:5432/campusarena |
| REDIS_URL | Redis connection string | redis://localhost:6379 |
| JWT_SECRET | JWT signing secret | change-me-in-production |
| JWT_REFRESH_SECRET | JWT refresh token secret | change-me-in-production |
| JWT_EXPIRES_IN | Access token expiry | 15m |
| JWT_REFRESH_EXPIRES_IN | Refresh token expiry | 30d |
| GOOGLE_CLIENT_ID | Google OAuth client ID | |
| GOOGLE_CLIENT_SECRET | Google OAuth client secret | |

### Web (apps/web/.env.local)
| Variable | Description | Default |
|----------|-------------|---------|
| NEXT_PUBLIC_API_URL | API base URL | http://localhost:4000/api/v1 |
| NEXT_PUBLIC_WS_URL | WebSocket URL | ws://localhost:4000 |

### Mobile (apps/mobile/.env)
| Variable | Description | Default |
|----------|-------------|---------|
| EXPO_PUBLIC_API_URL | API base URL | http://localhost:4000/api/v1 |
| EXPO_PUBLIC_WS_URL | WebSocket URL | ws://localhost:4000 |

## API Endpoints

### Health
- `GET /api/v1/health` - Health check

### Auth
- `POST /api/v1/auth/register` - Register new user
- `POST /api/v1/auth/login` - Login user
- `POST /api/v1/auth/refresh` - Refresh access token
- `GET /api/v1/auth/me` - Get current user profile

### Users
- `GET /api/v1/users/:id` - Get user by ID
- `PUT /api/v1/users/:id` - Update user profile

### Universities
- `GET /api/v1/universities` - List all universities
- `GET /api/v1/universities/:id` - Get university by ID

### Leaderboard
- `GET /api/v1/leaderboard/global` - Global leaderboard
- `GET /api/v1/leaderboard/university/:id` - University leaderboard
- `GET /api/v1/leaderboard/nearby` - Nearby players

### Matches
- `GET /api/v1/matches` - List matches
- `GET /api/v1/matches/:id` - Get match by ID
- `POST /api/v1/matches` - Create match
- `PUT /api/v1/matches/:id` - Update match

### Tournaments
- `GET /api/v1/tournaments` - List tournaments
- `GET /api/v1/tournaments/:id` - Get tournament by ID
- `POST /api/v1/tournaments` - Create tournament
- `POST /api/v1/tournaments/:id/register` - Register for tournament

## Architecture

```
┌─────────────┐
│   Web App   │ (Next.js 14)
│  (Port 3000)│
└──────┬──────┘
       │ HTTP/WS
       ↓
┌─────────────┐
│   API Server│ (NestJS 10)
│  (Port 4000)│
└──────┬──────┘
       │
   ┌───┴───┐
   ↓       ↓
┌─────┐ ┌─────┐
│PostgreSQL│ │Redis│
│ :5432│ │ :6379│
└─────┘ └─────┘
```

## Game Catalog

- **Chess** - Classic chess with real-time gameplay
- **Whot!** - Nigerian card game
- **Ludo** - Classic board game
- **CoD Hub** - Call of Duty coordination hub
- **Free Fire Hub** - Free Fire coordination hub
- **FIFA Hub** - FIFA coordination hub
- **Scrabble** - Word game
- **Draughts** - Checkers
- **Campus Wordle** - Campus-themed word puzzle
