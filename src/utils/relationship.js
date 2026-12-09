/**
 * Relationship labels are stored per member, from the admin's point of view.
 * That breaks as soon as a second person signs in: Aarav's spouse sees Aarav
 * labelled "Self" and Aarav's father labelled "Father".
 *
 * Derive the common relationships from the tree links instead, and keep the
 * stored label only as a fallback. This covers self, spouse, parents, children,
 * siblings and parents-in-law — the relationships a family vault actually uses.
 */
export function getDisplayRelationship(member, me, members = []) {
  if (!member) return ''
  if (member.id === me?.id) return 'Self'
  if (!me) return member.relationship || 'Family'

  const meRow = members.find(m => m.id === me.id) || me
  const spouse = meRow.spouse_member_id
    ? members.find(m => m.id === meRow.spouse_member_id)
    : null

  if (member.id === meRow.spouse_member_id) return 'Spouse'

  if (member.id === meRow.parent_member_id) {
    if (member.relationship === 'Mother') return 'Mother'
    if (member.relationship === 'Father') return 'Father'
    return 'Parent'
  }

  if (member.parent_member_id === meRow.id) {
    if (member.relationship === 'Daughter') return 'Daughter'
    if (member.relationship === 'Son') return 'Son'
    return 'Child'
  }

  if (member.parent_member_id && member.parent_member_id === meRow.parent_member_id) {
    if (member.relationship === 'Sister') return 'Sister'
    if (member.relationship === 'Brother') return 'Brother'
    return 'Sibling'
  }

  if (spouse) {
    if (member.id === spouse.parent_member_id) {
      if (member.relationship === 'Mother') return 'Mother-in-law'
      if (member.relationship === 'Father') return 'Father-in-law'
      return 'Parent-in-law'
    }
    if (member.parent_member_id === spouse.id) {
      if (member.relationship === 'Daughter') return 'Daughter'
      if (member.relationship === 'Son') return 'Son'
      return 'Child'
    }
  }

  if (member.relationship === 'Self') return 'Family'
  return member.relationship || 'Family'
}
