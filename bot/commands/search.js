const hikerAPI = require("../../api/hikerapi");
const { logCommand, deductCredit } = require("../../database/mongodb");
const { profileInlineKeyboard, formatNumber, escapeMarkdown } = require("../keyboards");

module.exports = async function searchCommand(bot, msg, query) {
  const chatId = msg.chat.id;
  const userId = msg.from.id;

  if (!query) {
    return bot.sendMessage(chatId,
      "❗ Usage: `/search <username or name>`",
      { parse_mode: "Markdown" }
    );
  }

  const loadingMsg = await bot.sendMessage(chatId, `🔍 Searching for *${escapeMarkdown(query)}*...`, {
    parse_mode: "Markdown",
  });

  try {
    const hasCredit = await deductCredit(userId);
    if (!hasCredit) {
      await bot.deleteMessage(chatId, loadingMsg.message_id);
      return bot.sendMessage(chatId, "❌ *Out of credits!*", { parse_mode: "Markdown" });
    }

    const result = await hikerAPI.searchUsers(query);
    const users  = result.users || [];

    await bot.deleteMessage(chatId, loadingMsg.message_id);

    if (users.length === 0) {
      return bot.sendMessage(chatId,
        `🔍 No users found for *${escapeMarkdown(query)}*.`,
        { parse_mode: "Markdown" }
      );
    }

    await bot.sendMessage(chatId,
      `🔍 *Search results for "${escapeMarkdown(query)}"*\nFound ${users.length} user(s):`,
      { parse_mode: "Markdown" }
    );

    // Show top 5 results with details
    for (const user of users.slice(0, 5)) {
      const verified = user.is_verified ? " ✅" : "";
      const pvt      = user.is_private  ? " 🔒" : "";
      const followers = user.follower_count ? formatNumber(user.follower_count) : "—";

      const text =
        `👤 *${escapeMarkdown(user.full_name || user.username)}*${verified}${pvt}\n` +
        `@${escapeMarkdown(user.username)}\n` +
        `👥 ${followers} followers`;

      const pic = user.profile_pic_url;
      if (pic) {
        await bot.sendPhoto(chatId, pic, {
          caption:    text,
          parse_mode: "Markdown",
          ...profileInlineKeyboard(user.username),
        });
      } else {
        await bot.sendMessage(chatId, text, {
          parse_mode: "Markdown",
          ...profileInlineKeyboard(user.username),
        });
      }
    }

    await logCommand(userId, "/search", query, true);
  } catch (err) {
    await bot.deleteMessage(chatId, loadingMsg.message_id).catch(() => {});
    await bot.sendMessage(chatId, `❌ Search failed. Please try again.`);
    await logCommand(userId, "/search", query, false);
    console.error("Search error:", err.message);
  }
};
