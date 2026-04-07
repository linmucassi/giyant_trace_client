'use client'

import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { Activity, CheckCircle, Clock, TrendingUp, Star, Users } from 'lucide-react'

type Stats = {
  total: number
  active: number
  completed: number
  onHold: number
  newThisMonth: number
  averageRating: string | null
}

type ProcessSummary = {
  id: string
  title: string
  referenceNumber: string
  status: string
  progressPercentage: number
  client: { name: string }
  createdAt: string
}

const statusColors: Record<string, string> = {
  active: 'bg-blue-500',
  completed: 'bg-green-500',
  on_hold: 'bg-yellow-500',
  cancelled: 'bg-red-500',
}

export default function AnalyticsPage() {
  const { data: stats, isLoading: statsLoading } = useQuery<Stats>({
    queryKey: ['analytics', 'overview'],
    queryFn: () => api.get('/analytics/overview').then((r) => r.data.data),
  })

  const { data: processesData } = useQuery<{ data: ProcessSummary[] }>({
    queryKey: ['processes'],
    queryFn: () => api.get('/processes').then((r) => r.data),
  })

  const processes = processesData?.data ?? []

  const statusBreakdown = [
    { label: 'Active', value: stats?.active ?? 0, color: 'bg-blue-500', textColor: 'text-blue-600' },
    { label: 'Completed', value: stats?.completed ?? 0, color: 'bg-green-500', textColor: 'text-green-600' },
    { label: 'On Hold', value: stats?.onHold ?? 0, color: 'bg-yellow-500', textColor: 'text-yellow-600' },
  ]
  const total = stats?.total ?? 1

  const statCards = [
    { label: 'Total Jobs', value: stats?.total ?? 0, icon: Users, color: 'text-gray-600', bg: 'bg-gray-50' },
    { label: 'Active', value: stats?.active ?? 0, icon: Activity, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Completed', value: stats?.completed ?? 0, icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-50' },
    { label: 'On Hold', value: stats?.onHold ?? 0, icon: Clock, color: 'text-yellow-600', bg: 'bg-yellow-50' },
    { label: 'New This Month', value: stats?.newThisMonth ?? 0, icon: TrendingUp, color: 'text-purple-600', bg: 'bg-purple-50' },
    {
      label: 'Avg Rating',
      value: stats?.averageRating ? `${stats.averageRating}★` : '—',
      icon: Star,
      color: 'text-orange-600',
      bg: 'bg-orange-50',
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
        <span className="text-sm text-gray-400">Workspace overview</span>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {statCards.map((card) => (
          <div key={card.label} className="bg-white rounded-xl border p-5">
            <div className="flex items-center gap-3">
              <div className={`${card.bg} ${card.color} p-2 rounded-lg`}>
                <card.icon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">
                  {statsLoading ? '—' : card.value}
                </p>
                <p className="text-xs text-gray-500 mt-0.5">{card.label}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Status breakdown */}
        <div className="bg-white rounded-xl border p-5">
          <h2 className="font-semibold text-gray-900 mb-4">Job Status Breakdown</h2>
          {statsLoading ? (
            <div className="text-center text-gray-400 py-8">Loading...</div>
          ) : (
            <div className="space-y-4">
              {statusBreakdown.map((item) => (
                <div key={item.label}>
                  <div className="flex items-center justify-between text-sm mb-1.5">
                    <span className="font-medium text-gray-700">{item.label}</span>
                    <span className={`font-bold ${item.textColor}`}>{item.value}</span>
                  </div>
                  <div className="h-2.5 bg-gray-100 rounded-full">
                    <div
                      className={`h-full ${item.color} rounded-full transition-all`}
                      style={{ width: `${total > 0 ? (item.value / total) * 100 : 0}%` }}
                    />
                  </div>
                  <p className="text-xs text-gray-400 mt-1">
                    {total > 0 ? Math.round((item.value / total) * 100) : 0}% of total
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Progress distribution */}
        <div className="bg-white rounded-xl border p-5">
          <h2 className="font-semibold text-gray-900 mb-4">Active Jobs by Progress</h2>
          {processes.filter((p) => p.status === 'active').length === 0 ? (
            <div className="text-center text-gray-400 py-8 text-sm">No active jobs</div>
          ) : (
            <div className="space-y-3">
              {processes
                .filter((p) => p.status === 'active')
                .slice(0, 6)
                .map((p) => (
                  <div key={p.id}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="text-gray-600 truncate max-w-[200px]">{p.title}</span>
                      <span className="text-gray-400 ml-2 flex-shrink-0">{p.progressPercentage}%</span>
                    </div>
                    <div className="h-1.5 bg-gray-100 rounded-full">
                      <div
                        className="h-full bg-blue-500 rounded-full"
                        style={{ width: `${p.progressPercentage}%` }}
                      />
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent activity */}
      <div className="bg-white rounded-xl border p-5">
        <h2 className="font-semibold text-gray-900 mb-4">All Jobs — Status Overview</h2>
        {processes.length === 0 ? (
          <div className="text-center text-gray-400 py-8 text-sm">No jobs found</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left">
                  <th className="pb-3 font-medium text-gray-500">Job</th>
                  <th className="pb-3 font-medium text-gray-500">Client</th>
                  <th className="pb-3 font-medium text-gray-500">Progress</th>
                  <th className="pb-3 font-medium text-gray-500">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {processes.slice(0, 10).map((p) => (
                  <tr key={p.id}>
                    <td className="py-3 font-medium text-gray-800 max-w-[200px] truncate">{p.title}</td>
                    <td className="py-3 text-gray-500">{p.client.name}</td>
                    <td className="py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-24 h-1.5 bg-gray-100 rounded-full">
                          <div
                            className="h-full bg-blue-500 rounded-full"
                            style={{ width: `${p.progressPercentage}%` }}
                          />
                        </div>
                        <span className="text-xs text-gray-400">{p.progressPercentage}%</span>
                      </div>
                    </td>
                    <td className="py-3">
                      <span className="flex items-center gap-1.5 text-xs">
                        <span
                          className={`w-2 h-2 rounded-full ${statusColors[p.status] ?? 'bg-gray-400'}`}
                        />
                        <span className="capitalize text-gray-600">{p.status.replace('_', ' ')}</span>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
