# 🌟 GlowInsta Bot

A powerful Telegram bot for Instagram — view profiles, download posts/reels/stories, check followers, and get analytics. Built with Node.js, HikerAPI, and MongoDB. Deployable on Render.com in minutes.

---

## ✨ Features

| Command | Description |
|---|---|
| `/start` | Welcome message + menu buttons |
| `/profile <username>` | View profile info + picture |
| `/download <link>` | Download post image or video |
| `/reel <link>` | Download reel video |
| `/story <username>` | Download latest stories |
| `/analytics <username>` | Engagement rate, avg likes, post frequency |
| `/followers <username>` | List followers |
| `/following <username>` | List following |
| `/notfollowingback <username>` | Find who doesn't follow back |
| `/search <query>` | Search Instagram users |
| `/credits` | Check your credit balance |
| `/help` | Show all commands |

---

## 🏗 Architecture

```
Telegram User
      ↓
Telegram Bot (node-telegram-bot-api)
      ↓
Backend Server (Node.js / Express)
      ↓
HikerAPI  ←→  MongoDB (Atlas)
```

**Hosted on:** Render.com  
**Database:** MongoDB Atlas  
**Instagram Data:** HikerAPI

---

## 📁 Project Structure

```
insta-bot/
├── bot/
│   ├── commands/
│   │   ├── start.js          # /start command
│   │   ├── help.js           # /help command
│   │   ├── profile.js        # /profile command
│   │   ├── download.js       # /download command
│   │   ├── reel.js           # /reel command
│   │   ├── story.js          # /story command
│   │   ├── analytics.js      # /analytics command
│   │   ├── followers.js      # /followers, /following, /notfollowingback
│   │   └── search.js         # /search command
│   ├── handlers/
│   │   ├── callbackHandler.js  # Inline button actions
│   │   └── menuHandler.js      # Keyboard menu buttons
│   └── keyboards.js            # Button layouts & formatters
├── api/
│   └── hikerapi.js           # HikerAPI wrapper
├── database/
│   └── mongodb.js            # MongoDB models & helpers
├── routes/
│   └── api.js                # Express REST API routes
├── server.js                 # Entry point
├── .env.example              # Environment variable template
├── package.json
└── README.md
```

---

## 🚀 Deployment Guide

### Step 1 — MongoDB Atlas

1. Go to [mongodb.com/atlas](https://mongodb.com/atlas) and create a free account
2. Create a new **Cluster** (free M0 tier works fine)
3. Create a database user (username + password)
4. Under **Network Access**, add `0.0.0.0/0` (allow all IPs — needed for Render)
5. Click **Connect → Connect your application** and copy the connection string
6. Replace `<password>` with your database user's password in the URI

### Step 2 — Telegram Bot

1. Open Telegram and search for **@BotFather**
2. Send `/newbot` and follow the prompts
3. Choose a name (e.g. `GlowInsta Bot`) and a username (e.g. `glowinstabot`)
4. Copy the **Bot Token** you receive

### Step 3 — HikerAPI Key

1. Sign up at [hikerapi.com](https://hikerapi.com)
2. Get your API key from the dashboard

### Step 4 — Deploy on Render

1. Push your code to a **GitHub repository**
2. Go to [render.com](https://render.com) and create a new account
3. Click **New → Web Service**
4. Connect your GitHub repo
5. Configure the service:

| Setting | Value |
|---|---|
| **Runtime** | Node |
| **Build Command** | `npm install` |
| **Start Command** | `node server.js` |
| **Region** | Singapore (or closest to your users) |
| **Plan** | Free or Starter |

6. Add **Environment Variables** (see below)
7. Click **Deploy**

### Step 5 — Environment Variables on Render

Go to your Render service → **Environment** tab and add:

```
BOT_TOKEN        = your_telegram_bot_token
HIKER_API_KEY    = your_hiker_api_key
MONGO_URI        = mongodb+srv://user:pass@cluster.mongodb.net/instabot
PORT             = 3000
NODE_ENV         = production
API_SECRET_KEY   = any_random_secret_for_admin_routes
```

---

## 🛠 Local Development

```bash
# 1. Clone the repo
git clone https://github.com/yourname/insta-bot.git
cd insta-bot

# 2. Install dependencies
npm install

# 3. Copy and fill in env file
cp .env.example .env
# Edit .env with your keys

# 4. Run in development mode
npm run dev

# 5. Or run normally
npm start
```

---

## 🗄 Database Collections

### `users`
```json
{
  "user_id":     123456789,
  "username":    "john_doe",
  "first_name":  "John",
  "plan":        "free",
  "credits":     10,
  "joined_date": "2024-01-01T00:00:00Z",
  "last_active": "2024-01-15T12:00:00Z"
}
```

### `logs`
```json
{
  "user_id": 123456789,
  "command": "/profile",
  "args":    "cristiano",
  "date":    "2024-01-15T12:00:00Z",
  "success": true
}
```

### `downloads`
```json
{
  "user_id": 123456789,
  "link":    "https://www.instagram.com/p/xxxxx/",
  "type":    "post",
  "date":    "2024-01-15T12:00:00Z"
}
```

### `analyticscaches`
```json
{
  "username":     "natgeo",
  "data":         { "engagementRate": "3.24", "avgLikes": 45000 },
  "last_updated": "2024-01-15T12:00:00Z"
}
```

---

## 🌐 REST API Endpoints

The bot also exposes a REST API for external integrations:

```
GET /api/profile?username=cristiano
GET /api/followers?username=cristiano&max_count=50
GET /api/following?username=cristiano&max_count=50
GET /api/download/post?url=<instagram_post_url>
GET /api/download/reel?url=<instagram_reel_url>
GET /api/download/story?username=cristiano
GET /api/analytics?username=cristiano
GET /api/search?query=photography

# Admin (requires x-api-key header)
GET /api/admin/stats
```

---

## 💳 Credits System

| Plan | Credits | Cost |
|---|---|---|
| Free | 10 credits | Free |
| Premium | Unlimited | (future) |

Each command costs **1 credit**. Premium users have unlimited access.

---

## 🔮 Future Features

- [ ] Premium plan with payment (Stripe / crypto)
- [ ] Bulk download
- [ ] Admin panel dashboard
- [ ] Website frontend
- [ ] User analytics history
- [ ] Scheduled auto-reports
- [ ] Referral system for bonus credits

---

## ⚠️ Disclaimer

This bot is for personal/educational use only. Always respect Instagram's Terms of Service and only access public content. Do not use for scraping at scale.

---

## 📄 License

MIT License — feel free to fork and build on top of this.
