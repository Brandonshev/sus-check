import { type FormEvent, useState } from 'react'
import { version } from '../package.json'
import { MAX_CHARS, type Result } from '../shared/types.ts'
import { EXAMPLES } from './examples.ts'
import Results from './Results.tsx'

export default function App() {
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState<Result | null>(null)

  async function check(body: { text: string }) {
    setBusy(true)
    setError('')
    setResult(null)
    try {
      const res = await fetch('/api/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const data = (await res.json()) as Result & { error: string }
      if (res.ok) setResult(data)
      else setError(data.error)
    } catch {
      setError('We could not reach the checker. Check your internet connection, then try again.')
    }
    setBusy(false)
  }

  function submit(e: FormEvent) {
    e.preventDefault()
    if (text.trim()) check({ text })
    else setError('Paste a message first.')
  }

  return (
    <>
      <header>
        <h1>Sus Check</h1>
        <p>Got a message that seems off? See the exact warning signs, and what to do next.</p>
      </header>
      <main>
        <form onSubmit={submit}>
          <label htmlFor="message">Paste the message</label>
          <textarea id="message" rows={6} maxLength={MAX_CHARS} value={text} onChange={(e) => setText(e.target.value)} />
          <button className="primary" disabled={busy}>
            {busy ? 'Checking' : 'Check message'}
          </button>
          <div className="examples">
            <span>Or try an example:</span>
            {EXAMPLES.map((x) => (
              <button
                type="button"
                key={x.label}
                disabled={busy}
                onClick={() => {
                  setText(x.text)
                  check({ text: x.text })
                }}
              >
                {x.label}
              </button>
            ))}
          </div>
          <p className="privacy">
            We don’t store your message. It is sent to an AI provider (Groq) to be checked. Remove names, account numbers and other
            private details first.
          </p>
        </form>
        <div aria-live="polite">
          {error && <p className="error">{error}</p>}
          {result && <Results result={result} />}
        </div>
      </main>
      <footer>Sus Check v{version}. It can make mistakes, so always check another way.</footer>
    </>
  )
}
