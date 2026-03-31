const hikerAPI = require("../../api/hikerapi");
const { logCommand, saveDownload, deductCredit } = require("../../database/mongodb");

module.exports = async function storyCommand(bot, msg, username) {
  const chatId = msg.chat.id;
  const userId = msg.from.id;

  if (!username) {
    return bot.sendMessage(chatId,
      "❗ Please provide a username.\nExample: `/story natgeo`",
      { parse_mode: "Markdown" }
    );
  }

  username = username.replace("@", "").trim();
  const loadingMsg = await bot.sendMessage(chatId, `📖 Fetching stories for *@${username}*...`, {
    parse_mode: "Markdown",
  });

  try {
    const hasCredit = await deductCredit(userId);
    if (!hasCredit) {
      await bot.deleteMessage(chatId, loadingMsg.message_id);
      return bot.sendMessage(chatId,
        "❌ *Out of credits!* Upgrade to Premium for unlimited access.",
        { parse_mode: "Markdown" }
      );
    }

    // First resolve username → user_id
    const profile = await hikerAPI.getProfile(username);
    const uid     = profile.pk || profile.id;
    const stories = await hikerAPI.getUserStories(uid);

    await bot.deleteMessage(chatId, loadingMsg.message_id);

    if (!stories || stories.length === 0) {
      return bot.sendMessage(chatId,
        `📭 No active stories found for *@${username}*.`,
        { parse_mode: "Markdown" }
      );
    }

    await bot.sendMessage(chatId,
      `📖 *@${username}* has *${stories.length}* active stor${stories.length === 1 ? "y" : "ies"}:`,
      { parse_mode: "Markdown" }
    );

    // Send up to 10 stories
    for (const story of stories.slice(0, 10)) {
      if (story.video_url) {
        await bot.sendVideo(chatId, story.video_url, {
          caption:            `🎬 Story`,
          supports_streaming: true,
        });
      } else if (story.thumbnail_url) {
        await bot.sendPhoto(chatId, story.thumbnail_url, { caption: "🖼 Story" });
      }
    }

    await saveDownload(userId, username, "story");
    await logCommand(userId, "/story", username, true);
  } catch (err) {
    await bot.deleteMessage(chatId, loadingMsg.message_id).catch(() => {});
    await bot.sendMessage(chatId,
      `❌ Could not fetch stories for *@${username}*. The account may be private or have no stories.`,
      { parse_mode: "Markdown" }
    );
    await logCommand(userId, "/story", username, false);
    console.error("Story error:", err.message);
  }
};
