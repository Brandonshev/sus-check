import type { Result } from '../shared/types.ts'
import Message from './Message.tsx'

const HEADING = { high: 'High risk', medium: 'Medium risk', none: 'No clear warning signs' }
export const SERIOUS = { high: 'Very serious', medium: 'Serious', low: 'Minor' }

export default function Results({ result }: { result: Result }) {
  const { message, risk, scamType, signs, nextSteps } = result
  return (
    <section className="results">
      <div className={`verdict ${risk}`}>
        <h2>{HEADING[risk]}</h2>
        {scamType && <p>Looks like: {scamType}</p>}
        {risk === 'none' && (
          <p>That does not mean you can trust it. Check another way, such as calling the company on a number you find yourself.</p>
        )}
      </div>

      <h3>The message</h3>
      {signs.length > 0 && <p className="hint">Tap a highlight to see why it matters.</p>}
      <Message key={message} message={message} signs={signs} />

      {signs.length > 0 && (
        <>
          <h3>Warning signs</h3>
          <ul className="signs">
            {signs.map((s) => (
              <li key={`${s.start}-${s.end}-${s.why}`}>
                <q className={s.severity}>{s.quote}</q>
                <p>{s.why}</p>
                <small>
                  {SERIOUS[s.severity]}
                  {s.source === 'link' && ', found by our link check'}
                </small>
              </li>
            ))}
          </ul>
        </>
      )}

      <h3>Next steps for this message</h3>
      <ol>
        {nextSteps.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ol>
    </section>
  )
}
