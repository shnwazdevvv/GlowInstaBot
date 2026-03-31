const hikerAPI = require("../../api/hikerapi");
const { logCommand, deductCredit } = require("../../database/mongodb");
const { formatNumber, escapeMarkdown } = require("../keyboards");

// ─── /followers ───────────────────────────────────────────────────────────────

async function followersCommand(bot, msg, username) {
  const chatId = msg.chat.id;
  const userId = msg.from.id;

  if (!username) {
    return bot.sendMessage(chatId,
      "❗ Usage: `/followers <username>`",
      { parse_mode: "Markdown" }
    );
  }
  username = username.replace("@", "").trim();

  const loadingMsg = await bot.sendMessage(chatId, `👥 Fetching followers for *@${username}*...`, {
    parse_mode: "Markdown",
  });

  try {
    const hasCredit = await deductCredit(userId);
    if (!hasCredit) {
      await bot.deleteMessage(chatId, loadingMsg.message_id);
      return bot.sendMessage(chatId, "❌ *Out of credits!*", { parse_mode: "Markdown" });
    }

    const profile   = await hikerAPI.getProfile(username);
    const uid       = profile.pk || profile.id;
    const result    = await hikerAPI.getFollowers(uid, 50);
    const followers = result.users || [];

    await bot.deleteMessage(chatId, loadingMsg.message_id);

    if (followers.length === 0) {
      return bot.sendMessage(chatId, `📭 No followers data available for *@${username}*.`, {
        parse_mode: "Markdown",
      });
    }

    const total     = formatNumber(profile.follower_count || followers.length);
    const listLines = followers.slice(0, 30).map((f, i) => {
      const v   = f.is_verified ? " ✅" : "";
      const pvt = f.is_private  ? " 🔒" : "";
      return `${i + 1}. @${f.username}${v}${pvt}`;
    });

    const text =
      `👥 *Followers of @${escapeMarkdown(username)}*\n` +
      `Total: *${total}*\n\n` +
      listLines.join("\n") +
      (followers.length > 30 ? `\n\n_...and ${followers.length - 30} more_` : "");

    await bot.sendMessage(chatId, text, { parse_mode: "Markdown" });
    await logCommand(userId, "/followers", username, true);
  } catch (err) {
    await bot.deleteMessage(chatId, loadingMsg.message_id).catch(() => {});
    await bot.sendMessage(chatId, `❌ Could not fetch followers for *@${username}*.`, {
      parse_mode: "Markdown",
    });
    await logCommand(userId, "/followers", username, false);
    console.error("Followers error:", err.message);
  }
}

// ─── /following ───────────────────────────────────────────────────────────────

async function followingCommand(bot, msg, username) {
  const chatId = msg.chat.id;
  const userId = msg.from.id;

  if (!username) {
    return bot.sendMessage(chatId, "❗ Usage: `/following <username>`", { parse_mode: "Markdown" });
  }
  username = username.replace("@", "").trim();

  const loadingMsg = await bot.sendMessage(chatId, `➡️ Fetching following for *@${username}*...`, {
    parse_mode: "Markdown",
  });

  try {
    const hasCredit = await deductCredit(userId);
    if (!hasCredit) {
      await bot.deleteMessage(chatId, loadingMsg.message_id);
      return bot.sendMessage(chatId, "❌ *Out of credits!*", { parse_mode: "Markdown" });
    }

    const profile   = await hikerAPI.getProfile(username);
    const uid       = profile.pk || profile.id;
    const result    = await hikerAPI.getFollowing(uid, 50);
    const following = result.users || [];

    await bot.deleteMessage(chatId, loadingMsg.message_id);

    const total     = formatNumber(profile.following_count || following.length);
    const listLines = following.slice(0, 30).map((f, i) => {
      const v   = f.is_verified ? " ✅" : "";
      const pvt = f.is_private  ? " 🔒" : "";
      return `${i + 1}. @${f.username}${v}${pvt}`;
    });

    const text =
      `➡️ *@${escapeMarkdown(username)} is following*\n` +
      `Total: *${total}*\n\n` +
      listLines.join("\n") +
      (following.length > 30 ? `\n\n_...and ${following.length - 30} more_` : "");

    await bot.sendMessage(chatId, text, { parse_mode: "Markdown" });
    await logCommand(userId, "/following", username, true);
  } catch (err) {
    await bot.deleteMessage(chatId, loadingMsg.message_id).catch(() => {});
    await bot.sendMessage(chatId, `❌ Could not fetch following for *@${username}*.`, {
      parse_mode: "Markdown",
    });
    await logCommand(userId, "/following", username, false);
    console.error("Following error:", err.message);
  }
}

// ─── /notfollowingback ────────────────────────────────────────────────────────

async function notFollowingBackCommand(bot, msg, username) {
  const chatId = msg.chat.id;
  const userId = msg.from.id;

  if (!username) {
    return bot.sendMessage(chatId,
      "❗ Usage: `/notfollowingback <username>`",
      { parse_mode: "Markdown" }
    );
  }
  username = username.replace("@", "").trim();

  const loadingMsg = await bot.sendMessage(chatId,
    `🔎 Checking who *@${username}* doesn't follow back...\n_This may take a moment._`,
    { parse_mode: "Markdown" }
  );

  try {
    const hasCredit = await deductCredit(userId);
    if (!hasCredit) {
      await bot.deleteMessage(chatId, loadingMsg.message_id);
      return bot.sendMessage(chatId, "❌ *Out of credits!*", { parse_mode: "Markdown" });
    }

    const profile    = await hikerAPI.getProfile(username);
    const uid        = profile.pk || profile.id;
    const [fwrsRes, fwingRes] = await Promise.all([
      hikerAPI.getFollowers(uid, 200),
      hikerAPI.getFollowing(uid, 200),
    ]);

    const followers  = new Set((fwrsRes.users  || []).map((u) => u.username));
    const following  = fwingRes.users || [];
    const notBack    = following.filter((u) => !followers.has(u.username));

    await bot.deleteMessage(chatId, loadingMsg.message_id);

    if (notBack.length === 0) {
      return bot.sendMessage(chatId,
        `✅ Everyone *@${escapeMarkdown(username)}* follows also follows them back!`,
        { parse_mode: "Markdown" }
      );
    }

    const listLines = notBack.slice(0, 50).map((u, i) => `${i + 1}. @${u.username}`);
    const text =
      `🚫 *Not following back @${escapeMarkdown(username)}*\n` +
      `Found *${notBack.length}* accounts:\n\n` +
      listLines.join("\n") +
      (notBack.length > 50 ? `\n\n_...and ${notBack.length - 50} more_` : "");

    await bot.sendMessage(chatId, text, { parse_mode: "Markdown" });
    await logCommand(userId, "/notfollowingback", username, true);
  } catch (err) {
    await bot.deleteMessage(chatId, loadingMsg.message_id).catch(() => {});
    await bot.sendMessage(chatId,
      `❌ Could not process request for *@${username}*.`,
      { parse_mode: "Markdown" }
    );
    await logCommand(userId, "/notfollowingback", username, false);
    console.error("NotFollowingBack error:", err.message);
  }
}

module.exports = { followersCommand, followingCommand, notFollowingBackCommand };
