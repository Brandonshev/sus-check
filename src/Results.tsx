import type { Result } from '../shared/types.ts'

const HEADING = { high: 'High risk', medium: 'Medium risk', none: 'No clear warning signs' }
const SERIOUS = { high: 'Very serious', medium: 'Serious', low: 'Minor' }

export default function Results({ result }: { result: Result }) {
  return (
    <section className={`results ${result.risk}`}>
      <div className="verdict">
        <h2>{HEADING[result.risk]}</h2>
        {result.scamType && <p>Looks like: {result.scamType}</p>}
        {result.risk === 'none' && (
          <p>That does not mean you can trust it. Check another way, such as calling the company on a number you find yourself.</p>
        )}
      </div>
      {result.signs.length > 0 && (
        <>
          <h3>Warning signs</h3>
          <ul className="signs">
            {result.signs.map((s, i) => (
              <li key={i} className={s.severity}>
                <q>{s.quote}</q>
                <p>{s.why}</p>
                <small>{SERIOUS[s.severity]}</small>
              </li>
            ))}
          </ul>
        </>
      )}
      <h3>Next steps</h3>
      <ol>
        {result.nextSteps.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ol>
    </section>
  )
}
