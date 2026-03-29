'use client'

import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { Activity, CheckCircle, Clock, TrendingUp } from 'lucide-react'
import Link from 'next/link'

type Stats = {
  total: number
  active: number
  completed: number
  onHold: number
  newThisMonth: number
  averageRating: string | null
}

export default function DashboardPage() {
  const { data, isLoading } = useQuery<Stats>({
    queryKey: ['analytics', 'overview'],
    queryFn: () => api.get('/analytics/overview').then((r) => r.data.data),
  })

  const statCards = [
    { label: 'Active Jobs', value: data?.active ?? 0, icon: Activity, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Completed', value: data?.completed ?? 0, icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-50' },
    { label: 'On Hold', value: data?.onHold ?? 0, icon: Clock, color: 'text-yellow-600', bg: 'bg-yellow-50' },
    { label: 'New This Month', value: data?.newThisMonth ?? 0, icon: TrendingUp, color: 'text-purple-600', bg: 'bg-purple-50' },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <Link
          href="/processes/new"
          className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
        >
          + New Process
        </Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => (
          <div key={card.label} className="bg-white rounded-xl border p-5">
            <div className="flex items-center gap-3">
              <div className={`${card.bg} ${card.color} p-2 rounded-lg`}>
                <card.icon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{isLoading ? '—' : card.value}</p>
                <p className="text-xs text-gray-500 mt-0.5">{card.label}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link href="/processes" className="bg-white rounded-xl border p-5 hover:shadow-sm transition-shadow">
          <h3 className="font-semibold text-gray-900">View All Processes</h3>
          <p className="text-sm text-gray-500 mt-1">See all active and completed jobs</p>
        </Link>
        <Link href="/clients" className="bg-white rounded-xl border p-5 hover:shadow-sm transition-shadow">
          <h3 className="font-semibold text-gray-900">Manage Clients</h3>
          <p className="text-sm text-gray-500 mt-1">View and add client profiles</p>
        </Link>
        <Link href="/templates" className="bg-white rounded-xl border p-5 hover:shadow-sm transition-shadow">
          <h3 className="font-semibold text-gray-900">Process Templates</h3>
          <p className="text-sm text-gray-500 mt-1">Set up stage templates per service type</p>
        </Link>
      </div>
    </div>
  )
}
