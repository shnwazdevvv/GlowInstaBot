const hikerAPI = require("../../api/hikerapi");
const { logCommand, saveDownload, deductCredit } = require("../../database/mongodb");
const { escapeMarkdown } = require("../keyboards");

module.exports = async function downloadCommand(bot, msg, link) {
  const chatId = msg.chat.id;
  const userId = msg.from.id;

  if (!link) {
    return bot.sendMessage(chatId,
      "❗ Please provide an Instagram post link.\nExample: `/download https://www.instagram.com/p/xxxxx/`",
      { parse_mode: "Markdown" }
    );
  }

  const loadingMsg = await bot.sendMessage(chatId, "⏳ Fetching post...");

  try {
    const hasCredit = await deductCredit(userId);
    if (!hasCredit) {
      await bot.deleteMessage(chatId, loadingMsg.message_id);
      return bot.sendMessage(chatId,
        "❌ *Out of credits!* Upgrade to Premium for unlimited downloads.",
        { parse_mode: "Markdown" }
      );
    }

    const media = await hikerAPI.getPostByUrl(link);

    await bot.deleteMessage(chatId, loadingMsg.message_id);

    const caption = media.caption_text
      ? `📝 *Caption:*\n${escapeMarkdown(media.caption_text.slice(0, 800))}`
      : "📥 *Downloaded Post*";

    // Handle carousel (multiple images/videos)
    if (media.resources && media.resources.length > 0) {
      const mediaGroup = media.resources.slice(0, 10).map((r) => ({
        type:      r.video_url ? "video" : "photo",
        media:     r.video_url || r.thumbnail_url,
        caption:   caption,
        parse_mode: "Markdown",
      }));
      await bot.sendMediaGroup(chatId, mediaGroup);
    } else if (media.video_url) {
      // Single video
      await bot.sendVideo(chatId, media.video_url, {
        caption,
        parse_mode: "Markdown",
        supports_streaming: true,
      });
    } else if (media.thumbnail_url) {
      // Single image
      await bot.sendPhoto(chatId, media.thumbnail_url, {
        caption,
        parse_mode: "Markdown",
      });
    } else {
      await bot.sendMessage(chatId, "⚠️ No downloadable media found in this post.");
    }

    await saveDownload(userId, link, "post");
    await logCommand(userId, "/download", link, true);
  } catch (err) {
    await bot.deleteMessage(chatId, loadingMsg.message_id).catch(() => {});
    await bot.sendMessage(chatId,
      "❌ Failed to download post. Make sure the link is valid and the account is public."
    );
    await logCommand(userId, "/download", link, false);
    console.error("Download error:", err.message);
  }
};
