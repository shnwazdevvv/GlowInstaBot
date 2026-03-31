const express   = require("express");
const router    = express.Router();
const hikerAPI  = require("../api/hikerapi");
const db        = require("../database/mongodb");

// Simple API key middleware for route protection
function requireApiKey(req, res, next) {
  const key = req.headers["x-api-key"];
  if (!key || key !== process.env.API_SECRET_KEY) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  next();
}

// ── Profile ────────────────────────────────────────────────────────────────────
router.get("/profile", async (req, res) => {
  const { username } = req.query;
  if (!username) return res.status(400).json({ error: "username required" });
  try {
    const data = await hikerAPI.getProfile(username);
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── Followers ──────────────────────────────────────────────────────────────────
router.get("/followers", async (req, res) => {
  const { username, max_count = 50 } = req.query;
  if (!username) return res.status(400).json({ error: "username required" });
  try {
    const profile = await hikerAPI.getProfile(username);
    const data    = await hikerAPI.getFollowers(profile.pk, parseInt(max_count));
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── Following ──────────────────────────────────────────────────────────────────
router.get("/following", async (req, res) => {
  const { username, max_count = 50 } = req.query;
  if (!username) return res.status(400).json({ error: "username required" });
  try {
    const profile = await hikerAPI.getProfile(username);
    const data    = await hikerAPI.getFollowing(profile.pk, parseInt(max_count));
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── Download Post ──────────────────────────────────────────────────────────────
router.get("/download/post", async (req, res) => {
  const { url } = req.query;
  if (!url) return res.status(400).json({ error: "url required" });
  try {
    const data = await hikerAPI.getPostByUrl(url);
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── Download Reel ──────────────────────────────────────────────────────────────
router.get("/download/reel", async (req, res) => {
  const { url } = req.query;
  if (!url) return res.status(400).json({ error: "url required" });
  try {
    const data = await hikerAPI.getReelByUrl(url);
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── Download Story ─────────────────────────────────────────────────────────────
router.get("/download/story", async (req, res) => {
  const { username } = req.query;
  if (!username) return res.status(400).json({ error: "username required" });
  try {
    const profile = await hikerAPI.getProfile(username);
    const data    = await hikerAPI.getUserStories(profile.pk);
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── Analytics ──────────────────────────────────────────────────────────────────
router.get("/analytics", async (req, res) => {
  const { username } = req.query;
  if (!username) return res.status(400).json({ error: "username required" });
  try {
    const cached = await db.getCachedAnalytics(username);
    if (cached) return res.json({ success: true, data: cached, cached: true });

    const data = await hikerAPI.getAnalyticsData(username);
    await db.setCachedAnalytics(username, data);
    res.json({ success: true, data, cached: false });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── Search ─────────────────────────────────────────────────────────────────────
router.get("/search", async (req, res) => {
  const { query } = req.query;
  if (!query) return res.status(400).json({ error: "query required" });
  try {
    const data = await hikerAPI.searchUsers(query);
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── Admin: User stats (protected) ─────────────────────────────────────────────
router.get("/admin/stats", requireApiKey, async (req, res) => {
  try {
    const totalUsers    = await db.User.countDocuments();
    const premiumUsers  = await db.User.countDocuments({ plan: "premium" });
    const totalDownloads = await db.Download.countDocuments();
    const totalLogs     = await db.Log.countDocuments();
    res.json({ success: true, totalUsers, premiumUsers, totalDownloads, totalLogs });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
