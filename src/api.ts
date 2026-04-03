import type { Property, PropertySummary } from './types'

const BASE = '/api'

export const api = {
  async getAll(): Promise<PropertySummary[]> {
    const res = await fetch(`${BASE}/properties`)
    if (!res.ok) throw new Error('Failed to fetch properties')
    return res.json()
  },

  async getOne(id: number): Promise<Property> {
    const res = await fetch(`${BASE}/properties/${id}`)
    if (!res.ok) throw new Error('Failed to fetch property')
    return res.json()
  },

  async create(data: Property): Promise<Property> {
    const res = await fetch(`${BASE}/properties`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    if (!res.ok) throw new Error('Failed to create property')
    return res.json()
  },

  async update(id: number, data: Property): Promise<Property> {
    const res = await fetch(`${BASE}/properties/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    if (!res.ok) throw new Error('Failed to update property')
    return res.json()
  },

  async remove(id: number): Promise<void> {
    const res = await fetch(`${BASE}/properties/${id}`, { method: 'DELETE' })
    if (!res.ok) throw new Error('Failed to delete property')
  },
}
