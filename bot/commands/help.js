const { mainMenuKeyboard } = require("../keyboards");

module.exports = async function helpCommand(bot, msg) {
  const chatId = msg.chat.id;

  const helpText =
    `📖 *GlowInsta Bot — Commands*\n\n` +
    `👤 *Profile*\n` +
    `\`/profile <username>\` — View profile info\n\n` +
    `📥 *Downloads*\n` +
    `\`/download <link>\` — Download post (image/video)\n` +
    `\`/reel <link>\` — Download reel\n` +
    `\`/story <username>\` — Download latest stories\n\n` +
    `👥 *Followers*\n` +
    `\`/followers <username>\` — Show followers list\n` +
    `\`/following <username>\` — Show following list\n` +
    `\`/notfollowingback <username>\` — Who doesn't follow back\n\n` +
    `📊 *Analytics*\n` +
    `\`/analytics <username>\` — Engagement & post stats\n\n` +
    `🔍 *Search*\n` +
    `\`/search <query>\` — Search Instagram users\n\n` +
    `💡 *Tips*\n` +
    `• Use the menu buttons for quick access\n` +
    `• Each command costs 1 credit\n` +
    `• Free plan: 10 credits\n` +
    `• Check \`/credits\` for your balance`;

  await bot.sendMessage(chatId, helpText, {
    parse_mode: "Markdown",
    ...mainMenuKeyboard,
  });
};
