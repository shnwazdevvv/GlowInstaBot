const hikerAPI = require("../../api/hikerapi");
const { logCommand, deductCredit } = require("../../database/mongodb");
const { profileInlineKeyboard, formatNumber, escapeMarkdown } = require("../keyboards");

module.exports = async function profileCommand(bot, msg, username) {
  const chatId = msg.chat.id;
  const userId = msg.from.id;

  if (!username) {
    return bot.sendMessage(chatId,
      "❗ Please provide a username.\nExample: `/profile cristiano`",
      { parse_mode: "Markdown" }
    );
  }

  username = username.replace("@", "").trim();

  const loadingMsg = await bot.sendMessage(chatId, `🔍 Fetching profile for *@${username}*...`, {
    parse_mode: "Markdown",
  });

  try {
    const hasCredit = await deductCredit(userId);
    if (!hasCredit) {
      await bot.deleteMessage(chatId, loadingMsg.message_id);
      return bot.sendMessage(chatId,
        "❌ *Out of credits!*\nYou have no credits left.\nUpgrade to Premium for unlimited access.",
        { parse_mode: "Markdown" }
      );
    }

    const data = await hikerAPI.getProfile(username);

    const name        = escapeMarkdown(data.full_name || data.username);
    const bio         = escapeMarkdown(data.biography || "No bio available");
    const followers   = formatNumber(data.follower_count);
    const following   = formatNumber(data.following_count);
    const posts       = formatNumber(data.media_count);
    const isVerified  = data.is_verified ? "✅" : "";
    const isPrivate   = data.is_private  ? "🔒 Private" : "🌐 Public";
    const profilePic  = data.profile_pic_url_hd || data.profile_pic_url;

    const caption =
      `${isVerified} *${name}*\n` +
      `@${escapeMarkdown(data.username)}\n\n` +
      `📝 ${bio}\n\n` +
      `👥 *Followers:* ${followers}\n` +
      `➡️ *Following:* ${following}\n` +
      `🖼 *Posts:* ${posts}\n` +
      `${isPrivate}`;

    await bot.deleteMessage(chatId, loadingMsg.message_id);

    if (profilePic) {
      await bot.sendPhoto(chatId, profilePic, {
        caption,
        parse_mode: "Markdown",
        ...profileInlineKeyboard(data.username),
      });
    } else {
      await bot.sendMessage(chatId, caption, {
        parse_mode: "Markdown",
        ...profileInlineKeyboard(data.username),
      });
    }

    await logCommand(userId, "/profile", username, true);
  } catch (err) {
    await bot.deleteMessage(chatId, loadingMsg.message_id);
    await bot.sendMessage(chatId,
      `❌ Could not fetch profile for *@${username}*.\nMake sure the username is correct and the account is public.`,
      { parse_mode: "Markdown" }
    );
    await logCommand(userId, "/profile", username, false);
    console.error("Profile error:", err.message);
  }
};
