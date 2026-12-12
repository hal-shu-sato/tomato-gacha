require("dotenv").config();
const Discord = require("discord.js");
const client = new Discord.Client({
  intents: [
    Discord.GatewayIntentBits.Guilds,
    Discord.GatewayIntentBits.GuildMessages,
    Discord.GatewayIntentBits.DirectMessages,
    Discord.GatewayIntentBits.MessageContent,
  ],
  // DM のチャンネルはキャッシュに無いので、partial を許さないと DM の ping が届かない
  partials: [Discord.Partials.Channel],
});
const log4js = require("log4js");
const logger = log4js.getLogger();
logger.level = "debug";
const prefix = process.env.COMMAND_PREFIX;
const tomato = require("./modules/tomato");
const genshin = require("./modules/genshin");

client.on(Discord.Events.ClientReady, () => {
  client.user.setActivity("プラチナトマトガシャ");
  console.log(`Logged in as ${client.user.tag}!`);
});

client.on(Discord.Events.MessageCreate, async (message) => {
  if (!message.content.startsWith(prefix) || message.author.bot) return;

  const args = message.content.slice(prefix.length).split(/ +/);
  const command = args.shift().toLowerCase();

  if (command === "ping") {
    message.reply("pong");
    logger.info(`Pinged from ${message.channel.name} in ${message.guild}.`);
  }

  if (!message.guild) return;

  if (command === "tomato") {
    if (args[0] === "help") {
      const embed = tomato.help(Discord);
      message.channel.send({ embeds: [embed] });
      logger.info("トマトヘルプされました。");
    } else if (args[0] === "fes") {
      const msg = await tomato.gacha(logger, client, true, args[1]);
      message.channel.send(msg);
      logger.info("トマトフェスガシャが引かれました。");
    } else {
      const msg = await tomato.gacha(logger, client, false, args[0]);
      message.channel.send(msg);
      logger.info("トマトガシャが引かれました。");
    }
  } else if (command === "genshin") {
    if (args[0] === "help") {
      const embed = genshin.help(Discord);
      message.channel.send({ embeds: [embed] });
      logger.info("原神ヘルプされました。");
    } else if (args[0] === "5") {
      // const msg = await genshin.gacha(logger, client, true, args[1]);
      const msg = "原神祈願は未実装です。";
      message.channel.send(msg);
      logger.info("☆5天井祈願が引かれました。");
    } else {
      // const msg = await genshin.gacha(logger, client, false, args[0]);
      const msg = "原神祈願は未実装です。";
      message.channel.send(msg);
      logger.info("☆4天井祈願が引かれました。");
    }
  }
});

// テストから Discord につながずに組み立てだけを確かめるため、直接起動したときだけログインする
if (require.main === module) client.login();

module.exports = client;
