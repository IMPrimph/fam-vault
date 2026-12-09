/** Turn Supabase/network errors into something a family member can act on. */
export function friendlyError(err, fallback = 'Something went wrong. Try again.') {
  const message = err?.message || String(err || '')
  if (/duplicate key|unique constraint/i.test(message)) return 'That already exists.'
  if (/permission denied|row-level security|not authorized|JWT/i.test(message)) {
    return "You don't have permission to do that."
  }
  if (/fetch|network|load failed|timeout|offline/i.test(message)) {
    return 'Check your internet connection and try again.'
  }
  if (/file too large|payload too large/i.test(message)) return 'That file is too large. Try a smaller one.'
  return message || fallback
}
