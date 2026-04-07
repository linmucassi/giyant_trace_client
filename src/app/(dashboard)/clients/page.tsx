'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { api } from '@/lib/api'
import { formatDistanceToNow } from 'date-fns'
import { Plus, Phone, Mail, X, Search } from 'lucide-react'
import Link from 'next/link'
import { toast } from 'sonner'

type Client = { id: string; name: string; phone?: string; email?: string; createdAt: string }

const schema = z.object({
  name: z.string().min(2, 'Name is required'),
  phone: z.string().optional(),
  email: z.string().email('Enter a valid email').optional().or(z.literal('')),
})
type FormData = z.infer<typeof schema>

const inputClass =
  'w-full border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'

function AddClientModal({ onClose }: { onClose: () => void }) {
  const qc = useQueryClient()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) })

  const createClient = useMutation({
    mutationFn: (data: FormData) =>
      api.post('/clients', {
        name: data.name,
        ...(data.phone && { phone: data.phone }),
        ...(data.email && { email: data.email }),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['clients'] })
      toast.success('Client added')
      onClose()
    },
    onError: (err: any) => toast.error(err.response?.data?.error ?? 'Failed to add client'),
  })

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-md">
        <div className="flex items-center justify-between px-5 py-4 border-b">
          <h2 className="font-semibold text-gray-900">Add Client</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit((d) => createClient.mutate(d))} className="p-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Full name <span className="text-red-500">*</span>
            </label>
            <input {...register('name')} className={inputClass} placeholder="John Doe" />
            {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Phone <span className="text-gray-400 font-normal">(optional)</span>
            </label>
            <input
              {...register('phone')}
              className={inputClass}
              placeholder="+27 82 000 0000"
              type="tel"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email <span className="text-gray-400 font-normal">(optional)</span>
            </label>
            <input
              {...register('email')}
              className={inputClass}
              placeholder="john@example.com"
              type="email"
            />
            {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email.message}</p>}
          </div>
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 border px-4 py-2.5 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createClient.isPending}
              className="flex-1 bg-blue-600 text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
            >
              {createClient.isPending ? 'Adding...' : 'Add client'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function ClientsPage() {
  const [showModal, setShowModal] = useState(false)
  const [search, setSearch] = useState('')

  const { data, isLoading } = useQuery<{ data: Client[] }>({
    queryKey: ['clients'],
    queryFn: () => api.get('/clients').then((r) => r.data),
  })

  const allClients = data?.data ?? []
  const clients = allClients.filter(
    (c) =>
      !search ||
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.phone?.includes(search) ||
      c.email?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <>
      {showModal && <AddClientModal onClose={() => setShowModal(false)} />}

      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">Clients</h1>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-4 h-4" /> Add Client
          </button>
        </div>

        {/* Search */}
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search clients..."
            className="w-full pl-9 pr-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {isLoading ? (
            <div className="col-span-3 text-center text-gray-400 py-8">Loading...</div>
          ) : clients.length === 0 ? (
            <div className="col-span-3 text-center py-12">
              {allClients.length === 0 ? (
                <>
                  <p className="text-gray-500 mb-3">No clients yet.</p>
                  <button
                    onClick={() => setShowModal(true)}
                    className="text-blue-600 text-sm font-medium hover:underline"
                  >
                    + Add your first client
                  </button>
                </>
              ) : (
                <p className="text-gray-400 text-sm">No clients match your search.</p>
              )}
            </div>
          ) : (
            clients.map((client) => (
              <div
                key={client.id}
                className="bg-white rounded-xl border p-4 hover:shadow-sm transition-shadow"
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-9 h-9 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 font-semibold text-sm">
                    {client.name[0].toUpperCase()}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">{client.name}</p>
                    <p className="text-xs text-gray-400">
                      {formatDistanceToNow(new Date(client.createdAt), { addSuffix: true })}
                    </p>
                  </div>
                </div>
                <div className="space-y-1">
                  {client.phone && (
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <Phone className="w-3.5 h-3.5" />
                      {client.phone}
                    </div>
                  )}
                  {client.email && (
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <Mail className="w-3.5 h-3.5" />
                      {client.email}
                    </div>
                  )}
                </div>
                <div className="mt-3 pt-3 border-t flex items-center justify-between">
                  <Link
                    href={`/clients/${client.id}`}
                    className="text-xs text-gray-500 hover:text-gray-700 transition-colors"
                  >
                    View profile
                  </Link>
                  <Link
                    href={`/processes/new?clientId=${client.id}`}
                    className="text-xs text-blue-600 hover:underline font-medium"
                  >
                    + New process
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>

        {!isLoading && allClients.length > 0 && (
          <p className="text-xs text-gray-400">
            {clients.length} of {allClients.length} clients
          </p>
        )}
      </div>
    </>
  )
}
