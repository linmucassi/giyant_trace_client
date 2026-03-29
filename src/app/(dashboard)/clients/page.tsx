'use client'

import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { formatDistanceToNow } from 'date-fns'
import { Plus, Phone, Mail } from 'lucide-react'
import Link from 'next/link'

type Client = { id: string; name: string; phone?: string; email?: string; createdAt: string }

export default function ClientsPage() {
  const { data, isLoading } = useQuery<{ data: Client[] }>({
    queryKey: ['clients'],
    queryFn: () => api.get('/clients').then((r) => r.data),
  })

  const clients = data?.data ?? []

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Clients</h1>
        <button className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700">
          <Plus className="w-4 h-4" /> Add Client
        </button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {isLoading ? (
          <div className="col-span-3 text-center text-gray-400 py-8">Loading...</div>
        ) : clients.length === 0 ? (
          <div className="col-span-3 text-center text-gray-400 py-8">No clients yet.</div>
        ) : clients.map((client) => (
          <div key={client.id} className="bg-white rounded-xl border p-4 hover:shadow-sm transition-shadow">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-9 h-9 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 font-semibold text-sm">
                {client.name[0].toUpperCase()}
              </div>
              <div>
                <p className="font-semibold text-gray-900">{client.name}</p>
                <p className="text-xs text-gray-400">{formatDistanceToNow(new Date(client.createdAt), { addSuffix: true })}</p>
              </div>
            </div>
            <div className="space-y-1">
              {client.phone && <div className="flex items-center gap-2 text-sm text-gray-500"><Phone className="w-3.5 h-3.5" />{client.phone}</div>}
              {client.email && <div className="flex items-center gap-2 text-sm text-gray-500"><Mail className="w-3.5 h-3.5" />{client.email}</div>}
            </div>
            <div className="mt-3 pt-3 border-t flex justify-end">
              <Link href={`/processes?clientId=${client.id}`} className="text-xs text-blue-600 hover:underline">View processes →</Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
