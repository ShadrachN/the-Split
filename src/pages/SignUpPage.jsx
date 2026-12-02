import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { createAccount, emailTaken } from '../accounts.js'
import usePageTitle from '../usePageTitle.js'

// Letters (any language), spaces, apostrophes, hyphens and periods. Must start with a letter.
const NAME_PATTERN = /^\p{L}[\p{L} .'-]*$/u
// Something@something.something, with no spaces
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Optional sign up. Creates an account on this device so your results stay separate.
export default function SignUpPage({ onSignIn }) {
  usePageTitle('Sign up')
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  const fieldRefs = { name: useRef(null), email: useRef(null), password: useRef(null), confirm: useRef(null) }

  async function handleSubmit(e) {
    e.preventDefault()
    const cleanName = name.trim().replace(/\s+/g, ' ')

    // Check each field and collect any problems
    const newErrors = {}
    if (cleanName === '') newErrors.name = 'Enter your name.'
    else if (cleanName.length < 2) newErrors.name = 'Your name needs at least 2 letters.'
    else if (cleanName.length > 40) newErrors.name = 'Keep your name under 40 characters.'
    else if (!NAME_PATTERN.test(cleanName)) newErrors.name = 'Use letters only, plus spaces, hyphens or apostrophes.'

    if (email.trim() === '') newErrors.email = 'Enter your email address.'
    else if (!EMAIL_PATTERN.test(email.trim())) newErrors.email = 'Enter an email address like name@example.com.'
    else if (emailTaken(email)) newErrors.email = 'An account with this email already exists. Sign in instead.'

    if (password === '') newErrors.password = 'Create a password.'
    else if (password.length < 8) newErrors.password = 'Your password needs at least 8 characters.'
    else if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
      newErrors.password = 'Your password needs at least one letter and one number.'
    }

    if (confirm === '') newErrors.confirm = 'Type your password again.'
    else if (confirm !== password) newErrors.confirm = 'The passwords do not match.'

    // If something is wrong, show the errors, jump to the first one and stop here
    const problemFields = Object.keys(newErrors)
    if (problemFields.length > 0) {
      setErrors(newErrors)
      fieldRefs[problemFields[0]].current.focus()
      return
    }

    setErrors({})
    setSaving(true)
    try {
      const user = await createAccount(cleanName, email, password)
      onSignIn(user)
      navigate('/')
    } catch (err) {
      setErrors({ form: err.message })
      setSaving(false)
    }
  }

  // Extra attributes so screen readers read the hint and error with the field
  function describe(name, hasHint) {
    const ids = []
    if (hasHint) ids.push(`${name}-hint`)
    if (errors[name]) ids.push(`${name}-error`)
    return {
      'aria-describedby': ids.length ? ids.join(' ') : undefined,
      'aria-invalid': errors[name] ? true : undefined,
    }
  }

  return (
    <div className="narrow">
      <h1>Sign up</h1>
      <p>
        Create an account to keep your results separate from anyone else who uses Splits on this
        device. Signing up is optional. You can keep using Splits as a guest.
      </p>

      <form className="card" onSubmit={handleSubmit} noValidate>
        {errors.form && <p className="error" role="alert">Error: {errors.form}</p>}

        <label htmlFor="name">Your name</label>
        <p className="hint" id="name-hint">First and last, like Jordan Ellis</p>
        <input id="name" type="text" autoComplete="name" value={name} ref={fieldRefs.name}
          onChange={(e) => setName(e.target.value)} {...describe('name', true)} />
        {errors.name && <p className="error" id="name-error">Error: {errors.name}</p>}

        <label htmlFor="email">Email</label>
        <input id="email" type="email" autoComplete="email" value={email} ref={fieldRefs.email}
          onChange={(e) => setEmail(e.target.value)} {...describe('email', false)} />
        {errors.email && <p className="error" id="email-error">Error: {errors.email}</p>}

        <label htmlFor="password">Password</label>
        <p className="hint" id="password-hint">At least 8 characters, with a letter and a number</p>
        <input id="password" type="password" autoComplete="new-password" value={password} ref={fieldRefs.password}
          onChange={(e) => setPassword(e.target.value)} {...describe('password', true)} />
        {errors.password && <p className="error" id="password-error">Error: {errors.password}</p>}

        <label htmlFor="confirm">Confirm password</label>
        <input id="confirm" type="password" autoComplete="new-password" value={confirm} ref={fieldRefs.confirm}
          onChange={(e) => setConfirm(e.target.value)} {...describe('confirm', false)} />
        {errors.confirm && <p className="error" id="confirm-error">Error: {errors.confirm}</p>}

        <div className="button-row">
          <button type="submit" className="button" disabled={saving}>
            {saving ? 'Creating account…' : 'Create account'}
          </button>
          <Link to="/" className="button secondary">Continue as guest</Link>
        </div>
      </form>

      <p>Already have an account? <Link to="/sign-in">Sign in</Link></p>
      <p className="hint">
        Your account is saved in this browser only, so it won't work on another device. Splits
        doesn't send your email or password anywhere.
      </p>
    </div>
  )
}
