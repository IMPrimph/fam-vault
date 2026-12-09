const NODE_WIDTH = 208
const NODE_HEIGHT = 80
const H_GAP = 60
const SPOUSE_GAP = 20
const V_GAP = 120

/**
 * Lay out a family tree as couples, not individuals.
 *
 * The previous version assigned a generation to every member with no parent,
 * then tried to pair spouses within that generation. That put a spouse who had
 * no parents of her own (Priya) on the parents' row, while her husband and
 * children shared the next row. Treating a married couple as one unit fixes the
 * generation, the spouse edge and the parent edges at the same time.
 */
export function buildTreeLayout(members) {
  if (!members.length) return { nodes: [], edges: [] }

  const byId = Object.fromEntries(members.map(m => [m.id, m]))
  const memberIndex = new Map(members.map((m, i) => [m.id, i]))

  // Union-find over spouse links.
  const parent = new Map(members.map(m => [m.id, m.id]))
  const find = (id) => {
    let root = id
    while (parent.get(root) !== root) root = parent.get(root)
    while (parent.get(id) !== root) {
      const next = parent.get(id)
      parent.set(id, root)
      id = next
    }
    return root
  }
  const union = (a, b) => {
    const ra = find(a)
    const rb = find(b)
    if (ra !== rb) parent.set(ra, rb)
  }
  for (const m of members) {
    if (m.spouse_member_id && byId[m.spouse_member_id]) union(m.id, m.spouse_member_id)
  }

  // Build couple units.
  const units = new Map()
  for (const m of members) {
    const root = find(m.id)
    if (!units.has(root)) {
      units.set(root, { id: root, members: [], parents: new Set(), children: new Set() })
    }
    units.get(root).members.push(m)
  }
  for (const m of members) {
    if (!m.parent_member_id || !byId[m.parent_member_id]) continue
    const childUnit = find(m.id)
    const parentUnit = find(m.parent_member_id)
    if (childUnit === parentUnit) continue
    units.get(childUnit).parents.add(parentUnit)
    units.get(parentUnit).children.add(childUnit)
  }

  // Generation by topological walk. Units in a cycle fall back to row 0.
  const gen = new Map()
  const indegree = new Map()
  for (const unit of units.values()) indegree.set(unit.id, unit.parents.size)
  const queue = []
  for (const unit of units.values()) {
    if (indegree.get(unit.id) === 0) {
      gen.set(unit.id, 0)
      queue.push(unit.id)
    }
  }
  while (queue.length) {
    const id = queue.shift()
    const unit = units.get(id)
    for (const childId of unit.children) {
      gen.set(childId, Math.max(gen.get(childId) ?? 0, gen.get(id) + 1))
      indegree.set(childId, indegree.get(childId) - 1)
      if (indegree.get(childId) === 0) queue.push(childId)
    }
  }
  for (const unit of units.values()) {
    if (!gen.has(unit.id)) gen.set(unit.id, 0)
  }

  // Order units inside a generation by their first member, so the layout is
  // stable across refetches and follows the family list the user sees.
  const rows = new Map()
  for (const unit of units.values()) {
    const g = gen.get(unit.id)
    if (!rows.has(g)) rows.set(g, [])
    rows.get(g).push(unit)
  }
  for (const row of rows.values()) {
    row.sort((a, b) =>
      Math.min(...a.members.map(m => memberIndex.get(m.id))) -
      Math.min(...b.members.map(m => memberIndex.get(m.id)))
    )
  }

  const nodes = []
  const edges = []
  let y = 0
  for (const g of [...rows.keys()].sort((a, b) => a - b)) {
    const row = rows.get(g)
    let totalWidth = 0
    for (const unit of row) {
      totalWidth += unit.members.length * NODE_WIDTH + (unit.members.length - 1) * SPOUSE_GAP
    }
    totalWidth += (row.length - 1) * H_GAP

    let x = -totalWidth / 2
    for (const unit of row) {
      for (let i = 0; i < unit.members.length; i++) {
        const m = unit.members[i]
        nodes.push({
          id: m.id,
          type: 'memberNode',
          position: { x, y },
          data: { member: m, docCount: m.documents?.length || 0 },
        })
        if (i > 0) {
          edges.push({
            id: `spouse-${unit.members[0].id}-${m.id}`,
            source: unit.members[0].id,
            target: m.id,
            type: 'straight',
            style: { stroke: '#f59e0b', strokeDasharray: '5,5' },
          })
        }
        x += NODE_WIDTH + SPOUSE_GAP
      }
      x += H_GAP - SPOUSE_GAP
    }
    y += NODE_HEIGHT + V_GAP
  }

  // Parent-child edges. If the recorded parent has a spouse, draw a second
  // inferred edge from that spouse so co-parents read as co-parents (faded).
  for (const m of members) {
    if (!m.parent_member_id || !byId[m.parent_member_id]) continue
    edges.push({
      id: `parent-${m.parent_member_id}-${m.id}`,
      source: m.parent_member_id,
      target: m.id,
      type: 'smoothstep',
      style: { stroke: '#6b7280' },
    })
    const recorded = byId[m.parent_member_id]
    if (recorded.spouse_member_id && byId[recorded.spouse_member_id]) {
      edges.push({
        id: `coparent-${recorded.spouse_member_id}-${m.id}`,
        source: recorded.spouse_member_id,
        target: m.id,
        type: 'smoothstep',
        style: { stroke: '#9ca3af', strokeDasharray: '4,3', opacity: 0.6 },
      })
    }
  }

  return { nodes, edges }
}
