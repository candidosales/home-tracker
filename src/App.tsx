import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { PropertiesList } from './components/PropertiesList'
import { PropertyForm } from './components/PropertyForm'
import { api } from './api'
import type { Property } from './types'

type View =
  | { type: 'list' }
  | { type: 'new' }
  | { type: 'edit'; id: number }

export default function App() {
  const [view, setView] = useState<View>({ type: 'list' })

  const editQuery = useQuery({
    queryKey: ['property', view.type === 'edit' ? view.id : null],
    queryFn: () => view.type === 'edit' ? api.getOne(view.id) : null,
    enabled: view.type === 'edit',
  })

  if (view.type === 'list') {
    return (
      <PropertiesList
        onNew={() => setView({ type: 'new' })}
        onEdit={(id) => setView({ type: 'edit', id })}
      />
    )
  }

  if (view.type === 'new') {
    return (
      <PropertyForm
        onSuccess={() => setView({ type: 'list' })}
        onCancel={() => setView({ type: 'list' })}
      />
    )
  }

  // edit view
  if (editQuery.isLoading) {
    return (
      <div className="min-h-screen bg-[#0c0f1a] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-amber-400/30 border-t-amber-400 rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <PropertyForm
      initial={editQuery.data as Property}
      onSuccess={() => setView({ type: 'list' })}
      onCancel={() => setView({ type: 'list' })}
    />
  )
}
