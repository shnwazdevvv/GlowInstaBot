const { getOrCreateUser } = require("../../database/mongodb");
const { mainMenuKeyboard } = require("../keyboards");

module.exports = async function startCommand(bot, msg) {
  const { id: chatId, first_name } = msg.chat;

  await getOrCreateUser(msg.from);

  const welcomeText =
    `✨ *Welcome to GlowInsta Bot*, ${first_name}!\n\n` +
    `I'm your all-in-one Instagram assistant. Here's what I can do:\n\n` +
    `👤 *Profile Viewer* — View any public profile\n` +
    `📥 *Download Post* — Save images & videos\n` +
    `🎬 *Download Reel* — Save reels\n` +
    `📖 *Download Story* — View & save stories\n` +
    `📊 *Analytics* — Engagement stats & insights\n` +
    `👥 *Followers* — Check follower/following lists\n\n` +
    `Use the menu below or type a command like:\n` +
    `\`/profile username\`\n\n` +
    `_You start with 10 free credits. Each action uses 1 credit._`;

  await bot.sendMessage(chatId, welcomeText, {
    parse_mode: "Markdown",
    ...mainMenuKeyboard,
  });
};
