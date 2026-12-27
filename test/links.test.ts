import assert from 'node:assert/strict'
import { test } from 'node:test'
import { checkLinks } from '../worker/links.ts'

const flagged = (s: string) => checkLinks(s).map((x) => x.quote)

test('flags lookalikes, shorteners, odd endings, raw IPs and @ tricks', () => {
  for (const link of [
    'https://auspost-redelivery.example/pay',
    'http://paypa1.example',
    'c0mmbank.example/login',
    'https://my.gov.au.refund.example/mygov',
    'https://westpacc.example',
    'https://mygov-refund[.]example',
    'bit.ly/abc',
    'hxxps://parcel-fee[.]top/x',
    'http://203.0.113.9/login',
    '203.0.113.9/login',
    'https://my.gov.au@203.0.113.9/',
    'HTTPS://AUSPOST-FEE.EXAMPLE/PAY',
  ])
    assert.deepEqual(flagged(`Tap ${link}. Thanks`), [link], link)
})

test('checks the domain of an email address', () => {
  assert.equal(checkLinks('Email help@auspost-claims.example now').length, 1)
})

test('leaves official and ordinary addresses alone', () => {
  for (const s of [
    'https://auspost.com.au/track',
    'Visit https://www.commbank.com.au.',
    'my.gov.au',
    'https://wattle-dental.example/book',
    'See you at 10.30am. Pineapple is $3.50 e.g. fresh',
    'Paid.Click here',
    'version 1.2.3.4',
  ])
    assert.deepEqual(flagged(s), [], s)
})
