const hikerAPI = require("../../api/hikerapi");
const { logCommand, saveDownload, deductCredit } = require("../../database/mongodb");
const { escapeMarkdown } = require("../keyboards");

module.exports = async function reelCommand(bot, msg, link) {
  const chatId = msg.chat.id;
  const userId = msg.from.id;

  if (!link) {
    return bot.sendMessage(chatId,
      "❗ Please provide an Instagram reel link.\nExample: `/reel https://www.instagram.com/reel/xxxxx/`",
      { parse_mode: "Markdown" }
    );
  }

  const loadingMsg = await bot.sendMessage(chatId, "🎬 Fetching reel...");

  try {
    const hasCredit = await deductCredit(userId);
    if (!hasCredit) {
      await bot.deleteMessage(chatId, loadingMsg.message_id);
      return bot.sendMessage(chatId,
        "❌ *Out of credits!* Upgrade to Premium for unlimited downloads.",
        { parse_mode: "Markdown" }
      );
    }

    const media = await hikerAPI.getReelByUrl(link);
    await bot.deleteMessage(chatId, loadingMsg.message_id);

    if (!media.video_url) {
      return bot.sendMessage(chatId, "⚠️ No video found for this reel link.");
    }

    const likes    = media.like_count   ? `❤️ ${media.like_count}`   : "";
    const comments = media.comment_count? `💬 ${media.comment_count}` : "";
    const caption  = media.caption_text
      ? `🎬 *Reel*  ${likes}  ${comments}\n\n📝 ${escapeMarkdown(media.caption_text.slice(0, 500))}`
      : `🎬 *Reel Download*  ${likes}  ${comments}`;

    await bot.sendVideo(chatId, media.video_url, {
      caption,
      parse_mode:          "Markdown",
      supports_streaming:  true,
    });

    await saveDownload(userId, link, "reel");
    await logCommand(userId, "/reel", link, true);
  } catch (err) {
    await bot.deleteMessage(chatId, loadingMsg.message_id).catch(() => {});
    await bot.sendMessage(chatId,
      "❌ Failed to download reel. Make sure the link is valid and the account is public."
    );
    await logCommand(userId, "/reel", link, false);
    console.error("Reel error:", err.message);
  }
};
