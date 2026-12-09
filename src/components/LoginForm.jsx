import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { friendlyError } from '../utils/errors'

export default function LoginForm({ prefillEmail = '', lockEmail = false }) {
  const { signInWithEmail } = useAuth()
  const [email, setEmail] = useState(prefillEmail)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const { error } = await signInWithEmail(email)
    setLoading(false)
    if (error) setError(friendlyError(error))
    else setSent(true)
  }

  if (sent) {
    return (
      <div className="text-center py-4">
        <div className="w-12 h-12 rounded-full bg-emerald-50 flex items-center justify-center mx-auto mb-4">
          <svg className="w-6 h-6 text-emerald-700" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75" /></svg>
        </div>
        <h3 className="text-lg font-semibold text-text-primary mb-1">Check your email</h3>
        <p className="text-sm text-text-secondary">We sent a login link to <strong className="text-text-primary">{email}</strong></p>
        <p className="text-xs text-text-muted mt-4">
          Didn't get it? Check spam, or wait a minute. Magic links are rate-limited, so try again later if nothing arrives.
        </p>
        <button
          onClick={() => { setSent(false); setError('') }}
          className="mt-2 text-sm text-primary-600 hover:text-primary-700 font-medium"
        >
          Try again
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="email" className="block text-sm font-medium text-text-primary mb-1.5">
          Email address
        </label>
        <input
          id="email"
          type="email"
          required
          readOnly={lockEmail}
          value={email}
          onChange={e => setEmail(e.target.value)}
          placeholder="you@example.com"
          className={`w-full px-3.5 py-2.5 bg-surface border border-stone-300 rounded-xl text-base text-text-primary placeholder:text-text-muted focus:ring-2 focus:ring-primary-500/20 focus:border-primary-400 outline-none transition-all ${lockEmail ? 'bg-surface-muted cursor-not-allowed' : ''}`}
        />
        {lockEmail && (
          <p className="text-[11px] text-text-muted mt-1.5">This invite is tied to this email. Signing in with a different email will be rejected.</p>
        )}
      </div>
      {error && <p className="text-red-600 text-sm bg-red-50 px-3 py-2 rounded-lg">{error}</p>}
      <button
        type="submit"
        disabled={loading}
        className="w-full min-h-11 py-2.5 px-4 bg-gradient-to-r from-primary-600 to-primary-700 text-on-primary rounded-xl text-sm font-semibold hover:from-primary-700 hover:to-primary-800 disabled:opacity-50 transition-all shadow-md shadow-black/10 hover:shadow-lg hover:shadow-black/10 active:scale-[0.98]"
      >
        {loading ? 'Sending...' : 'Continue with Email'}
      </button>
    </form>
  )
}
