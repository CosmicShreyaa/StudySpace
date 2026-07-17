# StudySpace

StudySpace is a full-stack flashcard and spaced-repetition study app. It lets learners create categorized decks, review cards in an interactive session, track study progress, and seed a MongoDB database with sample learning content.

The project uses a TanStack Start + React frontend, an Express API backend, and MongoDB for persistence.

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Available Scripts](#available-scripts)
- [API Reference](#api-reference)
- [Data Models](#data-models)
- [Deployment](#deployment)
- [Development Notes](#development-notes)
- [Known Limitations](#known-limitations)
- [License](#license)

## Features

- Create study decks with categories such as Languages, Science, Geography, Programming, Test Prep, and Arts.
- Browse decks in a responsive deck library with category filters and search.
- Review flashcards with a flip-card study interface.
- Filter review sessions by deck through `/review?deckId=<deck-id>`.
- Track dashboard metrics such as total decks, total cards, due cards, mastery, streak, retention, and recent activity.
- Store decks and cards in MongoDB through a REST API.
- Seed the database with sample decks and cards for quick testing.
- Light and dark theme toggle persisted in local storage.
- Production server serves both the API and built frontend from one Express app.
- Render deployment blueprint included.

## Tech Stack

### Frontend

- React 19
- TypeScript
- TanStack Start
- TanStack Router
- TanStack React Query
- Vite
- Tailwind CSS 4
- Radix UI primitives
- Lucide React icons
- Framer Motion

### Backend

- Node.js
- Express
- MongoDB
- Mongoose
- CORS
- dotenv

## Project Structure

```text
StudySpace-main/
├── backend/
│   ├── config/
│   │   └── db.js              # MongoDB connection helper
│   ├── models/
│   │   ├── Card.js            # Flashcard schema
│   │   └── Deck.js            # Deck schema
│   ├── routes/
│   │   ├── cards.js           # Card CRUD endpoints
│   │   ├── decks.js           # Deck CRUD endpoints
│   │   └── stats.js           # Dashboard/stat endpoints
│   ├── index.js               # Express server entry
│   ├── package.json           # Backend dependencies/scripts
│   └── seed.js                # Sample database seeder
├── public/
│   └── favicon.ico
├── src/
│   ├── components/
│   │   ├── Header.tsx
│   │   ├── NewDeckDialog.tsx
│   │   └── ui/                # Reusable UI components
│   ├── lib/
│   │   ├── api.ts             # Frontend API client
│   │   └── utils.ts
│   ├── routes/
│   │   ├── __root.tsx         # App shell and root route
│   │   ├── dashboard.tsx
│   │   ├── index.tsx
│   │   ├── library.tsx
│   │   └── review.tsx
│   ├── router.tsx
│   ├── server.ts
│   ├── start.ts
│   └── styles.css
├── package.json               # Frontend/root scripts
├── render.yaml                # Render deployment blueprint
├── vite.config.ts             # Vite and dev proxy config
└── README.md
```

## Prerequisites

Make sure you have the following installed:

- Node.js 22 or newer
- npm
- MongoDB running locally, or a MongoDB Atlas connection string

The default local database URL is:

```text
mongodb://localhost:27017/studyspace
```

## Getting Started

### 1. Clone the repository

```bash
git clone <repository-url>
cd StudySpace-main
```

### 2. Install frontend dependencies

```bash
npm install
```

### 3. Install backend dependencies

```bash
npm run install:backend
```

You can also install them directly:

```bash
cd backend
npm install
cd ..
```

### 4. Configure environment variables

Create a `.env` file inside the `backend/` folder:

```env
MONGO_URI=mongodb://localhost:27017/studyspace
PORT=3001
```

If you use MongoDB Atlas, replace `MONGO_URI` with your Atlas connection string.

### 5. Seed the database

From the project root, run:

```bash
npm run seed
```

This clears existing deck/card data and inserts sample decks and flashcards.

### 6. Start the backend API

In one terminal:

```bash
npm start
```

The API will run at:

```text
http://localhost:3001
```

Health check:

```text
http://localhost:3001/api/health
```

### 7. Start the frontend

In a second terminal:

```bash
npm run dev
```

The frontend runs through Vite. The Vite dev server proxies `/api/*` requests to `http://localhost:3001`, so the frontend can call the backend through same-origin `/api` paths during development.

## Environment Variables

Backend environment variables are read from `backend/.env`.

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `MONGO_URI` | No | `mongodb://localhost:27017/studyspace` | MongoDB connection string. |
| `PORT` | No | `3001` | Port used by the Express server. |

## Available Scripts

Run these from the project root unless noted otherwise.

| Script | Description |
| --- | --- |
| `npm run dev` | Starts the frontend development server. |
| `npm run build` | Builds the TanStack/Vite frontend for production. |
| `npm run build:dev` | Builds the frontend in development mode. |
| `npm run preview` | Previews the production frontend build. |
| `npm run lint` | Runs ESLint across the project. |
| `npm run format` | Formats files with Prettier. |
| `npm run install:backend` | Installs backend dependencies. |
| `npm run build:backend` | Installs backend dependencies, used by deployment scripts. |
| `npm start` | Starts the backend server with `node backend/index.js`. |
| `npm run seed` | Seeds MongoDB with sample decks and cards. |

Backend-only scripts are also available in `backend/package.json`:

| Script | Description |
| --- | --- |
| `npm start` | Starts the Express API. |
| `npm run dev` | Starts the API with Node watch mode. |
| `npm run seed` | Runs the seed script from the backend directory. |

## API Reference

All API responses follow this general shape:

```json
{
  "success": true,
  "data": {}
}
```

Errors use:

```json
{
  "success": false,
  "message": "Error message"
}
```

### Health

#### `GET /api/health`

Returns API status and a timestamp.

### Decks

#### `GET /api/decks`

Returns all decks.

Optional query parameters:

| Parameter | Description |
| --- | --- |
| `tag` | Filters decks by category. |
| `mine` | Filters owned/community decks using `true` or `false`. |
| `search` | Case-insensitive title search. |

#### `GET /api/decks/:id`

Returns a single deck by MongoDB ObjectId.

#### `POST /api/decks`

Creates a new deck.

Request body:

```json
{
  "title": "French Verbs",
  "tag": "Languages",
  "hue": "from-fuchsia-500 to-purple-600"
}
```

Required fields:

- `title`
- `tag`

Allowed `tag` values:

- `Languages`
- `Science`
- `Geography`
- `Programming`
- `Test Prep`
- `Arts`

#### `PUT /api/decks/:id`

Updates a deck.

#### `DELETE /api/decks/:id`

Deletes a deck and all cards that belong to it.

### Cards

#### `GET /api/cards`

Returns cards.

Optional query parameters:

| Parameter | Description |
| --- | --- |
| `deckId` | Returns cards for a specific deck. |
| `due=true` | Returns cards whose `dueDate` is due. |

#### `GET /api/cards/:id`

Returns a single card by MongoDB ObjectId.

#### `POST /api/cards`

Creates a new card and increments the parent deck's card count.

Request body:

```json
{
  "deckId": "64f000000000000000000000",
  "front": "Bonjour",
  "back": "Hello",
  "hint": "French greeting"
}
```

Required fields:

- `deckId`
- `front`
- `back`

#### `PUT /api/cards/:id`

Updates card content or spaced-repetition fields.

Supported fields:

- `front`
- `back`
- `hint`
- `ease`
- `interval`
- `repetitions`
- `dueDate`

#### `DELETE /api/cards/:id`

Deletes a card and decrements the parent deck's card count.

### Stats

#### `GET /api/stats`

Returns dashboard statistics:

- `totalDecks`
- `totalCards`
- `totalDue`
- `avgMastery`
- `streak`
- `retention`
- `longestStreak`
- `todayMinutes`
- `newCards`
- `learningCards`
- `dueReviews`

#### `GET /api/stats/activity`

Returns sample review activity for the last 14 days.

## Data Models

### Deck

| Field | Type | Description |
| --- | --- | --- |
| `title` | String | Deck title. Required, max 120 characters. |
| `tag` | String | Deck category. Required. |
| `cards` | Number | Stored card count. Defaults to `0`. |
| `due` | Number | Number of cards due. Defaults to `0`. |
| `mastery` | Number | Mastery percentage from `0` to `100`. |
| `hue` | String | Tailwind gradient class used by deck cards. |
| `mine` | Boolean | Marks personal decks. Defaults to `true`. |
| `createdAt` | Date | Created automatically by Mongoose. |
| `updatedAt` | Date | Updated automatically by Mongoose. |

### Card

| Field | Type | Description |
| --- | --- | --- |
| `deckId` | ObjectId | Parent deck reference. Required and indexed. |
| `front` | String | Question/front side. Required, max 500 characters. |
| `back` | String | Answer/back side. Required, max 1000 characters. |
| `hint` | String | Optional hint, max 200 characters. |
| `ease` | Number | Spaced-repetition ease factor. Defaults to `2.5`. |
| `interval` | Number | Review interval. Defaults to `0`. |
| `repetitions` | Number | Review repetition count. Defaults to `0`. |
| `dueDate` | Date | Next due date. Defaults to current date. |
| `createdAt` | Date | Created automatically by Mongoose. |
| `updatedAt` | Date | Updated automatically by Mongoose. |

## Deployment

The repository includes `render.yaml` for Render deployment.

Render build command:

```bash
npm install
npm run build
cd backend && npm install
```

Render start command:

```bash
node backend/index.js
```

Required Render environment variables:

| Variable | Value |
| --- | --- |
| `NODE_VERSION` | `22` |
| `MONGO_URI` | Your production MongoDB connection string |
| `PORT` | `10000`, or the port assigned by Render |

In production, the Express server serves the built frontend from:

```text
.output/public
```

API routes remain available under `/api`.

## Development Notes

- The frontend API client uses same-origin API requests such as `/api/decks`.
- During local development, `vite.config.ts` proxies `/api` to `http://localhost:3001`.
- In production, Express serves both the API and the compiled frontend.
- The review UI currently advances through cards locally. Card grading buttons do not yet persist updated scheduling data back to the API.
- The stats endpoint combines database counts with some fixed/sample values for streak, retention, and activity.
- The seed script deletes existing decks and cards before inserting sample data.

## Known Limitations

- Authentication and user accounts are not implemented.
- Community deck add/import behavior is represented in the UI but is not fully wired to backend logic.
- Review history is not stored, so streak and activity charts are currently sample-driven.
- Deck `due` and `mastery` values are stored on the deck document and are not automatically recalculated from card review history.
- There is no automated test suite included yet.

## License

This project is licensed under the terms of the [MIT License](LICENSE).
