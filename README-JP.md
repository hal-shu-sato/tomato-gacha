Engilsh version is [here](https://github.com/hal-shu-sato/tomato-gacha/blob/main/README.md).

# tomato-gacha

トマトガシャ

# 必要環境&ライブラリ

- Node.js 12.18.4
- pnpm 11.22.0
- discord.js 12.3.1
- log4js 6.3.0

# 導入

## 環境変数の設定

以下の環境変数を設定してください。

- DISCORD_TOKEN：BOT のトークン
- COMMAND_PREFIX：BOT のコマンドのプレフィックス
- SERVER：絵文字のあるサーバー ID
- SSR：SSR の絵文字 ID
- SR：SR の絵文字 ID
- C：C の絵文字 ID
- HEALTHCHECK_URL（任意）：Discord につながっている間、5 分ごとに叩く死活監視の URL（Healthchecks.io など、便りが途絶えたら知らせるサービス）

## pnpm

```bash
git clone https://github.com/hal-shu-sato/tomato-gacha.git
cd tomato-gacha
pnpm install
```

## NPM

```bash
git clone https://github.com/hal-shu-sato/tomato-gacha.git
npm install
```

# 使い方

## バッチ (簡単)

pnpm を使用している場合、「start.bat」を起動してください。

## ターミナル (pnpm)

```bash
cd tomato-gacha
pnpm run start
```

## ターミナル (NPM)

```bash
cd tomato-gacha
npm run start
```

# コマンド

- `/tomato` - トマトガシャを引く。
- `/tomato fes` - トマトフェスガシャを引く。
- `/tomato help` - トマトガシャの提供割合を確認する。

# メモ

Mac と Linux の環境下ではテストをしていません。

# 開発者

- [ato lash](https://github.com/hal-shu-sato)
- ホームページ: http://halshusato.starfree.jp/
- Twitter: https://twitter.com/hal_shu_sato

# ライセンス

「トマトガシャ」のライセンスは、[MIT License](https://github.com/hal-shu-sato/tomato-gacha/blob/main/LICENSE)です。
