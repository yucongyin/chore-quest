# 🏰 ChoreQuest

> *Turn your household chores into epic quests!*

A real-time, gamified household chore management system. Complete quests, earn XP, level up, and climb the household leaderboard.

## ✨ Features

| Feature | Details |
|---|---|
| **Real-time sync** | All devices update instantly via WebSockets |
| **Kanban board** | Drag-and-drop between To Do → In Progress → Done |
| **Gamification** | XP, levels (1–10), streaks, leaderboard, confetti 🎉 |
| **Story points** | Fibonacci scale (1, 2, 3, 5, 8, 13) |
| **Reports** | Weekly / Monthly / Annual charts by user, category & priority |
| **PWA** | Installable on phones, tablets, computers |
| **Categories** | Kitchen, Bathroom, Garden, Laundry, and more |
| **Assignees** | Assign quests to household heroes |
| **Recurring quests** | Daily / weekly / monthly repeats |
| **Comments** | Leave notes on any quest |
| **Portable DB** | SQLite — single file, zero ops |

## 🚀 Quick Start

### Option 1: Docker (Recommended — runs 24/7)

```bash
# Clone & start
git clone <repo> chore-quest && cd chore-quest
docker compose up -d --build

# Open
open http://localhost:3001
```

### Option 2: Manual Dev Setup

```bash
# Install dependencies
make install

# Start both backend + frontend
make dev

# Backend → http://localhost:3001
# Frontend → http://localhost:5173
```

---

## 🥧 Raspberry Pi Deployment (always on, free)

```bash
# 1. Install Docker on Pi
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER

# 2. Clone and start
git clone <repo> ~/chore-quest && cd ~/chore-quest
docker compose up -d --build

# 3. (Optional) Expose publicly via Cloudflare Tunnel — FREE
# Install cloudflared: https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/
cloudflared tunnel --url http://localhost:3001
```

The Cloudflare tunnel gives you a public HTTPS URL with zero port forwarding needed.

---

## ☁️ Cloud Deployment (cheap / free tiers)

### Railway (Recommended — ~$5/mo)
```bash
npm install -g @railway/cli
railway login
railway init
railway up
```

### Fly.io (Free tier available)
```bash
fly launch
fly deploy
fly scale memory 256   # minimum needed
```

### Render (Free tier, sleeps after 15min inactive)
- Connect your repo at render.com
- Build command: `cd frontend && npm install && npm run build && cd ../backend && npm install`
- Start command: `node backend/src/index.js`
- Environment: `NODE_ENV=production`

---

## 🏗️ Architecture

```
chore-quest/
├── backend/          # Node.js + Express + Socket.io
│   └── src/
│       ├── index.js          # Server entry point
│       ├── database.js       # SQLite setup + seed data
│       └── routes/
│           ├── tickets.js    # Quest CRUD + XP awards
│           ├── users.js      # Hero management
│           ├── categories.js # Quest categories
│           └── reports.js    # Analytics queries
├── frontend/         # React + Vite + Tailwind (PWA)
│   └── src/
│       ├── pages/    Board, Tickets, Reports, Team, Settings
│       └── components/ Layout, TicketCard, TicketModal, …
├── data/             # SQLite database (auto-created)
├── Dockerfile
└── docker-compose.yml
```

## 🎮 XP & Level System

| Level | Title | XP Required |
|---|---|---|
| 1 | Rookie | 0 |
| 2 | Apprentice | 100 |
| 3 | Helper | 300 |
| 4 | Cleaner | 600 |
| 5 | Expert | 1,000 |
| 6 | Master | 1,500 |
| 7 | Champion | 2,100 |
| 8 | Legend | 2,800 |
| 9 | Hero | 3,600 |
| 10 | Household God | 5,000 |

XP is earned by completing quests: `story_points × 10 XP`

Streaks track consecutive days with completed quests. 🔥

## 📱 Mobile Installation (PWA)

**iOS (Safari):** Share → Add to Home Screen
**Android (Chrome):** Menu → Add to Home Screen
**Desktop:** Click the install icon in the address bar
