// ─── Main Menu ────────────────────────────────────────────────────────────────

const mainMenuKeyboard = {
  reply_markup: {
    keyboard: [
      [{ text: "👤 Profile Viewer" }, { text: "📥 Download Post" }],
      [{ text: "🎬 Download Reel" },  { text: "📖 Download Story" }],
      [{ text: "📊 Analytics" },       { text: "👥 Followers" }],
      [{ text: "❓ Help" }],
    ],
    resize_keyboard: true,
    persistent: true,
  },
};

// ─── Inline Button Sets ───────────────────────────────────────────────────────

function profileInlineKeyboard(username) {
  return {
    reply_markup: {
      inline_keyboard: [
        [
          { text: "📊 Analytics",    callback_data: `analytics:${username}` },
          { text: "👥 Followers",    callback_data: `followers:${username}` },
        ],
        [
          { text: "📖 Stories",      callback_data: `story:${username}` },
          { text: "🌐 Open Profile", url: `https://instagram.com/${username}` },
        ],
      ],
    },
  };
}

function downloadInlineKeyboard(mediaUrl, caption) {
  return {
    reply_markup: {
      inline_keyboard: [
        [{ text: "⬇️ Download",  url: mediaUrl }],
      ],
    },
  };
}

function cancelKeyboard() {
  return {
    reply_markup: {
      keyboard: [[{ text: "❌ Cancel" }]],
      resize_keyboard: true,
      one_time_keyboard: true,
    },
  };
}

// ─── Format Helpers ───────────────────────────────────────────────────────────

function formatNumber(n) {
  if (!n) return "0";
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + "M";
  if (n >= 1_000)     return (n / 1_000).toFixed(1)     + "K";
  return n.toString();
}

function escapeMarkdown(text) {
  if (!text) return "";
  return text.replace(/[_*[\]()~`>#+\-=|{}.!]/g, "\\$&");
}

module.exports = {
  mainMenuKeyboard,
  profileInlineKeyboard,
  downloadInlineKeyboard,
  cancelKeyboard,
  formatNumber,
  escapeMarkdown,
};
