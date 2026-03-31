const hikerAPI = require("../../api/hikerapi");
const { logCommand, deductCredit, getCachedAnalytics, setCachedAnalytics } = require("../../database/mongodb");
const { formatNumber, escapeMarkdown } = require("../keyboards");

module.exports = async function analyticsCommand(bot, msg, username) {
  const chatId = msg.chat.id;
  const userId = msg.from.id;

  if (!username) {
    return bot.sendMessage(chatId,
      "❗ Usage: `/analytics <username>`",
      { parse_mode: "Markdown" }
    );
  }
  username = username.replace("@", "").trim();

  const loadingMsg = await bot.sendMessage(chatId,
    `📊 Analysing *@${username}*...\n_Fetching last 12 posts..._`,
    { parse_mode: "Markdown" }
  );

  try {
    const hasCredit = await deductCredit(userId);
    if (!hasCredit) {
      await bot.deleteMessage(chatId, loadingMsg.message_id);
      return bot.sendMessage(chatId, "❌ *Out of credits!*", { parse_mode: "Markdown" });
    }

    // Check cache first
    let cached = await getCachedAnalytics(username);
    let stats;

    if (cached) {
      stats = cached;
    } else {
      const { profile, posts } = await hikerAPI.getAnalyticsData(username);
      const mediaList = posts.items || posts || [];

      // Compute metrics
      const totalPosts    = mediaList.length;
      const totalLikes    = mediaList.reduce((s, p) => s + (p.like_count    || 0), 0);
      const totalComments = mediaList.reduce((s, p) => s + (p.comment_count || 0), 0);
      const avgLikes      = totalPosts ? Math.round(totalLikes    / totalPosts) : 0;
      const avgComments   = totalPosts ? Math.round(totalComments / totalPosts) : 0;
      const followers     = profile.follower_count || 1;
      const engagementRate = (((avgLikes + avgComments) / followers) * 100).toFixed(2);

      // Post frequency: estimate from timestamps if available
      let postFrequency = "N/A";
      if (totalPosts >= 2 && mediaList[0].taken_at && mediaList[totalPosts - 1].taken_at) {
        const daysDiff =
          (mediaList[0].taken_at - mediaList[totalPosts - 1].taken_at) / (60 * 60 * 24);
        const postsPerWeek = ((totalPosts / daysDiff) * 7).toFixed(1);
        postFrequency = `~${postsPerWeek} posts/week`;
      }

      // Most liked post
      const topPost = mediaList.reduce(
        (best, p) => (p.like_count > (best?.like_count || 0) ? p : best),
        null
      );

      stats = {
        username:        profile.username,
        full_name:       profile.full_name,
        followers:       profile.follower_count,
        following:       profile.following_count,
        totalPosts:      profile.media_count,
        is_verified:     profile.is_verified,
        avgLikes,
        avgComments,
        engagementRate,
        postFrequency,
        topPostLikes:    topPost?.like_count    || 0,
        topPostComments: topPost?.comment_count || 0,
        topPostUrl:      topPost?.permalink     || null,
      };

      await setCachedAnalytics(username, stats);
    }

    await bot.deleteMessage(chatId, loadingMsg.message_id);

    const verified   = stats.is_verified ? " ✅" : "";
    const engEmoji   = stats.engagementRate >= 3 ? "🟢" : stats.engagementRate >= 1 ? "🟡" : "🔴";

    const text =
      `📊 *Analytics — @${escapeMarkdown(stats.username)}*${verified}\n` +
      `_${escapeMarkdown(stats.full_name || "")}_\n\n` +
      `👥 *Followers:* ${formatNumber(stats.followers)}\n` +
      `➡️ *Following:* ${formatNumber(stats.following)}\n` +
      `🖼 *Total Posts:* ${formatNumber(stats.totalPosts)}\n\n` +
      `━━━━━━━━━━━━━━━━━━━\n` +
      `📈 *Engagement Rate:* ${engEmoji} ${stats.engagementRate}%\n` +
      `❤️ *Avg Likes:* ${formatNumber(stats.avgLikes)}\n` +
      `💬 *Avg Comments:* ${formatNumber(stats.avgComments)}\n` +
      `📅 *Post Frequency:* ${stats.postFrequency}\n\n` +
      `🏆 *Best Post:*\n` +
      `   ❤️ ${formatNumber(stats.topPostLikes)} likes  💬 ${formatNumber(stats.topPostComments)} comments\n\n` +
      `_Data based on last 12 posts · cached for 1h_`;

    await bot.sendMessage(chatId, text, { parse_mode: "Markdown" });
    await logCommand(userId, "/analytics", username, true);
  } catch (err) {
    await bot.deleteMessage(chatId, loadingMsg.message_id).catch(() => {});
    await bot.sendMessage(chatId,
      `❌ Could not fetch analytics for *@${username}*.`,
      { parse_mode: "Markdown" }
    );
    await logCommand(userId, "/analytics", username, false);
    console.error("Analytics error:", err.message);
  }
};
