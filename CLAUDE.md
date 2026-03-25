# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

A WeChat Mini Program implementation of the 2048 puzzle game with a Spring Boot backend. Players authenticate via WeChat OAuth, play locally in the mini program, submit scores to the backend, and view global/friend leaderboards.

## Repository Structure

- `backend/` — Spring Boot 2.7.18 (Java 11) REST API
- `miniprogram/` — WeChat Mini Program (plain JS, no npm build step)

## Backend Commands

```bash
# Initialize database (run once)
mysql -u root -p < backend/src/main/resources/schema.sql

# Run in development
cd backend && mvn spring-boot:run

# Build fat JAR
cd backend && mvn clean package -DskipTests
java -jar target/game2048-backend-1.0.0.jar
```

Server runs at `http://localhost:8080/api`.

**No tests exist** — `src/test/` is empty despite the test dependency in `pom.xml`. No linting tools are configured.

## Backend Configuration

Edit `backend/src/main/resources/application.yml` before running:
- `spring.datasource.password` — MySQL password
- `wx.miniapp.appid` / `wx.miniapp.secret` — WeChat Mini Program credentials
- `jwt.secret` — signing secret (32+ chars)

## Frontend Setup

1. Open `miniprogram/` in WeChat Developer Tools
2. Set `globalData.baseUrl` in `miniprogram/app.js` to your backend URL
3. Add the backend domain to WeChat's request legal domain allowlist

## Backend Architecture

**Package**: `com.game2048.*`

Standard layered architecture: `controller/` → `service/impl/` → `mapper/` (MyBatis) → MySQL/Redis.

All responses use the `Result<T>` envelope: `{code, message, data}`.

**Authentication flow**: `AuthInterceptor` validates `Authorization: Bearer <token>` on all `/game/**` and `/rank/**` routes, placing the parsed `userId` (`Long`) into request attributes. `/auth/**` is excluded.

**Score persistence**: Scores are dual-written — every submission goes to MySQL (`score` table) as an audit record, and the Redis ZSet (`rank:global`) is updated only if the submission exceeds the user's personal best.

**Friend leaderboard**: The mini program sends a list of friend `openId` strings; the backend resolves rankings via MySQL (`ScoreMapper.findBestByOpenIds()`).

**WeChat login**: `AuthServiceImpl` calls WeChat's `jscode2session` via Hutool HTTP, upserts the `user` row, and returns a 7-day JWT.

**REST API**:

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/auth/login` | No | WeChat code → JWT + userInfo |
| POST | `/game/score` | Yes | Upload score + maxTile |
| GET | `/rank/global?page&size` | Yes | Global leaderboard (Redis, paginated) |
| POST | `/rank/friend` | Yes | Friend leaderboard (MySQL, by openIds) |

## Frontend Architecture

**Pages** (`miniprogram/pages/`): `login` → WeChat OAuth; `game` → game board (tabBar tab 1); `rank` → leaderboard (tabBar tab 2).

**Global state** (`app.js`): `globalData` holds `userInfo`, `token`, and `baseUrl`. Token and userInfo are restored from `wx.getStorageSync` on launch.

**Game logic** (`utils/game.js`): Pure functions with no side effects. `move(board, direction)` normalizes all directions to a "merge-left" operation via rotation, delegates to `mergeLeft(row)`, then adds a random tile if movement occurred.

**API layer** (`services/api.js`): Wraps `wx.request` in Promises; reads the token from `wx.getStorageSync` on each call.

**tabBar icons** (`images/game.png`, `images/game_active.png`, `images/rank.png`, `images/rank_active.png`) must be provided manually — they are referenced in `app.json` but not included in the repo.
