// Runs the test messages through the real checker with one AI provider:
//   node test/eval.ts <name-for-this-run> <cloudflare|groq> [fresh]
// Cloudflare needs you to be logged in to wrangler. Groq needs a key in .dev.vars.
import { mkdirSync, writeFileSync } from 'node:fs'
import { getPlatformProxy } from 'wrangler'
import { analyseText, askCloudflare, askGroq, CLOUDFLARE_MODEL, GROQ_MODEL } from '../worker/analyse.ts'
import type { Result } from '../shared/types.ts'
import { FRESH, MESSAGES as MAIN } from './messages.ts'

const [name = 'latest', provider = 'cloudflare', set] = process.argv.slice(2)
const MESSAGES = set === 'fresh' ? FRESH : MAIN
const { env, dispose } = await getPlatformProxy<{ AI: Ai; GROQ_API_KEY: string }>()
const ask = provider === 'groq' ? askGroq(env.GROQ_API_KEY) : askCloudflare(env.AI)
const MODEL = provider === 'groq' ? GROQ_MODEL : CLOUDFLARE_MODEL
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

async function run(text: string): Promise<Result> {
  for (let tries = 0; ; tries++) {
    try {
      return await analyseText(ask, text)
    } catch (e) {
      if (!String(e).includes('429') || tries === 30) throw e
      await wait(5_000)
    }
  }
}

type Row = { id: string; scam: boolean; verdict: string; result?: Result; error?: string }
const done: Row[] = []

async function check(m: (typeof MESSAGES)[number]): Promise<Row> {
  try {
    const result = await run(m.text)
    const flagged = result.risk !== 'none'
    return { id: m.id, scam: m.scam, result, verdict: m.scam === flagged ? 'Right' : m.scam ? 'MISSED' : 'FALSE ALARM' }
  } catch (e) {
    return { id: m.id, scam: m.scam, verdict: 'ERROR', error: String(e) }
  }
}

// Four at a time. Groq's per-minute limit is what sets the real speed.
const queue = [...MESSAGES]
await Promise.all(
  Array.from({ length: 4 }, async () => {
    for (let m = queue.shift(); m; m = queue.shift()) {
      const row = await check(m)
      done.push(row)
      console.log(row.id, row.result?.risk ?? row.error, row.verdict)
    }
  }),
)
done.sort((a, b) => MESSAGES.findIndex((m) => m.id === a.id) - MESSAGES.findIndex((m) => m.id === b.id))

const count = (verdict: string) => done.filter((d) => d.verdict === verdict).length
const caught = done.filter((d) => d.scam && d.verdict === 'Right').length
const rows = done.map(
  (d) => `| ${d.id} | ${d.scam ? 'Scam' : 'Genuine'} | ${d.result?.risk ?? 'error'} | ${d.result?.signs.length ?? 0} | ${d.verdict} |`,
)
const scams = MESSAGES.filter((m) => m.scam).length
const summary = `Scams caught: ${caught}/${scams}. False alarms: ${count('FALSE ALARM')}/${MESSAGES.length - scams}. Errors: ${count('ERROR')}.`
console.log(summary)
mkdirSync('test/results', { recursive: true })
writeFileSync(
  `test/results/${name}.md`,
  `# Test run: ${name}\n\n${new Date().toISOString()}, model ${MODEL}\n\n${summary}\n\nHigh and Medium both count as flagged.\n\n| Message | Truth | Risk given | Warning signs | Result |\n|---|---|---|---|---|\n${rows.join('\n')}\n`,
)
writeFileSync(`test/results/${name}.json`, JSON.stringify(done, null, 2))
await dispose()
