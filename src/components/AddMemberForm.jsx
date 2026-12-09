import { useState } from 'react'
import Modal from './Modal'
import { friendlyError } from '../utils/errors'
import { useDialog } from '../context/DialogContext'

const RELATIONSHIP_SUGGESTIONS = [
  'Father', 'Mother', 'Spouse', 'Son', 'Daughter', 'Brother',
  'Sister', 'Grandfather', 'Grandmother', 'Uncle', 'Aunt', 'Cousin',
]

export default function AddMemberForm({ members, onSubmit, onClose }) {
  const { confirm } = useDialog()
  const [name, setName] = useState('')
  const [relationship, setRelationship] = useState('')
  const [showAllRelationships, setShowAllRelationships] = useState(false)
  const [parentMemberId, setParentMemberId] = useState('')
  const [spouseMemberId, setSpouseMemberId] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (spouseMemberId && spouseMemberId === parentMemberId) {
      setError('A person cannot be both parent and spouse.')
      return
    }
    const chosenSpouse = members.find(m => m.id === spouseMemberId)
    if (chosenSpouse?.spouse_member_id) {
      const current = members.find(m => m.id === chosenSpouse.spouse_member_id)
      const ok = await confirm({
        title: 'Replace spouse link?',
        message: `${chosenSpouse.name} is currently linked to ${current?.name || 'another member'}. Saving this will unlink them.`,
        confirmLabel: 'Replace link',
        destructive: true,
      })
      if (!ok) return
    }
    setLoading(true)
    try {
      await onSubmit({ name, relationship, parentMemberId, spouseMemberId })
      onClose()
    } catch (err) {
      setError(friendlyError(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal title="Add Family Member" onClose={onClose}>
      <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-5">
          <div>
            <label htmlFor="add-name" className="block text-sm font-medium text-text-primary mb-1.5">Name</label>
            <input
              id="add-name"
              type="text" required value={name} onChange={e => setName(e.target.value)}
              placeholder="Full name"
              className="w-full px-3.5 py-2.5 bg-surface border border-stone-300 rounded-xl text-base text-text-primary placeholder:text-text-muted focus:ring-2 focus:ring-primary-500/20 focus:border-primary-400 outline-none transition-all"
            />
          </div>

          <div>
            <label htmlFor="add-relationship" className="block text-sm font-medium text-text-primary mb-1.5">Relationship</label>
            <div className="flex flex-wrap gap-1.5 mb-2.5">
              {(showAllRelationships ? RELATIONSHIP_SUGGESTIONS : RELATIONSHIP_SUGGESTIONS.slice(0, 6)).map(r => (
                <button
                  key={r} type="button" onClick={() => setRelationship(r)}
                  className={`min-h-11 px-3 text-sm rounded-lg font-medium transition-all ${
                    relationship === r
                      ? 'bg-primary-100 text-primary-700 ring-1 ring-primary-200'
                      : 'bg-stone-100 text-text-secondary hover:bg-stone-200'
                  }`}
                >
                  {r}
                </button>
              ))}
              {RELATIONSHIP_SUGGESTIONS.length > 6 && (
                <button
                  type="button"
                  onClick={() => setShowAllRelationships(v => !v)}
                  aria-expanded={showAllRelationships}
                  className="min-h-11 px-3 text-sm rounded-lg font-medium border border-stone-300 text-text-secondary hover:bg-surface-hover"
                >
                  {showAllRelationships ? 'Fewer' : 'More'}
                </button>
              )}
            </div>
            <input
              id="add-relationship"
              type="text" required value={relationship} onChange={e => setRelationship(e.target.value)}
              placeholder="Or type custom relationship"
              className="w-full px-3.5 py-2.5 bg-surface border border-stone-300 rounded-xl text-base text-text-primary placeholder:text-text-muted focus:ring-2 focus:ring-primary-500/20 focus:border-primary-400 outline-none transition-all"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="add-parent" className="block text-sm font-medium text-text-primary mb-1.5">Parent</label>
              <select
                id="add-parent"
                value={parentMemberId} onChange={e => setParentMemberId(e.target.value)}
                className="w-full px-3 py-2.5 bg-surface border border-stone-300 rounded-xl text-base text-text-primary focus:ring-2 focus:ring-primary-500/20 focus:border-primary-400 outline-none transition-all"
              >
                <option value="">None</option>
                {members.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="add-spouse" className="block text-sm font-medium text-text-primary mb-1.5">Spouse</label>
              <select
                id="add-spouse"
                value={spouseMemberId} onChange={e => setSpouseMemberId(e.target.value)}
                className="w-full px-3 py-2.5 bg-surface border border-stone-300 rounded-xl text-base text-text-primary focus:ring-2 focus:ring-primary-500/20 focus:border-primary-400 outline-none transition-all"
              >
                <option value="">None</option>
                {members.map(m => <option key={m.id} value={m.id}>{m.name}{m.spouse_member_id ? ' (will replace current link)' : ''}</option>)}
              </select>
            </div>
          </div>
          <p className="text-[11px] text-text-muted -mt-3">
            Pick one parent. If that parent has a spouse recorded, we'll draw both as co-parents automatically.
          </p>

          {error && <p className="text-red-600 text-sm bg-red-50 px-3 py-2 rounded-lg">{error}</p>}

          <button
            type="submit" disabled={loading}
            className="w-full min-h-11 py-2.5 px-4 bg-gradient-to-r from-primary-600 to-primary-700 text-on-primary rounded-xl text-sm font-semibold hover:from-primary-700 hover:to-primary-800 disabled:opacity-50 transition-all shadow-md shadow-black/10 active:scale-[0.98]"
          >
            {loading ? 'Adding...' : 'Add Member'}
          </button>
      </form>
    </Modal>
  )
}
