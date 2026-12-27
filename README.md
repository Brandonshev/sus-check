# Sus Check

Paste a dodgy message or upload a screenshot. Sus Check highlights the exact warning signs, explains each one in plain words, and tells you what to do next.

**Try it:** https://sus-check.brandonshev.workers.dev (three example buttons, no login)

**Watch the demo (1:47):** https://youtu.be/S6i7Cz3U1e8

Built solo for ForgeHacks December 2026, AI + Cybersecurity track.

<img src="docs/result-phone.jpg" alt="A fake parcel text marked High risk, with three highlighted parts and an explanation open under one of them" width="320" />

## Who it's for

People who get a strange text or email and aren't sure about it, especially older people and teenagers. The advice is written for Australia.

## What it does

- Checks pasted text, or a PNG or JPG screenshot.
- Gives a risk level: High, Medium, or "No clear warning signs". It never says a message is safe.
- Highlights each suspicious part of the message. Tap one to see why it matters.
- Checks links in plain code for lookalike names, shorteners, odd endings and raw IP addresses. It never opens them.
- Shows next steps, plus what to do in Australia (your bank, ReportCyber, Scamwatch).

## How it works

```
Browser (React) ── text or screenshot ──> Cloudflare Worker
                                            1. checks size, type and requests per person
                                            2. screenshot only: AI copies out the words
                                            3. AI looks for warning signs, answers in JSON
                                            4. plain code checks the links
                                            5. plain code checks the AI's answer
Browser <── risk, highlights, next steps ───┘
```

We don't take the AI's answer on trust:

- **Every quote is checked.** If the quoted words aren't in the message, that warning is dropped ([quotes.ts](worker/quotes.ts)).
- **The message is treated as data.** It sits between random markers, and any instructions to the AI inside it are flagged as a warning sign.
- **Code can overrule the AI.** If the AI finds nothing but a link is imitating a known organisation, the risk goes up to Medium ([links.ts](worker/links.ts)).
- **Advice is filtered.** Steps that call a message safe, or that contain a web address or phone number, are removed ([analyse.ts](worker/analyse.ts)).

The AI is Gemma 4 26B on Cloudflare Workers AI. If that is busy, Qwen 3.8 27B on Groq can take over when a Groq key is set.

## Test results

All messages are made up. High and Medium both count as flagged.

| Run | AI model | Scams caught | False alarms |
|---|---|---|---|
| [1. First try](test/results/run-1.md) | Qwen 3.8 27B | 12 of 12 | 3 of 8 |
| [2. After fixing the instructions](test/results/run-2.md) | Qwen 3.8 27B | 12 of 12 | 0 of 8 |
| [3. Same messages, the model the site uses](test/results/run-3-cloudflare.md) | Gemma 4 26B | 12 of 12 | 0 of 8 |
| [4. 10 fresh messages](test/results/fresh-10-cloudflare.md) | Gemma 4 26B | 5 of 5 | 0 of 5 |

Run 1 wrongly flagged a real parcel update, a login code and a school payment reminder. The AI was treating ordinary wording, such as a due date, as suspicious. We changed its instructions to ask what the message wants you to do, and where that would send you.

Runs 2 and 3 use the messages we fixed the instructions with, so those scores are flattering. Run 4 is the fairer one, because those messages were never used to change anything.

## Limits

- 30 made-up messages is a small test. Real scams are messier, and it will miss some.
- The same AI helped write both the test messages and the tool. It has not been tested with real users.
- The scam links in the tests use reserved names such as `.example`, which may make them easier to spot.
- It can't tell who really sent a message. A copied, ordinary-looking message can get "No clear warning signs".
- The link check knows about 20 organisations.
- Screenshots were only tried with a few made-up ones, not scored.
- The free AI allowance is limited each day, so the site can be busy.

## Privacy

Sus Check doesn't store messages or screenshots, and logging is turned off. They are sent to an AI provider (Cloudflare, or Groq as a backup) to be checked, so remove private details first.

## Run it yourself

You need Node 24 and a free Cloudflare account.

```bash
npm install
npx wrangler login
npm run dev      # opens on http://localhost:8787
npm test         # link and quote checks, no AI needed
npm run eval -- my-run cloudflare   # the 20 messages, using the live AI
npm run deploy
```

To turn on the Groq backup, copy `.dev.vars.example` to `.dev.vars` and add a key, or run `npx wrangler secret put GROQ_API_KEY` for the live site.

## AI tools used

- **Claude Code (Claude Opus 5.6)** wrote most of the code, the design, the test messages and the first draft of this README, working from my brief and rules. It also made the demo video.
- **Gemma 4 26B** (Cloudflare Workers AI) and **Qwen 3.8 27B** (Groq) analyse the messages.
- **Deepgram Aura 2** (Cloudflare Workers AI) is the computer voice in the demo video.

Also uses React, Vite, TypeScript, and the Atkinson Hyperlegible font, which was designed for people with low vision.
