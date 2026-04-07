'use client'

import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { Plus } from 'lucide-react'
import Link from 'next/link'

type Template = {
  id: string; name: string; industry: string; description?: string; workspaceId?: string
  stages: Array<{ id: string; name: string; order: number; expectedDurationHours: number; color: string }>
}

const industryLabels: Record<string, string> = {
  auto_repair: 'Auto Repair', electronics_repair: 'Electronics Repair',
  furniture: 'Furniture', logistics: 'Logistics', home_services: 'Home Services', custom: 'Custom',
}

function TemplateCard({ template }: { template: Template }) {
  const totalHours = template.stages.reduce((a, s) => a + s.expectedDurationHours, 0)
  return (
    <div className="bg-white rounded-xl border p-5 hover:shadow-sm transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="font-semibold text-gray-900">{template.name}</h3>
          <span className="text-xs text-gray-400">{industryLabels[template.industry] ?? template.industry}</span>
        </div>
        <span className="text-xs text-gray-400">{template.stages.length} stages · ~{Math.ceil(totalHours / 24)}d</span>
      </div>
      {template.description && <p className="text-sm text-gray-500 mb-3">{template.description}</p>}
      <div className="flex flex-wrap gap-1.5">
        {template.stages.map((s) => (
          <span key={s.id} className="text-xs px-2 py-0.5 rounded-full text-white" style={{ backgroundColor: s.color }}>{s.name}</span>
        ))}
      </div>
    </div>
  )
}

export default function TemplatesPage() {
  const { data, isLoading } = useQuery<{ data: Template[] }>({
    queryKey: ['templates'],
    queryFn: () => api.get('/templates').then((r) => r.data),
  })

  const templates = data?.data ?? []
  const global = templates.filter((t) => !t.workspaceId)
  const custom = templates.filter((t) => t.workspaceId)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Templates</h1>
        <Link
          href="/templates/new"
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-4 h-4" /> New Template
        </Link>
      </div>
      {custom.length > 0 && (
        <section>
          <h2 className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-3">Your Templates</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">{custom.map((t) => <TemplateCard key={t.id} template={t} />)}</div>
        </section>
      )}
      <section>
        <h2 className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-3">Built-in Templates</h2>
        {isLoading ? <div className="text-gray-400 text-center py-8">Loading...</div> : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">{global.map((t) => <TemplateCard key={t.id} template={t} />)}</div>
        )}
      </section>
    </div>
  )
}
