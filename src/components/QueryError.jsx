/**
 * One visible failure state for every data query.
 *
 * Before this, a failed fetch looked exactly like an empty vault: "No IDs yet",
 * "No family members yet", "Nothing matches that". The user had no way to tell
 * a network problem from a genuinely empty family.
 */
export default function QueryError({ title = "Couldn't load this", error, onRetry, compact = false }) {
  const message = /fetch|network|load failed|timeout/i.test(error?.message || '')
    ? 'Check your internet connection and try again.'
    : 'Something went wrong. Try again in a moment.'

  return (
    <div
      role="alert"
      className={`flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 text-red-700 ${
        compact ? 'px-4 py-3' : 'p-4'
      }`}
    >
      <svg className="w-5 h-5 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" />
      </svg>
      <div className="min-w-0 flex-1">
        <p className="font-medium text-sm">{title}</p>
        <p className="text-sm text-red-600 mt-0.5">{message}</p>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="shrink-0 min-h-11 px-4 rounded-xl bg-surface-card border border-red-200 text-red-700 text-sm font-semibold hover:bg-red-100 transition-colors"
        >
          Try again
        </button>
      )}
    </div>
  )
}
