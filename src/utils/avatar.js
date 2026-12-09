const GRADIENTS = [
  'from-violet-700 to-purple-800',
  'from-blue-700 to-indigo-800',
  'from-emerald-700 to-teal-800',
  'from-amber-700 to-orange-800',
  'from-pink-700 to-rose-800',
  'from-orange-700 to-red-800',
  'from-sky-700 to-blue-800',
  'from-lime-700 to-emerald-800',
  'from-red-700 to-rose-800',
  'from-indigo-700 to-violet-800',
]

export function getAvatarGradient(name) {
  const safe = name || ''
  let hash = 0
  for (let i = 0; i < safe.length; i++) {
    hash = safe.charCodeAt(i) + ((hash << 5) - hash)
  }
  return GRADIENTS[Math.abs(hash) % GRADIENTS.length]
}

export function getInitials(name) {
  return (name || '')
    .split(' ')
    .map(n => n[0])
    .filter(Boolean)
    .join('')
    .toUpperCase()
    .slice(0, 2) || '?'
}
