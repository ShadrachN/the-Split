import { Link } from 'react-router-dom'
import { events, getPR, formatMark } from '../data.js'
import usePageTitle from '../usePageTitle.js'

// First screen: pick an event.
export default function HomePage({ results, user }) {
  usePageTitle('Events')
  return (
    <div>
      <h1>{user ? `${user.name.split(' ')[0]}'s outdoor season 2026` : 'Outdoor season 2026'}</h1>
      <p>Pick an event to see your personal record and log a new result.</p>
      {!user && (
        <p className="hint">
          You're using Splits as a guest. <Link to="/sign-up">Sign up</Link> or{' '}
          <Link to="/sign-in">sign in</Link> to keep your results separate from anyone else on this device.
        </p>
      )}

      <div className="event-grid">
        {events.map((event) => {
          const eventResults = results.filter((r) => r.eventId === event.id)
          const pr = getPR(event, eventResults)

          return (
            <div className="card" key={event.id}>
              <h2>
                <Link to={`/events/${event.id}`}>{event.name}</Link>
              </h2>
              <p>{pr ? 'PR ' + formatMark(event, pr.value) : 'No results yet'}</p>
            </div>
          )
        })}
      </div>
    </div>
  )
}
