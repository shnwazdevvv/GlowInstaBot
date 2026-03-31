/**
 * Handles menu button text messages and prompts users for input
 * when they tap a button that requires an argument.
 */

const pendingActions = new Map(); // userId → expected action

function setPending(userId, action) {
  pendingActions.set(userId, action);
  // Auto-clear after 2 minutes
  setTimeout(() => pendingActions.delete(userId), 2 * 60 * 1000);
}

function getPending(userId) {
  return pendingActions.get(userId) || null;
}

function clearPending(userId) {
  pendingActions.delete(userId);
}

async function menuHandler(bot, msg, handlers) {
  const chatId = msg.chat.id;
  const userId = msg.from.id;
  const text   = msg.text || "";

  // ── Check if user is in "awaiting input" mode ─────────────────────────────
  const pending = getPending(userId);
  if (pending && !text.startsWith("/")) {
    clearPending(userId);
    if (text === "❌ Cancel") {
      return bot.sendMessage(chatId, "❌ Cancelled.", { reply_markup: { remove_keyboard: true } });
    }

    switch (pending) {
      case "profile":
        return handlers.profile(bot, msg, text);
      case "download":
        return handlers.download(bot, msg, text);
      case "reel":
        return handlers.reel(bot, msg, text);
      case "story":
        return handlers.story(bot, msg, text);
      case "analytics":
        return handlers.analytics(bot, msg, text);
      case "followers":
        return handlers.followers(bot, msg, text);
      case "search":
        return handlers.search(bot, msg, text);
    }
  }

  // ── Menu button routing ───────────────────────────────────────────────────
  switch (text) {
    case "👤 Profile Viewer":
      setPending(userId, "profile");
      return bot.sendMessage(chatId, "👤 Enter the Instagram username:", {
        reply_markup: { keyboard: [[{ text: "❌ Cancel" }]], resize_keyboard: true, one_time_keyboard: true },
      });

    case "📥 Download Post":
      setPending(userId, "download");
      return bot.sendMessage(chatId, "📥 Paste the Instagram post link:", {
        reply_markup: { keyboard: [[{ text: "❌ Cancel" }]], resize_keyboard: true, one_time_keyboard: true },
      });

    case "🎬 Download Reel":
      setPending(userId, "reel");
      return bot.sendMessage(chatId, "🎬 Paste the Instagram reel link:", {
        reply_markup: { keyboard: [[{ text: "❌ Cancel" }]], resize_keyboard: true, one_time_keyboard: true },
      });

    case "📖 Download Story":
      setPending(userId, "story");
      return bot.sendMessage(chatId, "📖 Enter the Instagram username:", {
        reply_markup: { keyboard: [[{ text: "❌ Cancel" }]], resize_keyboard: true, one_time_keyboard: true },
      });

    case "📊 Analytics":
      setPending(userId, "analytics");
      return bot.sendMessage(chatId, "📊 Enter the Instagram username for analytics:", {
        reply_markup: { keyboard: [[{ text: "❌ Cancel" }]], resize_keyboard: true, one_time_keyboard: true },
      });

    case "👥 Followers":
      setPending(userId, "followers");
      return bot.sendMessage(chatId, "👥 Enter the Instagram username:", {
        reply_markup: { keyboard: [[{ text: "❌ Cancel" }]], resize_keyboard: true, one_time_keyboard: true },
      });

    case "❓ Help":
      return handlers.help(bot, msg);
  }
}

module.exports = { menuHandler, setPending, getPending, clearPending };
