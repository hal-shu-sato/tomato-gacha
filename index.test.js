// Drives the bot through the real discord.js: gateway events are fed to the client directly and its REST calls go to a
// local stand-in for the Discord API, so a dependency update that breaks a command fails here instead of in production.
const assert = require("node:assert");
const { once } = require("node:events");
const http = require("node:http");
const net = require("node:net");
const { after, before, test } = require("node:test");

const blockedConnections = [];
const connect = net.Socket.prototype.connect;
net.Socket.prototype.connect = function (...args) {
  const options = Array.isArray(args[0]) ? args[0][0] : typeof args[0] === "object" ? args[0] : { host: args[1] };
  const host = options.host || "localhost";
  if (!options.path && !["localhost", "127.0.0.1", "::1"].includes(host)) {
    blockedConnections.push(host);
    throw new Error(`Tests must not leave this machine: blocked a connection to ${host}`);
  }
  return connect.apply(this, args);
};
assert.throws(() => net.connect(443, "discord.com"), /blocked a connection to discord\.com/);
blockedConnections.length = 0;

const TOKEN = "test-token";
const GUILD = "200";
const TEXT_CHANNEL = "300";
const DM_CHANNEL = "500";
Object.assign(process.env, {
  COMMAND_PREFIX: "!",
  TOMATO_SERVER: GUILD,
  TOMATO_SSR: "601",
  TOMATO_SR: "602",
  TOMATO_C: "603",
});
const SSR = "<:ssr:601>";
const SR = "<:sr:602>";
const C = "<:c:603>";

const Discord = require("discord.js");
const client = require("./index");

const BOT = { id: "100", username: "bot", discriminator: "0", global_name: null, avatar: null, bot: true };
const ALICE = { id: "400", username: "alice", discriminator: "0", global_name: null, avatar: null };

let nextId = 1000;
const message = (fields) => ({
  id: String(nextId++),
  timestamp: new Date().toISOString(),
  edited_timestamp: null,
  type: 0,
  content: "",
  attachments: [],
  embeds: [],
  mentions: [],
  mention_roles: [],
  mention_everyone: false,
  pinned: false,
  tts: false,
  components: [],
  ...fields,
});

const discordApi = http.createServer((req, res) => {
  let body = "";
  req.on("data", (chunk) => (body += chunk));
  req.on("end", () => {
    const call = { path: req.url, body: body ? JSON.parse(body) : {} };
    discordApi.emit("call", call);
    res.setHeader("content-type", "application/json");
    const channel = req.url.match(/^\/api\/v\d+\/channels\/(\d+)\/messages$/);
    if (req.headers.authorization !== `Bot ${TOKEN}`) {
      res.statusCode = 401;
      res.end(JSON.stringify({ message: "401: Unauthorized", code: 0 }));
    } else if (req.method === "POST" && channel) {
      res.end(JSON.stringify(message({ channel_id: channel[1], author: BOT, ...call.body })));
    } else {
      res.statusCode = 404;
      res.end(JSON.stringify({ message: "404: Not Found", code: 0 }));
    }
  });
});

const shard = { id: 0, checkReady() {} };
const gateway = (t, d) => client.ws.handlePacket({ t, d }, shard);

const emoji = (id, name) => ({ id, name, roles: [], require_colons: true, managed: false, animated: false });

const userSays = async (content, where = { channel_id: TEXT_CHANNEL, guild_id: GUILD }) => {
  const reply = once(discordApi, "call", { signal: AbortSignal.timeout(3000) });
  const sent = message({ author: ALICE, content, ...where });
  if (where.guild_id) sent.member = { roles: [], joined_at: sent.timestamp, deaf: false, mute: false, flags: 0 };
  gateway("MESSAGE_CREATE", sent);
  const [call] = await reply;
  return { sent, call };
};

const healthcheck = http.createServer((req, res) => {
  healthcheck.emit("ping", req.url);
  res.end("OK");
});
const pinged = once(healthcheck, "ping", { signal: AbortSignal.timeout(3000) });

before(async () => {
  discordApi.listen(0, "127.0.0.1");
  await once(discordApi, "listening");
  healthcheck.listen(0, "127.0.0.1");
  await once(healthcheck, "listening");
  process.env.HEALTHCHECK_URL = `http://127.0.0.1:${healthcheck.address().port}/ping/tomato`;
  client.rest.options.api = `http://127.0.0.1:${discordApi.address().port}/api`;
  client.rest.setToken(TOKEN);

  gateway("READY", { user: BOT, guilds: [], application: { id: BOT.id, flags: 0 } });
  gateway("GUILD_CREATE", {
    id: GUILD,
    name: "tomato",
    owner_id: "999",
    roles: [{ id: GUILD, name: "@everyone", permissions: "0", position: 0, color: 0, hoist: false, managed: false }],
    emojis: [emoji("601", "ssr"), emoji("602", "sr"), emoji("603", "c")],
    channels: [{ id: TEXT_CHANNEL, type: 0, name: "general", position: 0, permission_overwrites: [] }],
    members: [],
    stickers: [],
    features: [],
  });
  // The shard would do this once every guild has arrived; there is no shard without a gateway connection.
  client.ws.triggerClientReady();
});

after(async () => {
  await client.destroy();
  discordApi.close();
  healthcheck.close();
  assert.deepStrictEqual(blockedConnections, []);
});

test("サーバーと DM のメッセージ本文を受け取れる intents で Discord に接続する", () => {
  assert.deepStrictEqual(client.options.intents.toArray(), [
    "Guilds",
    "GuildMessages",
    "DirectMessages",
    "MessageContent",
  ]);
});

