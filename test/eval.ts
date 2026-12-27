// Runs every test message through the real checker: node test/eval.ts <name-for-this-run>
// Calls the live AI, so it needs the key in .dev.vars. Free Groq limits make it take a few minutes.
import { mkdirSync, writeFileSync } from 'node:fs'
import { analyseText, TEXT_MODEL, UserError } from '../worker/analyse.ts'
import type { Result } from '../shared/types.ts'
import { MESSAGES } from './messages.ts'

process.loadEnvFile('.dev.vars')
const name = process.argv[2] ?? 'latest'
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

async function run(text: string): Promise<Result> {
  for (let tries = 0; ; tries++) {
    try {
      return await analyseText(process.env.GROQ_API_KEY!, text)
    } catch (e) {
      if (!(e instanceof UserError && e.status === 429) || tries === 12) throw e
      await wait(10_000)
    }
  }
}

const rows: string[] = []
let caught = 0
let falseAlarms = 0
let errors = 0
const full: unknown[] = []
for (const m of MESSAGES) {
  try {
    const r = await run(m.text)
    const flagged = r.risk !== 'none'
    if (m.scam && flagged) caught++
    if (!m.scam && flagged) falseAlarms++
    const verdict = m.scam === flagged ? 'Right' : m.scam ? 'MISSED' : 'FALSE ALARM'
    rows.push(`| ${m.id} | ${m.scam ? 'Scam' : 'Genuine'} | ${r.risk} | ${r.signs.length} | ${verdict} |`)
    full.push({ id: m.id, verdict, ...r })
  } catch (e) {
    errors++
    rows.push(`| ${m.id} | ${m.scam ? 'Scam' : 'Genuine'} | error | 0 | ERROR |`)
    full.push({ id: m.id, verdict: 'ERROR', error: String(e) })
  }
  console.log(rows.at(-1))
}

const scams = MESSAGES.filter((m) => m.scam).length
const summary = `Scams caught: ${caught}/${scams}. False alarms: ${falseAlarms}/${MESSAGES.length - scams}. Errors: ${errors}.`
console.log(summary)
mkdirSync('test/results', { recursive: true })
writeFileSync(
  `test/results/${name}.md`,
  `# Test run: ${name}\n\n${new Date().toISOString()}, model ${TEXT_MODEL}\n\n${summary}\n\nHigh and Medium both count as flagged.\n\n| Message | Truth | Risk given | Warning signs | Result |\n|---|---|---|---|---|\n${rows.join('\n')}\n`,
)
writeFileSync(`test/results/${name}.json`, JSON.stringify(full, null, 2))
