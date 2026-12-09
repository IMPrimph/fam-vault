import { useState } from 'react'
import Modal from './Modal'
import { friendlyError } from '../utils/errors'
import { useDialog } from '../context/DialogContext'

function descendantsOf(members, rootId) {
  const out = new Set()
  let frontier = [rootId]
  while (frontier.length) {
    const next = []
    for (const m of members) {
      if (m.parent_member_id && frontier.includes(m.parent_member_id) && !out.has(m.id)) {
        out.add(m.id)
        next.push(m.id)
      }
    }
    frontier = next
  }
  return out
}

export default function EditConnections({ member, members, onSubmit, onClose }) {
  const { confirm } = useDialog()
  const [name, setName] = useState(member.name || '')
  const [relationship, setRelationship] = useState(member.relationship || '')
  const [parentId, setParentId] = useState(member.parent_member_id || '')
  const [spouseId, setSpouseId] = useState(member.spouse_member_id || '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const descendants = descendantsOf(members, member.id)
  const parentOptions = members.filter(m =>
    m.id !== member.id &&
    !descendants.has(m.id) &&
    m.id !== member.spouse_member_id
  )
  const spouseOptions = members.filter(m => {
    if (m.id === member.id) return false
    if (m.id === member.parent_member_id) return false
    if (descendants.has(m.id)) return false
    // A sibling shares a recorded parent; keep that out of the spouse list.
    if (m.parent_member_id && m.parent_member_id === member.parent_member_id) return false
    return true
  })
  const currentSpouseName = member.spouse_member_id
    ? members.find(m => m.id === member.spouse_member_id)?.name
    : null

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (spouseId && spouseId === parentId) {
      setError('A person cannot be both parent and spouse.')
      return
    }
    const chosenSpouse = members.find(m => m.id === spouseId)
    if (chosenSpouse?.spouse_member_id && chosenSpouse.spouse_member_id !== member.id) {
      const current = members.find(m => m.id === chosenSpouse.spouse_member_id)
      const ok = await confirm({
        title: 'Replace spouse link?',
        message: `${chosenSpouse.name} is currently linked to ${current?.name || 'another member'}. Saving this will unlink them.`,
        confirmLabel: 'Replace link',
        destructive: true,
      })
      if (!ok) return
    }
    setSaving(true)
    try {
      await onSubmit(member.id, {
        name: name.trim(),
        relationship: relationship.trim(),
        parent_member_id: parentId || null,
        spouse_member_id: spouseId || null,
      })
      onClose()
    } catch (err) {
      setError(friendlyError(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal title="Edit member" description={member.name} onClose={onClose}>
      <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-5">
        <div>
          <label htmlFor="edit-member-name" className="block text-sm font-medium text-text-primary mb-1.5">Name</label>
          <input
            id="edit-member-name"
            type="text"
            required
            value={name}
            onChange={e => setName(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-surface border border-stone-300 rounded-xl text-base text-text-primary focus:ring-2 focus:ring-primary-500/20 focus:border-primary-400 outline-none transition-all"
          />
        </div>

        <div>
          <label htmlFor="edit-member-relationship" className="block text-sm font-medium text-text-primary mb-1.5">Relationship</label>
          <input
            id="edit-member-relationship"
            type="text"
            required
            value={relationship}
            onChange={e => setRelationship(e.target.value)}
            placeholder="e.g. Father, Sister, Uncle"
            className="w-full px-3.5 py-2.5 bg-surface border border-stone-300 rounded-xl text-base text-text-primary placeholder:text-text-muted focus:ring-2 focus:ring-primary-500/20 focus:border-primary-400 outline-none transition-all"
          />
        </div>

        <div>
          <label htmlFor="edit-member-parent" className="block text-sm font-medium text-text-primary mb-1.5">Parent</label>
          <select
            id="edit-member-parent"
            value={parentId}
            onChange={e => setParentId(e.target.value)}
            className="w-full px-3 py-2.5 bg-surface border border-stone-300 rounded-xl text-base text-text-primary focus:ring-2 focus:ring-primary-500/20 focus:border-primary-400 outline-none transition-all"
          >
            <option value="">None</option>
            {parentOptions.map(m => (
              <option key={m.id} value={m.id}>{m.name}{m.relationship ? ` (${m.relationship})` : ''}</option>
            ))}
          </select>
          <p className="text-xs text-text-muted mt-1.5">Pick one parent — if that parent has a spouse recorded, we draw both as co-parents automatically.</p>
        </div>

        <div>
          <label htmlFor="edit-member-spouse" className="block text-sm font-medium text-text-primary mb-1.5">Spouse</label>
          <select
            id="edit-member-spouse"
            value={spouseId}
            onChange={e => setSpouseId(e.target.value)}
            className="w-full px-3 py-2.5 bg-surface border border-stone-300 rounded-xl text-base text-text-primary focus:ring-2 focus:ring-primary-500/20 focus:border-primary-400 outline-none transition-all"
          >
            <option value="">None</option>
            {spouseOptions.map(m => (
              <option key={m.id} value={m.id}>{m.name}{m.relationship ? ` (${m.relationship})` : ''}</option>
            ))}
          </select>
          {currentSpouseName && spouseId && spouseId !== member.spouse_member_id && (
            <p className="text-xs text-amber-700 mt-1.5">Replacing current spouse ({currentSpouseName}) — the previous link will be cleared on both sides.</p>
          )}
        </div>

        {error && <p className="text-red-600 text-sm bg-red-50 px-3 py-2 rounded-lg">{error}</p>}

        <div className="flex gap-2 justify-end">
          <button
            type="button"
            onClick={onClose}
            className="min-h-11 px-4 rounded-xl text-sm font-medium text-text-secondary bg-surface border border-stone-300 hover:bg-surface-hover transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="min-h-11 px-5 bg-primary-600 text-on-primary rounded-xl text-sm font-semibold hover:bg-primary-700 disabled:opacity-50 transition-colors active:scale-[0.98]"
          >
            {saving ? 'Saving...' : 'Save changes'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
