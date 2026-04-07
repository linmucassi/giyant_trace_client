'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { use, useState } from 'react'
import { format } from 'date-fns'
import { toast } from 'sonner'
import { ExternalLink, ChevronRight, Plus } from 'lucide-react'
import Link from 'next/link'

type Stage = {
  id: string
  name: string
  status: 'pending' | 'active' | 'completed' | 'skipped'
  order: number
  completedAt?: string
  updates: Array<{ id: string; content: string; isClientVisible: boolean; createdAt: string }>
}

type Process = {
  id: string
  title: string
  referenceNumber: string
  status: string
  progressPercentage: number
  trackingToken: string
  client: { id: string; name: string; phone?: string; email?: string }
  stages: Stage[]
  totalCost?: string
  currency: string
}

const stageDot: Record<string, string> = {
  completed: 'bg-green-500',
  active: 'bg-blue-500',
  pending: 'bg-gray-200',
  skipped: 'bg-gray-100',
}

export default function ProcessDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const qc = useQueryClient()
  const [noteContent, setNoteContent] = useState('')
  const [noteVisible, setNoteVisible] = useState(true)

  const { data: process, isLoading } = useQuery<Process>({
    queryKey: ['processes', id],
    queryFn: () => api.get(`/processes/${id}`).then((r) => r.data.data),
  })

  const advanceMutation = useMutation({
    mutationFn: () => api.post(`/processes/${id}/advance`),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['processes', id] }); toast.success('Stage advanced') },
    onError: () => toast.error('Failed to advance stage'),
  })

  const addNoteMutation = useMutation({
    mutationFn: (data: { content: string; isClientVisible: boolean }) =>
      api.post(`/processes/${id}/updates`, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['processes', id] }); setNoteContent(''); toast.success('Note added') },
  })

  if (isLoading || !process) return <div className="p-8 text-center text-gray-400">Loading...</div>

  const activeStage = process.stages.find((s) => s.status === 'active')

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
            <span className="font-mono">{process.referenceNumber}</span>
            <ChevronRight className="w-4 h-4" />
            <span>{process.client.name}</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">{process.title}</h1>
        </div>
        <div className="flex items-center gap-3">
          <a href={`/track/${process.trackingToken}`} target="_blank" rel="noopener noreferrer"
            className="flex items-center gap-2 border px-3 py-2 rounded-lg text-sm hover:bg-gray-50">
            <ExternalLink className="w-4 h-4" /> Client View
          </a>
          <Link href={`/processes/${id}/edit`}
            className="flex items-center gap-2 border px-3 py-2 rounded-lg text-sm hover:bg-gray-50">
            Edit
          </Link>
          {process.status !== 'completed' && (
            <button onClick={() => advanceMutation.mutate()} disabled={advanceMutation.isPending}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50">
              {advanceMutation.isPending ? 'Advancing...' : 'Advance Stage →'}
            </button>
          )}
        </div>
      </div>

      <div className="bg-white rounded-xl border p-5">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-medium text-gray-700">Overall Progress</span>
          <span className="text-sm font-bold">{process.progressPercentage}%</span>
        </div>
        <div className="h-2.5 bg-gray-100 rounded-full">
          <div className="h-full bg-blue-500 rounded-full transition-all" style={{ width: `${process.progressPercentage}%` }} />
        </div>
        {activeStage && <p className="text-xs text-gray-500 mt-2">Current: <span className="font-medium text-gray-700">{activeStage.name}</span></p>}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <h2 className="font-semibold text-gray-900">Stage Timeline</h2>
          <div className="bg-white rounded-xl border divide-y">
            {process.stages.map((stage) => (
              <div key={stage.id} className="p-4">
                <div className="flex items-start gap-3">
                  <div className={`mt-1 w-3 h-3 rounded-full flex-shrink-0 ${stageDot[stage.status]}`} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className={`font-medium text-sm ${stage.status === 'pending' ? 'text-gray-400' : 'text-gray-900'}`}>{stage.name}</span>
                      <span className="text-xs text-gray-400 capitalize">{stage.status.replace('_', ' ')}</span>
                    </div>
                    {stage.completedAt && <p className="text-xs text-gray-400 mt-0.5">Completed {format(new Date(stage.completedAt), 'MMM d, yyyy HH:mm')}</p>}
                    {stage.updates.length > 0 && (
                      <div className="mt-2 space-y-1">
                        {stage.updates.map((u) => (
                          <div key={u.id} className="bg-gray-50 rounded-lg px-3 py-2">
                            <p className="text-sm text-gray-700">{u.content}</p>
                            <p className="text-xs text-gray-400 mt-0.5">
                              {format(new Date(u.createdAt), 'MMM d, HH:mm')}
                              {!u.isClientVisible && <span className="ml-2 text-orange-400">(internal)</span>}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-white rounded-xl border p-4">
            <h3 className="font-medium text-gray-900 mb-3">Client</h3>
            <p className="font-semibold text-gray-800">{process.client.name}</p>
            {process.client.phone && <p className="text-sm text-gray-500">{process.client.phone}</p>}
            {process.client.email && <p className="text-sm text-gray-500">{process.client.email}</p>}
          </div>

          <div className="bg-white rounded-xl border p-4">
            <h3 className="font-medium text-gray-900 mb-3">Add Note</h3>
            <textarea value={noteContent} onChange={(e) => setNoteContent(e.target.value)}
              placeholder="Add an update or note..." rows={3}
              className="w-full border rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500" />
            <div className="flex items-center justify-between mt-2">
              <label className="flex items-center gap-2 text-xs text-gray-500 cursor-pointer">
                <input type="checkbox" checked={noteVisible} onChange={(e) => setNoteVisible(e.target.checked)} className="rounded" />
                Visible to client
              </label>
              <button onClick={() => addNoteMutation.mutate({ content: noteContent, isClientVisible: noteVisible })}
                disabled={!noteContent.trim() || addNoteMutation.isPending}
                className="flex items-center gap-1 bg-gray-900 text-white px-3 py-1.5 rounded-lg text-xs font-medium disabled:opacity-50">
                <Plus className="w-3 h-3" /> Add
              </button>
            </div>
          </div>

          {process.totalCost && (
            <div className="bg-white rounded-xl border p-4">
              <h3 className="font-medium text-gray-900 mb-1">Total Cost</h3>
              <p className="text-2xl font-bold">{process.currency} {Number(process.totalCost).toLocaleString()}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
