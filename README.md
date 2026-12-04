# 红烧肉 · Red-Braised Pork Belly, cooked by Kimi

Day 4 of [Advent of AI Slop](https://advent-of-slop.quesma.com), "Cooking a dish".

Kimi — a Chinese AI model from Moonshot AI (月之暗面) — cooks a traditional Chinese classic, step by step, for an
English-speaking audience, with the Chinese text alongside: seven steps from choosing the pork belly (选肉) to
reducing the glaze (收汁), the three regional schools of hongshao rou, and the kitchen wisdom that makes it
肥而不腻, rich yet never greasy.

And because reading about caramel is not the same as burning it: a 炒糖色 mini-game where you hold the flame and
judge the amber window yourself, a chopstick companion that trails your mouse, speaker buttons that pronounce the
Chinese, a synthesized wok sizzle, 福 confetti when you win, and a 红烧肉大师 certificate, stamped with the Kimi
seal, to download and frame.

Live: https://jakozaur.github.io/advent-of-slop-04-cooking-a-dish/

## Sources

- The recipe is the classic home-style method for 红烧肉 (blanch, caramelize rock sugar 炒糖色, sear, season with
  the two soy sauces, braise, reduce) — common knowledge of the Chinese home kitchen, no single source.
- Fonts: [Noto Serif SC](https://fonts.google.com/noto/specimen/Noto+Serif+SC) and
  [Ma Shan Zheng](https://fonts.google.com/specimen/Ma+Shan+Zheng), Google Fonts.
- The bowl, the steam, the 福 diamond and the Kimi seal are hand-drawn inline SVG. No images, no frameworks.
- All sounds are synthesized with WebAudio; the certificate is drawn on `<canvas>` at runtime. Nothing is fetched.

## How it was made

- Model: Kimi K3 (Moonshot AI 月之暗面) — one orchestrating agent plus three parallel subagents, each building one
  module: `src/caramel.ts` (the mini-game), `src/fun.ts` (chopsticks, speech, sound, confetti) and
  `src/certificate.ts` (the certificate). The orchestrator wired the contracts, then verified the result by playing
  the game and stamping a certificate in a headless browser.
- Agent: Kimi, running in T3 Code through the Cursor harness.
- Tokens: not recorded. The agent had no counter to read.
- One prompt from a human, dictated by voice, then "make it more fun". No hand edits.

## Commands

```sh
pnpm install
pnpm dev      # http://localhost:5173/
pnpm build
```
