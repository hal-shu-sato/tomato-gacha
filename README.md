日本語版は[こちら](https://github.com/hal-shu-sato/tomato-gacha/blob/main/README-JP.md)

# tomato-gacha

Tomato Gacha

# Requirement

- Node.js 12.18.4
- pnpm 11.22.0
- discord.js 12.3.1
- log4js 6.3.0

# Installation

## Set environment variables

Set the following environment variables.

- DISCORD_TOKEN: Token of the bot
- COMMAND_PREFIX: Command's prefix of the bot
- SERVER: Server ID where emojis are
- SSR: Emoji ID of SSR
- SR: Emoji ID of SR
- C: Emoji ID of C
- HEALTHCHECK_URL (optional): URL the bot requests every 5 minutes while it is connected to Discord, for a dead man's switch monitor such as Healthchecks.io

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

# Usage

## Batch (The easiest way)

If you use pnpm, run "start.bat"

## Bash (pnpm)

```bash
cd tomato-gacha
pnpm run start
```

## Bash (NPM)

```bash
cd tomato-gacha
npm run start
```

# Commands

- `/tomato` - Draw tomato gacha
- `/tomato fes` - Draw tomato fes gacha
- `/tomato help` - Check the percentage of tomato gacha offered

# Note

I don't test on Mac and Linux.

# Author

- [ato lash](https://github.com/hal-shu-sato)
- Homepage: http://halshusato.starfree.jp/
- Twitter: https://twitter.com/hal_shu_sato

# License

"Tomato Gacha" is under [MIT License](https://github.com/hal-shu-sato/tomato-gacha/blob/main/LICENSE).
