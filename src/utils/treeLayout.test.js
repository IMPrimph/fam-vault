import { describe, it, expect } from 'vitest'
import { buildTreeLayout } from './treeLayout'

const members = [
  { id: 'aarav', name: 'Aarav', relationship: 'Self', parent_member_id: 'suresh', spouse_member_id: 'priya' },
  { id: 'suresh', name: 'Suresh', relationship: 'Father', spouse_member_id: 'lakshmi' },
  { id: 'lakshmi', name: 'Lakshmi', relationship: 'Mother', spouse_member_id: 'suresh' },
  { id: 'priya', name: 'Priya', relationship: 'Spouse', spouse_member_id: 'aarav' },
  { id: 'rohan', name: 'Rohan', relationship: 'Son', parent_member_id: 'aarav' },
  { id: 'meera', name: 'Meera', relationship: 'Daughter', parent_member_id: 'aarav' },
]

const yOf = (nodes, id) => nodes.find(n => n.id === id).position.y

describe('buildTreeLayout', () => {
  it('keeps spouses on the same row even when one has no parents', () => {
    const { nodes } = buildTreeLayout(members)
    expect(yOf(nodes, 'aarav')).toBe(yOf(nodes, 'priya'))
    expect(yOf(nodes, 'suresh')).toBe(yOf(nodes, 'lakshmi'))
  })

  it('places children below their parents and parents above them', () => {
    const { nodes } = buildTreeLayout(members)
    expect(yOf(nodes, 'suresh')).toBeLessThan(yOf(nodes, 'aarav'))
    expect(yOf(nodes, 'rohan')).toBeGreaterThan(yOf(nodes, 'aarav'))
    expect(yOf(nodes, 'meera')).toBeGreaterThan(yOf(nodes, 'priya'))
  })

  it('emits a spouse edge and a co-parent edge per child', () => {
    const { edges } = buildTreeLayout(members)
    expect(edges.some(e => e.id === 'spouse-aarav-priya')).toBe(true)
    expect(edges.some(e => e.id === 'coparent-priya-rohan')).toBe(true)
    expect(edges.some(e => e.id === 'parent-aarav-meera')).toBe(true)
  })
})