test("起動すると「プラチナトマトガシャ」をプレイ中と表示する", () => {
  const [activity] = client.user.presence.activities;
  assert.strictEqual(activity.name, "プラチナトマトガシャ");
  assert.strictEqual(activity.type, Discord.ActivityType.Playing);
});

test("HEALTHCHECK_URL を設定すると、Discord につながった時点で死活監視へ知らせる", async () => {
  const [url] = await pinged;
  assert.strictEqual(url, "/ping/tomato");
});

const BELOW = -1e-9;
const ABOVE = 1e-9;
const draws = [
  {
    command: "!tomato",
    rule: "9 枠は SSレア 3%・Sレア 12% で、10 枠目は Sレア以上が確定する",
    random: [0.03 + BELOW, 0.03 + ABOVE, 0.15 + BELOW, ...Array(6).fill(0.15 + ABOVE), 0.03 + ABOVE],
    result: `${SSR} ${SR} ${SR} ${C} ${C}\n${C} ${C} ${C} ${C} ${SR}`,
  },
  {
    command: "!tomato 10",
    rule: "確定枠でも SSレアは 3% で出る",
    random: [...Array(9).fill(0.15 + ABOVE), 0.03 + BELOW],
    result: `${C} ${C} ${C} ${C} ${C}\n${C} ${C} ${C} ${C} ${SSR}`,
  },
  {
    command: "!tomato 1",
    rule: "1 回だけ引く",
    random: [0.15 + BELOW],
    result: SR,
  },
  {
    command: "!tomato fes",
    rule: "フェスは SSレアが 6% に上がる",
    random: [0.06 + BELOW, 0.06 + ABOVE, 0.18 + BELOW, ...Array(6).fill(0.18 + ABOVE), 0.06 + ABOVE],
    result: `${SSR} ${SR} ${SR} ${C} ${C}\n${C} ${C} ${C} ${C} ${SR}`,
  },
  {
    command: "!tomato fes 10",
    rule: "フェスの確定枠でも SSレアは 6% で出る",
    random: [...Array(9).fill(0.18 + ABOVE), 0.06 + BELOW],
    result: `${C} ${C} ${C} ${C} ${C}\n${C} ${C} ${C} ${C} ${SSR}`,
  },
  {
    command: "!tomato fes 1",
    rule: "フェスを 1 回だけ引く",
    random: [0.06 + BELOW],
    result: SSR,
  },
];
for (const { command, rule, random, result } of draws) {
  test(`「${command}」でガシャを引くと、サーバーの絵文字で結果を返す（${rule}）`, async (t) => {
    t.mock.method(Math, "random", () => random.shift());
    const { call } = await userSays(command);
    assert.strictEqual(call.path, `/api/v10/channels/${TEXT_CHANNEL}/messages`);
    assert.strictEqual(call.body.content, result);
  });
}

test("「!tomato 3」のように 1 と 10 以外の回数を指定すると、指定し直すよう返す", async () => {
  const { call } = await userSays("!tomato 3");
  assert.strictEqual(call.body.content, "回数は1回か10回を指定してください。");
});

test("「!tomato help」で提供割合の埋め込みを返す", async () => {
  const { call } = await userSays("!tomato help");
  assert.deepStrictEqual(call.body.embeds, [
    {
      title: "プラチナトマトガシャ 提供割合",
      fields: [
        { name: "トマトガシャ", value: "SSレア: 3.000%\nSレア: 12.000%\nレア: 85.000%", inline: true },
        { name: "トマトSレア以上確定ガシャ", value: "SSレア: 3.000%\nSレア: 97.000%", inline: true },
        { name: "トマトフェスガシャ", value: "SSレア: 6.000%\nSレア: 12.000%\nレア: 82.000%", inline: true },
        { name: "トマトフェスSレア以上確定ガシャ", value: "SSレア: 6.000%\nSレア: 94.000%", inline: true },
      ],
    },
  ]);
});

test("「!genshin help」で原神祈願の提供割合の埋め込みを返す", async () => {
  const { call } = await userSays("!genshin help");
  assert.deepStrictEqual(call.body.embeds, [
    {
      title: "原神祈願 提供割合",
      fields: [
        { name: "基礎出現確率", value: "☆5: 0.600%\n☆4: 5.100%\n☆3: 94.300%", inline: true },
        { name: "☆4天井出現確率", value: "不明", inline: true },
        { name: "☆5天井出現確率", value: "☆5: 100.000%", inline: true },
        { name: "ピックアップ確率", value: "50.000%", inline: true },
      ],
    },
  ]);
});

test("「!genshin」には未実装と返す", async () => {
  const { call } = await userSays("!genshin");
  assert.strictEqual(call.body.content, "原神祈願は未実装です。");
});

test("サーバーで「!ping」に pong と返信する", async () => {
  const { sent, call } = await userSays("!ping");
  assert.strictEqual(call.path, `/api/v10/channels/${TEXT_CHANNEL}/messages`);
  assert.strictEqual(call.body.content, "pong");
  assert.strictEqual(call.body.message_reference.message_id, sent.id);
});

test("DM で「!ping」に pong と返信する", async () => {
  const { sent, call } = await userSays("!ping", { channel_id: DM_CHANNEL, channel_type: Discord.ChannelType.DM });
  assert.strictEqual(call.path, `/api/v10/channels/${DM_CHANNEL}/messages`);
  assert.strictEqual(call.body.content, "pong");
  assert.strictEqual(call.body.message_reference.message_id, sent.id);
});
