const mongoose = require("mongoose");

// ─── Connection ───────────────────────────────────────────────────────────────

async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ MongoDB connected successfully");
  } catch (err) {
    console.error("❌ MongoDB connection error:", err.message);
    process.exit(1);
  }
}

// ─── Schemas ──────────────────────────────────────────────────────────────────

const userSchema = new mongoose.Schema({
  user_id:     { type: Number, required: true, unique: true },
  username:    { type: String, default: null },
  first_name:  { type: String, default: null },
  plan:        { type: String, enum: ["free", "premium"], default: "free" },
  credits:     { type: Number, default: 10 },
  joined_date: { type: Date, default: Date.now },
  last_active: { type: Date, default: Date.now },
});

const logSchema = new mongoose.Schema({
  user_id:  { type: Number, required: true },
  command:  { type: String, required: true },
  args:     { type: String, default: "" },
  date:     { type: Date, default: Date.now },
  success:  { type: Boolean, default: true },
});

const downloadSchema = new mongoose.Schema({
  user_id:  { type: Number, required: true },
  link:     { type: String, required: true },
  type:     { type: String, enum: ["post", "reel", "story"], required: true },
  date:     { type: Date, default: Date.now },
});

const analyticsCacheSchema = new mongoose.Schema({
  username:     { type: String, required: true, unique: true },
  data:         { type: Object, required: true },
  last_updated: { type: Date, default: Date.now },
});

// ─── Models ───────────────────────────────────────────────────────────────────

const User            = mongoose.model("User",           userSchema);
const Log             = mongoose.model("Log",            logSchema);
const Download        = mongoose.model("Download",       downloadSchema);
const AnalyticsCache  = mongoose.model("AnalyticsCache", analyticsCacheSchema);

// ─── Helper Functions ─────────────────────────────────────────────────────────

async function getOrCreateUser(telegramUser) {
  let user = await User.findOne({ user_id: telegramUser.id });
  if (!user) {
    user = await User.create({
      user_id:    telegramUser.id,
      username:   telegramUser.username || null,
      first_name: telegramUser.first_name || null,
    });
  } else {
    user.last_active = new Date();
    await user.save();
  }
  return user;
}

async function logCommand(userId, command, args = "", success = true) {
  await Log.create({ user_id: userId, command, args, success });
}

async function saveDownload(userId, link, type) {
  await Download.create({ user_id: userId, link, type });
}

async function getCachedAnalytics(username) {
  const cache = await AnalyticsCache.findOne({ username });
  if (!cache) return null;
  // Cache valid for 1 hour
  const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
  if (cache.last_updated < oneHourAgo) return null;
  return cache.data;
}

async function setCachedAnalytics(username, data) {
  await AnalyticsCache.findOneAndUpdate(
    { username },
    { data, last_updated: new Date() },
    { upsert: true, new: true }
  );
}

async function deductCredit(userId) {
  const user = await User.findOne({ user_id: userId });
  if (!user) return false;
  if (user.plan === "premium") return true; // Unlimited for premium
  if (user.credits <= 0) return false;
  user.credits -= 1;
  await user.save();
  return true;
}

module.exports = {
  connectDB,
  User,
  Log,
  Download,
  AnalyticsCache,
  getOrCreateUser,
  logCommand,
  saveDownload,
  getCachedAnalytics,
  setCachedAnalytics,
  deductCredit,
};
