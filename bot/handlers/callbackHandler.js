const profileCommand      = require("../commands/profile");
const analyticsCommand    = require("../commands/analytics");
const storyCommand        = require("../commands/story");
const { followersCommand } = require("../commands/followers");

module.exports = async function callbackHandler(bot, query) {
  const chatId = query.message.chat.id;
  const data   = query.data;

  await bot.answerCallbackQuery(query.id);

  const [action, ...rest] = data.split(":");
  const arg = rest.join(":");

  // Re-use command handlers by constructing a fake msg object
  const fakeMsg = {
    chat: { id: chatId },
    from: query.from,
  };

  switch (action) {
    case "analytics":
      await analyticsCommand(bot, fakeMsg, arg);
      break;
    case "followers":
      await followersCommand(bot, fakeMsg, arg);
      break;
    case "story":
      await storyCommand(bot, fakeMsg, arg);
      break;
    case "profile":
      await profileCommand(bot, fakeMsg, arg);
      break;
    default:
      await bot.sendMessage(chatId, "⚠️ Unknown action.");
  }
};
