import { Link } from 'react-router-dom'
import usePageTitle from '../usePageTitle.js'

export default function NotFoundPage() {
  usePageTitle('Page not found')
  return (
    <div className="card">
      <h1>Page not found</h1>
      <p>There is nothing at this address.</p>
      <Link to="/" className="button">Back to events</Link>
    </div>
  )
}
