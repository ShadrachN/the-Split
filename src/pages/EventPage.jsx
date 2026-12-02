import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useParams } from 'react-router-dom'
import { events, getEvent, getPR, formatMark } from '../data.js'
import BibCard from '../components/BibCard.jsx'
import ProgressChart from '../components/ProgressChart.jsx'
import ResultsList from '../components/ResultsList.jsx'
import MeetWeather from '../components/MeetWeather.jsx'
import usePageTitle from '../usePageTitle.js'
import NotFoundPage from './NotFoundPage.jsx'

// Shows one event: the PR, a chart and every result.
export default function EventPage({ results, deleteResult, restoreResult }) {
  const { eventId } = useParams()
  const event = getEvent(eventId)
  usePageTitle(event ? event.name : 'Page not found')

  // The result that was just deleted, so it can be put back with "Undo"
  const [deleted, setDeleted] = useState(null)
  const undoRef = useRef(null)

  // Forget the undo when switching to another event
  useEffect(() => setDeleted(null), [eventId])

  // Move keyboard focus to "Undo" so keyboard and screen reader users don't get lost
  useEffect(() => {
    if (deleted && undoRef.current) undoRef.current.focus()
  }, [deleted])

  function handleDelete(result) {
    deleteResult(result.id)
    setDeleted(result)
  }

  function handleUndo() {
    restoreResult(deleted)
    setDeleted(null)
  }
  if (!event) return <NotFoundPage />

  const eventResults = results.filter((r) => r.eventId === event.id)
  const pr = getPR(event, eventResults)

  return (
    <div>
      {/* Tabs to jump between events */}
      <nav className="tabs">
        {events.map((e) => (
          <NavLink key={e.id} to={`/events/${e.id}`} end className="tab">
            {e.name}
          </NavLink>
        ))}
      </nav>

      <div className="title-row">
        <h1>{event.name}</h1>
        <Link to={`/events/${event.id}/log`} className="button">Log a result</Link>
      </div>

      {deleted && (
        <div className="notice" role="status">
          <p>
            Deleted {formatMark(event, deleted.value)} from {deleted.meet}.
          </p>
          <button type="button" className="button secondary small" ref={undoRef} onClick={handleUndo}>
            Undo
          </button>
        </div>
      )}

      {eventResults.length === 0 ? (
        <div className="card">
          <h2>No results yet</h2>
          <p>Log your first {event.name} mark and it will become your personal record.</p>
        </div>
      ) : (
        <>
          <div className="event-top">
            <div>
              <BibCard event={event} result={pr} label="Personal record" />
              {pr.city && (
                <MeetWeather city={pr.city} date={pr.date} windLimited={event.windLimited} />
              )}
            </div>
            <div className="card">
              <h2>Season progress</h2>
              <ProgressChart event={event} results={eventResults} prId={pr.id} />
            </div>
          </div>
          <div className="card">
            <h2>Results</h2>
            <ResultsList event={event} results={eventResults} prId={pr.id} onDelete={handleDelete} />
          </div>
        </>
      )}
    </div>
  )
}
