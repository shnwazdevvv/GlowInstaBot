require("dotenv").config();

const express    = require("express");
const TelegramBot = require("node-telegram-bot-api");

const { connectDB }       = require("./database/mongodb");
const apiRoutes           = require("./routes/api");

// ── Commands ───────────────────────────────────────────────────────────────────
const startCommand           = require("./bot/commands/start");
const helpCommand            = require("./bot/commands/help");
const profileCommand         = require("./bot/commands/profile");
const downloadCommand        = require("./bot/commands/download");
const reelCommand            = require("./bot/commands/reel");
const storyCommand           = require("./bot/commands/story");
const analyticsCommand       = require("./bot/commands/analytics");
const searchCommand          = require("./bot/commands/search");
const {
  followersCommand,
  followingCommand,
  notFollowingBackCommand,
} = require("./bot/commands/followers");

// ── Handlers ───────────────────────────────────────────────────────────────────
const callbackHandler        = require("./bot/handlers/callbackHandler");
const { menuHandler }        = require("./bot/handlers/menuHandler");

// ─── Validate required env vars ───────────────────────────────────────────────
const required = ["BOT_TOKEN", "HIKER_API_KEY", "MONGO_URI"];
for (const key of required) {
  if (!process.env[key]) {
    console.error(`❌ Missing required environment variable: ${key}`);
    process.exit(1);
  }
}

// ─── Express App ──────────────────────────────────────────────────────────────
const app  = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Health check endpoint (Render uses this)
app.get("/", (req, res) => res.json({ status: "ok", bot: "GlowInsta Bot 🌟" }));
app.get("/health", (req, res) => res.json({ status: "healthy", uptime: process.uptime() }));

// API routes
app.use("/api", apiRoutes);

// ─── Telegram Bot ─────────────────────────────────────────────────────────────
const bot = new TelegramBot(process.env.BOT_TOKEN, { polling: true });

console.log("🤖 GlowInsta Bot starting...");

// ── Command handlers ──────────────────────────────────────────────────────────

bot.onText(/\/start/, (msg) => startCommand(bot, msg));
bot.onText(/\/help/,  (msg) => helpCommand(bot, msg));

bot.onText(/\/profile(?:\s+(.+))?/, (msg, match) =>
  profileCommand(bot, msg, match?.[1]?.trim())
);

bot.onText(/\/download(?:\s+(.+))?/, (msg, match) =>
  downloadCommand(bot, msg, match?.[1]?.trim())
);

bot.onText(/\/reel(?:\s+(.+))?/, (msg, match) =>
  reelCommand(bot, msg, match?.[1]?.trim())
);

bot.onText(/\/story(?:\s+(.+))?/, (msg, match) =>
  storyCommand(bot, msg, match?.[1]?.trim())
);

bot.onText(/\/analytics(?:\s+(.+))?/, (msg, match) =>
  analyticsCommand(bot, msg, match?.[1]?.trim())
);

bot.onText(/\/search(?:\s+(.+))?/, (msg, match) =>
  searchCommand(bot, msg, match?.[1]?.trim())
);

bot.onText(/\/followers(?:\s+(.+))?/, (msg, match) =>
  followersCommand(bot, msg, match?.[1]?.trim())
);

bot.onText(/\/following(?:\s+(.+))?/, (msg, match) =>
  followingCommand(bot, msg, match?.[1]?.trim())
);

bot.onText(/\/notfollowingback(?:\s+(.+))?/, (msg, match) =>
  notFollowingBackCommand(bot, msg, match?.[1]?.trim())
);

bot.onText(/\/credits/, async (msg) => {
  const { User } = require("./database/mongodb");
  const user = await User.findOne({ user_id: msg.from.id });
  const credits = user?.plan === "premium" ? "∞ (Premium)" : (user?.credits ?? 0);
  bot.sendMessage(msg.chat.id,
    `💳 *Your Credits*\n\nPlan: *${user?.plan || "free"}*\nCredits: *${credits}*`,
    { parse_mode: "Markdown" }
  );
});

// ── Inline button callbacks ────────────────────────────────────────────────────
bot.on("callback_query", (query) => callbackHandler(bot, query));

// ── Menu text buttons ─────────────────────────────────────────────────────────
const commandHandlers = {
  profile:   profileCommand,
  download:  downloadCommand,
  reel:      reelCommand,
  story:     storyCommand,
  analytics: analyticsCommand,
  followers: followersCommand,
  search:    searchCommand,
  help:      helpCommand,
};

bot.on("message", async (msg) => {
  if (msg.text && !msg.text.startsWith("/")) {
    await menuHandler(bot, msg, commandHandlers);
  }
});

// ── Error handling ────────────────────────────────────────────────────────────
bot.on("polling_error", (err) => {
  console.error("Polling error:", err.message);
});

process.on("unhandledRejection", (err) => {
  console.error("Unhandled rejection:", err.message);
});

// ─── Start server & DB ────────────────────────────────────────────────────────
(async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`✅ Server running on port ${PORT}`);
    console.log(`🤖 GlowInsta Bot is live!`);
  });
})();
