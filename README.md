# Peblo Notes — Full Stack AI-Powered Notes Workspace

A collaborative, AI-powered notes application built for the Peblo Full Stack Developer Challenge.

## Tech Stack

| Layer | Choice | Reason |
|-------|--------|--------|
| Frontend | React 18 + React Router v6 | Modern, component-based UI |
| State | Zustand | Lightweight, intuitive global state |
| Backend | Node.js + Express | Fast, flexible REST API |
| Database | SQLite (better-sqlite3) | Zero-config, file-based, perfect for this scope |
| AI | Anthropic Claude (claude-sonnet-4-20250514) | Best-in-class reasoning for summarization |
| Charts | Recharts | Responsive, declarative charting |

## Architecture

```
peblo-notes/
├── backend/
│   ├── src/
│   │   ├── index.js           # Express server entry
│   │   ├── models/db.js       # SQLite schema + connection
│   │   ├── middleware/auth.js  # JWT verification
│   │   ├── routes/
│   │   │   ├── auth.js        # POST /auth/signup, /auth/login, GET /auth/me
│   │   │   ├── notes.js       # Full CRUD + AI + sharing endpoints
│   │   │   ├── shared.js      # GET /shared/:shareId (public, no auth)
│   │   │   └── insights.js    # GET /insights (dashboard data)
│   │   └── services/ai.js     # Anthropic SDK integration
│   ├── .env.example
│   └── package.json
│
└── frontend/
    ├── public/index.html
    ├── src/
    │   ├── App.jsx             # Router + protected routes
    │   ├── index.css           # Design system (CSS variables, global styles)
    │   ├── pages/
    │   │   ├── AuthPage.jsx       # Login + Signup
    │   │   ├── WorkspacePage.jsx  # Main notes workspace
    │   │   ├── DashboardPage.jsx  # Productivity insights
    │   │   └── SharedNotePage.jsx # Public shared note view
    │   ├── components/notes/
    │   │   ├── NoteEditor.jsx  # Rich text editor with autosave
    │   │   ├── AIPanel.jsx     # AI insights slide-in panel
    │   │   └── TagInput.jsx    # Tag management component
    │   ├── store/
    │   │   ├── authStore.js    # Zustand auth state
    │   │   └── notesStore.js   # Zustand notes state
    │   └── utils/api.js        # Axios instance with JWT interceptor
    └── package.json
```

## Features

- **Authentication** — Signup/login with bcrypt password hashing + JWT sessions
- **Notes Workspace** — Create, edit, tag, categorize, archive notes with 1.2s autosave
- **AI Integration** — Generate summary, action items, and suggested title via Claude
- **Search & Filter** — Keyword search, tag filtering, category filtering, sort by updated/created
- **Public Sharing** — Generate shareable links for any note; clean public page, no login needed
- **Productivity Dashboard** — Weekly activity chart, category breakdown, top tags, AI usage stats

## Setup Instructions

### Prerequisites
- Node.js 18+
- An [Anthropic API key](https://console.anthropic.com/)

### 1. Clone the repo
```bash
git clone <your-repo-url>
cd peblo-notes
```

### 2. Backend setup
```bash
cd backend
cp .env.example .env
# Edit .env: set JWT_SECRET and LLM_API_KEY
npm install
npm run dev
# API runs at http://localhost:5000
# Requires Node v22+ — uses built-in SQLite, no Python/build tools needed
```

### 3. Frontend setup
```bash
cd frontend
cp .env.example .env
# REACT_APP_API_URL=http://localhost:5000 (already set)
npm install
npm start
# App runs at http://localhost:3000
```

### Environment Variables

**backend/.env**
```
DATABASE_URL=./peblo_notes.db
JWT_SECRET=some_long_random_secret_string
LLM_API_KEY=sk-ant-api03-...
PORT=5000
FRONTEND_URL=http://localhost:3000
```

**frontend/.env**
```
REACT_APP_API_URL=http://localhost:5000
```

## API Endpoints

### Auth
| Method | Path | Description |
|--------|------|-------------|
| POST | /auth/signup | Register new user |
| POST | /auth/login | Login + get JWT |
| GET | /auth/me | Get current user |

### Notes (all require Bearer token)
| Method | Path | Description |
|--------|------|-------------|
| GET | /notes | List notes (search, tag, category, sort, archived) |
| POST | /notes | Create note |
| GET | /notes/:id | Get single note |
| PATCH | /notes/:id | Update note |
| DELETE | /notes/:id | Delete note |
| POST | /notes/:id/generate-summary | Run AI analysis |
| POST | /notes/:id/share | Generate public share link |
| POST | /notes/:id/unshare | Remove public access |

### Public
| Method | Path | Description |
|--------|------|-------------|
| GET | /shared/:shareId | View public note (no auth) |
| GET | /insights | Dashboard data |
| GET | /health | Health check |

## Database Schema

```sql
users (id, name, email, password_hash, created_at, updated_at)
notes (id, user_id, title, content, tags, category, is_archived, is_public,
       share_id, ai_summary, ai_action_items, ai_suggested_title, ai_generated_at,
       created_at, updated_at)
ai_usage (id, user_id, note_id, operation, tokens_used, created_at)
```

## Design Decisions

- **SQLite over PostgreSQL** — Zero setup, single file, perfectly scalable for this challenge scope
- **Zustand over Redux** — 90% less boilerplate, still gives global reactive state
- **1.2s autosave debounce** — Balances real-time feel with API efficiency
- **AI on demand** — AI generation is user-triggered, not automatic, to control costs and latency
- **JWT in localStorage** — Simple, works across tabs; for production would use httpOnly cookies
