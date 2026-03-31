const axios = require("axios");

const BASE_URL = "https://api.hikerapi.com/v1";

const hikerClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    "x-access-key": process.env.HIKER_API_KEY,
    "Content-Type": "application/json",
  },
  timeout: 15000,
});

// ─── Profile ──────────────────────────────────────────────────────────────────

async function getProfile(username) {
  const res = await hikerClient.get("/user/by/username", {
    params: { username },
  });
  return res.data;
}

// ─── Followers / Following ────────────────────────────────────────────────────

async function getFollowers(userId, maxCount = 50) {
  const res = await hikerClient.get("/user/followers", {
    params: { user_id: userId, max_count: maxCount },
  });
  return res.data;
}

async function getFollowing(userId, maxCount = 50) {
  const res = await hikerClient.get("/user/following", {
    params: { user_id: userId, max_count: maxCount },
  });
  return res.data;
}

// ─── Posts ────────────────────────────────────────────────────────────────────

async function getUserPosts(userId, maxCount = 12) {
  const res = await hikerClient.get("/user/medias", {
    params: { user_id: userId, max_count: maxCount },
  });
  return res.data;
}

async function getPostByUrl(url) {
  const res = await hikerClient.get("/media/by/url", {
    params: { url },
  });
  return res.data;
}

// ─── Reels ────────────────────────────────────────────────────────────────────

async function getReelByUrl(url) {
  const res = await hikerClient.get("/media/by/url", {
    params: { url },
  });
  return res.data;
}

// ─── Stories ──────────────────────────────────────────────────────────────────

async function getUserStories(userId) {
  const res = await hikerClient.get("/user/stories", {
    params: { user_id: userId },
  });
  return res.data;
}

// ─── Search ───────────────────────────────────────────────────────────────────

async function searchUsers(query) {
  const res = await hikerClient.get("/user/search", {
    params: { query },
  });
  return res.data;
}

// ─── Analytics helper ─────────────────────────────────────────────────────────

async function getAnalyticsData(username) {
  // Fetch profile + recent posts for analytics computation
  const profile = await getProfile(username);
  const userId  = profile.pk || profile.id;
  const posts   = await getUserPosts(userId, 12);
  return { profile, posts };
}

module.exports = {
  getProfile,
  getFollowers,
  getFollowing,
  getUserPosts,
  getPostByUrl,
  getReelByUrl,
  getUserStories,
  searchUsers,
  getAnalyticsData,
};
