'use client'

import { use } from 'react'
import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'
import Link from 'next/link'
import { ChevronLeft, Phone, Mail, ExternalLink } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'

type Client = {
  id: string
  name: string
  phone?: string
  email?: string
  createdAt: string
}

type Process = {
  id: string
  title: string
  referenceNumber: string
  status: string
  progressPercentage: number
  trackingToken: string
  createdAt: string
}

const statusColors: Record<string, string> = {
  active: 'bg-blue-100 text-blue-700',
  completed: 'bg-green-100 text-green-700',
  on_hold: 'bg-yellow-100 text-yellow-700',
  cancelled: 'bg-red-100 text-red-700',
}

export default function ClientDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)

  const { data: client, isLoading: clientLoading } = useQuery<Client>({
    queryKey: ['clients', id],
    queryFn: () => api.get(`/clients/${id}`).then((r) => r.data.data),
  })

  const { data: processesData, isLoading: processesLoading } = useQuery<{ data: Process[] }>({
    queryKey: ['processes', { clientId: id }],
    queryFn: () => api.get(`/processes?clientId=${id}`).then((r) => r.data),
  })

  const processes = processesData?.data ?? []

  if (clientLoading) {
    return <div className="p-8 text-center text-gray-400">Loading...</div>
  }

  if (!client) {
    return (
      <div className="p-8 text-center">
        <p className="text-gray-500">Client not found.</p>
        <Link href="/clients" className="text-blue-600 hover:underline text-sm mt-2 inline-block">
          Back to clients
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/clients" className="text-gray-400 hover:text-gray-600 transition-colors">
          <ChevronLeft className="w-5 h-5" />
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">{client.name}</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Client info card */}
        <div className="bg-white rounded-xl border p-5 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 font-bold text-lg">
              {client.name[0].toUpperCase()}
            </div>
            <div>
              <p className="font-semibold text-gray-900">{client.name}</p>
              <p className="text-xs text-gray-400">
                Client since {formatDistanceToNow(new Date(client.createdAt), { addSuffix: true })}
              </p>
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t">
            {client.phone && (
              <a
                href={`tel:${client.phone}`}
                className="flex items-center gap-2 text-sm text-gray-600 hover:text-blue-600 transition-colors"
              >
                <Phone className="w-4 h-4 text-gray-400" />
                {client.phone}
              </a>
            )}
            {client.email && (
              <a
                href={`mailto:${client.email}`}
                className="flex items-center gap-2 text-sm text-gray-600 hover:text-blue-600 transition-colors"
              >
                <Mail className="w-4 h-4 text-gray-400" />
                {client.email}
              </a>
            )}
            {!client.phone && !client.email && (
              <p className="text-sm text-gray-400">No contact details on file.</p>
            )}
          </div>

          <div className="pt-2 border-t space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Total jobs</span>
              <span className="font-medium text-gray-800">{processes.length}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Active</span>
              <span className="font-medium text-blue-600">
                {processes.filter((p) => p.status === 'active').length}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Completed</span>
              <span className="font-medium text-green-600">
                {processes.filter((p) => p.status === 'completed').length}
              </span>
            </div>
          </div>

          <Link
            href={`/processes/new?clientId=${client.id}`}
            className="block w-full text-center bg-blue-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
          >
            + New process
          </Link>
        </div>

        {/* Processes list */}
        <div className="md:col-span-2 space-y-4">
          <h2 className="font-semibold text-gray-900">Job History</h2>

          {processesLoading ? (
            <div className="text-center text-gray-400 py-8">Loading...</div>
          ) : processes.length === 0 ? (
            <div className="bg-white rounded-xl border p-8 text-center">
              <p className="text-gray-500 text-sm">No processes for this client yet.</p>
              <Link
                href={`/processes/new?clientId=${client.id}`}
                className="mt-3 inline-block text-blue-600 text-sm hover:underline"
              >
                Create first process →
              </Link>
            </div>
          ) : (
            <div className="bg-white rounded-xl border divide-y overflow-hidden">
              {processes.map((p) => (
                <div key={p.id} className="p-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-mono text-xs text-gray-400">{p.referenceNumber}</span>
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[p.status]}`}
                        >
                          {p.status.replace('_', ' ')}
                        </span>
                      </div>
                      <p className="font-medium text-gray-800 text-sm">{p.title}</p>
                      <div className="flex items-center gap-2 mt-2">
                        <div className="flex-1 h-1.5 bg-gray-100 rounded-full max-w-[120px]">
                          <div
                            className="h-full bg-blue-500 rounded-full"
                            style={{ width: `${p.progressPercentage}%` }}
                          />
                        </div>
                        <span className="text-xs text-gray-400">{p.progressPercentage}%</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <Link
                        href={`/processes/${p.id}`}
                        className="text-xs text-blue-600 hover:underline"
                      >
                        View
                      </Link>
                      <a
                        href={`/track/${p.trackingToken}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-gray-400 hover:text-gray-600"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                  <p className="text-xs text-gray-400 mt-2">
                    {formatDistanceToNow(new Date(p.createdAt), { addSuffix: true })}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
