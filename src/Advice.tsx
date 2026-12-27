// Web addresses checked on the official sites on 27 December 2026.
const FORM_BACK = new Date('2027-01-04T12:00:00+11:00')

export default function Advice() {
  return (
    <section className="advice">
      <h2>What to do now if it looks like a scam</h2>
      <ul>
        <li>
          <strong>Don’t click.</strong> Don’t open links, reply, or call a number in the message.
        </li>
        <li>
          <strong>Contact the company yourself.</strong> Use its app, a bill, the back of your card, or a website you type in.
        </li>
        <li>
          <strong>Paid, or shared bank details?</strong> Call your bank straight away and ask them to stop the payment. You can also
          report it to police through <a href="https://www.cyber.gov.au/report">ReportCyber</a>.
        </li>
        <li>
          <strong>Report it to Scamwatch.</strong> Go to{' '}
          <a href="https://www.scamwatch.gov.au/report-a-scam">scamwatch.gov.au/report-a-scam</a>.
          {new Date() < FORM_BACK && ' The online form is closed until 4 January 2027. The page explains how to report by email until then.'}
        </li>
      </ul>
    </section>
  )
}
