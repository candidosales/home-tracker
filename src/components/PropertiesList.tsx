import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  flexRender,
  createColumnHelper,
  type SortingState,
} from '@tanstack/react-table'
import { useState } from 'react'
import { api } from '../api'
import type { PropertySummary } from '../types'

interface Props {
  onNew: () => void
  onEdit: (id: number) => void
}

const col = createColumnHelper<PropertySummary>()

function offerBadge(val?: string) {
  if (!val) return null
  if (val.includes('Yes')) return <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">Yes</span>
  if (val.includes('Maybe')) return <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30">Maybe</span>
  return <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-red-500/20 text-red-400 border border-red-500/30">No</span>
}

function RatingDot({ value }: { value?: number }) {
  if (!value) return <span className="text-slate-600">—</span>
  const color = value >= 8 ? 'text-emerald-400' : value >= 5 ? 'text-amber-400' : 'text-red-400'
  return <span className={`font-bold ${color}`}>{value}/10</span>
}

export function PropertiesList({ onNew, onEdit }: Props) {
  const qc = useQueryClient()
  const [sorting, setSorting] = useState<SortingState>([])
  const [deleteId, setDeleteId] = useState<number | null>(null)

  const { data = [], isLoading } = useQuery({
    queryKey: ['properties'],
    queryFn: api.getAll,
  })

  const deleteMutation = useMutation({
    mutationFn: api.remove,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['properties'] })
      setDeleteId(null)
    },
  })

  const columns = [
    col.accessor('project_name', {
      header: 'Project',
      cell: i => (
        <div>
          <p className="font-semibold text-slate-100 text-sm">{i.getValue()}</p>
          <p className="text-xs text-slate-500">{i.row.original.builder_name}</p>
        </div>
      ),
    }),
    col.accessor('city', {
      header: 'City',
      cell: i => <span className="text-sm text-slate-300">{i.getValue()}</span>,
    }),
    col.accessor('home_type', {
      header: 'Type',
      cell: i => (
        <span className="text-xs px-2 py-1 rounded-md bg-slate-700/60 text-slate-300 border border-slate-600/40">
          {i.getValue()?.replace(' (Condo)', '') ?? '—'}
        </span>
      ),
    }),
    col.accessor('asking_price', {
      header: 'Price',
      cell: i => (
        <span className="font-semibold text-slate-100 text-sm">
          ${i.getValue()?.toLocaleString() ?? '—'}
        </span>
      ),
    }),
    col.accessor('total_monthly', {
      header: 'Total/mo',
      cell: i => (
        <span className="font-bold text-amber-400">
          {i.getValue() ? `$${Math.round(i.getValue()!).toLocaleString()}` : '—'}
        </span>
      ),
    }),
    col.accessor('condo_fee', {
      header: 'Condo Fee',
      cell: i => (
        <span className="text-sm text-slate-300">
          {i.getValue() ? `$${i.getValue()}/mo` : <span className="text-emerald-400 font-semibold text-xs">Freehold</span>}
        </span>
      ),
    }),
    col.accessor('bedrooms', {
      header: 'Bed',
      cell: i => <span className="text-sm text-slate-300">{i.getValue() ?? '—'}</span>,
    }),
    col.accessor('parking_spots', {
      header: 'Park',
      cell: i => <span className="text-sm text-slate-300">{i.getValue() ?? '—'}</span>,
    }),
    col.accessor('occupancy_date', {
      header: 'Move-in',
      cell: i => <span className="text-xs text-slate-400">{i.getValue() ?? '—'}</span>,
    }),
    col.accessor('overall_rating', {
      header: 'Rating',
      cell: i => <RatingDot value={i.getValue()} />,
    }),
    col.accessor('would_offer', {
      header: 'Offer?',
      cell: i => offerBadge(i.getValue()),
    }),
    col.display({
      id: 'actions',
      header: '',
      cell: i => (
        <div className="flex gap-2">
          <button
            onClick={() => onEdit(i.row.original.id!)}
            className="text-xs px-3 py-1.5 rounded-lg bg-slate-700/60 text-slate-300 hover:bg-slate-600 border border-slate-600/40 transition-colors"
          >
            Edit
          </button>
          <button
            onClick={() => setDeleteId(i.row.original.id!)}
            className="text-xs px-3 py-1.5 rounded-lg bg-red-900/30 text-red-400 hover:bg-red-900/50 border border-red-500/20 transition-colors"
          >
            Delete
          </button>
        </div>
      ),
    }),
  ]

  const table = useReactTable({
    data,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  })

  // Summary stats
  const lowestMonthly = data.length
    ? Math.min(...data.filter(d => d.total_monthly).map(d => d.total_monthly!))
    : null
  const avgPrice = data.length
    ? Math.round(data.reduce((a, d) => a + (d.asking_price ?? 0), 0) / data.length)
    : null
  const topPick = data.find(d => d.would_offer?.includes('Yes'))

  return (
    <div className="min-h-screen bg-[#0c0f1a] p-6">
      {/* Header */}
      <div className="max-w-[1400px] mx-auto">
        <div className="flex items-start justify-between mb-8">
          <div>
            <p className="text-xs text-amber-400 font-bold uppercase tracking-widest mb-1">
              KW/Cambridge/Guelph
            </p>
            <h1 className="text-4xl font-black text-slate-100" style={{ fontFamily: 'var(--font-display)' }}>
              Home Tracker
            </h1>
            <p className="text-slate-500 text-sm mt-1">
              {data.length} {data.length === 1 ? 'property' : 'properties'} logged
            </p>
          </div>
          <button
            onClick={onNew}
            className="px-6 py-3 rounded-xl font-bold text-sm bg-amber-400 text-slate-900 hover:bg-amber-300 active:scale-95 transition-all duration-150"
          >
            + Log New Visit
          </button>
        </div>

        {/* Stats row */}
        {data.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
            <div className="rounded-xl bg-slate-800/40 border border-slate-700/50 p-4">
              <p className="text-xs text-slate-500 uppercase tracking-widest font-semibold mb-1">Properties</p>
              <p className="text-2xl font-black text-slate-100" style={{ fontFamily: 'var(--font-display)' }}>{data.length}</p>
            </div>
            <div className="rounded-xl bg-slate-800/40 border border-slate-700/50 p-4">
              <p className="text-xs text-slate-500 uppercase tracking-widest font-semibold mb-1">Avg. Price</p>
              <p className="text-2xl font-black text-slate-100" style={{ fontFamily: 'var(--font-display)' }}>
                {avgPrice ? `$${(avgPrice / 1000).toFixed(0)}K` : '—'}
              </p>
            </div>
            <div className="rounded-xl bg-amber-400/10 border border-amber-400/30 p-4">
              <p className="text-xs text-amber-400/70 uppercase tracking-widest font-semibold mb-1">Lowest/mo</p>
              <p className="text-2xl font-black text-amber-400" style={{ fontFamily: 'var(--font-display)' }}>
                {lowestMonthly ? `$${Math.round(lowestMonthly).toLocaleString()}` : '—'}
              </p>
            </div>
            <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-4">
              <p className="text-xs text-emerald-400/70 uppercase tracking-widest font-semibold mb-1">Top Pick</p>
              <p className="text-sm font-bold text-emerald-400 truncate">
                {topPick?.project_name ?? 'None yet'}
              </p>
            </div>
          </div>
        )}

        {/* Table */}
        {isLoading ? (
          <div className="flex items-center justify-center py-24">
            <div className="w-8 h-8 border-2 border-amber-400/30 border-t-amber-400 rounded-full animate-spin" />
          </div>
        ) : data.length === 0 ? (
          <div className="rounded-2xl border border-slate-700/50 border-dashed p-16 text-center">
            <p className="text-5xl mb-4">🏠</p>
            <p className="text-slate-400 text-lg font-semibold mb-2">No properties logged yet</p>
            <p className="text-slate-600 text-sm mb-6">Start by logging your first home visit</p>
            <button
              onClick={onNew}
              className="px-6 py-3 rounded-xl font-bold text-sm bg-amber-400 text-slate-900 hover:bg-amber-300 transition-colors"
            >
              + Log First Visit
            </button>
          </div>
        ) : (
          <div className="rounded-xl border border-slate-700/50 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  {table.getHeaderGroups().map(hg => (
                    <tr key={hg.id} className="border-b border-slate-700/50 bg-slate-800/60">
                      {hg.headers.map(h => (
                        <th
                          key={h.id}
                          className="px-4 py-3 text-left text-xs font-bold uppercase tracking-widest text-slate-500 whitespace-nowrap cursor-pointer select-none hover:text-slate-300 transition-colors"
                          onClick={h.column.getToggleSortingHandler()}
                        >
                          <span className="flex items-center gap-1">
                            {flexRender(h.column.columnDef.header, h.getContext())}
                            {h.column.getIsSorted() === 'asc' && ' ↑'}
                            {h.column.getIsSorted() === 'desc' && ' ↓'}
                          </span>
                        </th>
                      ))}
                    </tr>
                  ))}
                </thead>
                <tbody>
                  {table.getRowModel().rows.map((row, idx) => (
                    <tr
                      key={row.id}
                      className={`
                        border-b border-slate-800/60 transition-colors
                        ${idx % 2 === 0 ? 'bg-slate-900/30' : 'bg-slate-800/20'}
                        hover:bg-slate-700/30
                      `}
                    >
                      {row.getVisibleCells().map(cell => (
                        <td key={cell.id} className="px-4 py-3 whitespace-nowrap">
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Delete confirmation modal */}
      {deleteId !== null && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6 max-w-sm w-full">
            <h3 className="text-lg font-bold text-slate-100 mb-2">Delete Property?</h3>
            <p className="text-slate-400 text-sm mb-6">This action cannot be undone.</p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteId(null)}
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-slate-400 border border-slate-700 hover:bg-slate-800 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => deleteMutation.mutate(deleteId)}
                disabled={deleteMutation.isPending}
                className="flex-1 py-2.5 rounded-xl text-sm font-bold bg-red-600 text-white hover:bg-red-500 disabled:opacity-50 transition-colors"
              >
                {deleteMutation.isPending ? 'Deleting…' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
