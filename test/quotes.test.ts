import assert from 'node:assert/strict'
import { test } from 'node:test'
import { tidy } from '../worker/analyse.ts'
import { findQuote } from '../worker/quotes.ts'

const msg = 'Your  parcel\nis on hold.\nDon’t wait, PAY NOW'

test('finds quotes despite case, spacing and curly quotes', () => {
  const at = findQuote(msg, "parcel is on hold. don't wait")!
  assert.equal(msg.slice(at.start, at.end), 'parcel\nis on hold.\nDon’t wait')
})

test('rejects made-up, joined and empty quotes', () => {
  for (const q of ['send gift cards', 'parcel ... PAY NOW', '', ' ']) assert.equal(findQuote(msg, q), null)
})

test('drops invented quotes, and steps that claim safety or give contact details', () => {
  const r = tidy(msg, {
    risk: 'high',
    scam_type: 'Fake parcel',
    signs: [
      { quote: 'send gift cards', why: 'x', severity: 'high' },
      { quote: 'pay now', why: 'Pressure', severity: 'medium' },
    ],
    next_steps: ['This message is safe.', 'Call 13 11 14 99', 'Visit help.com'],
  })
  assert.deepEqual(r.signs.map((s) => s.quote), ['PAY NOW'])
  assert.equal(r.nextSteps.length, 2)
  assert.doesNotMatch(r.nextSteps.join(), /safe|help\.com|13 11/)
})
