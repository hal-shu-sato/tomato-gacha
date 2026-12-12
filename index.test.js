const assert = require("node:assert");
const test = require("node:test");
const Discord = require("discord.js");
const genshin = require("./modules/genshin");
const tomato = require("./modules/tomato");

test("ログインせずに Client を組み立て、メッセージのハンドラを登録できる", async () => {
  const client = require("./index");
  try {
    assert.ok(client instanceof Discord.Client);
    assert.ok(client.listenerCount(Discord.Events.MessageCreate) > 0);
  } finally {
    await client.destroy();
  }
});

test("ヘルプの埋め込みを組み立てられる", () => {
  for (const mod of [tomato, genshin]) {
    assert.ok(mod.help(Discord).toJSON().fields.length > 0);
  }
});
