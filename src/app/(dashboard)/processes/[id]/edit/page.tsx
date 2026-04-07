'use client'

import { use, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'
import { format } from 'date-fns'

type Process = {
  id: string
  title: string
  status: string
  totalCost?: string
  currency: string
  expectedCompletionAt?: string
  client: { id: string; name: string }
}

const schema = z.object({
  title: z.string().min(2, 'Title is required'),
  status: z.enum(['active', 'on_hold', 'completed', 'cancelled']),
  totalCost: z.string().optional(),
  currency: z.string().default('ZAR'),
  expectedCompletionAt: z.string().optional(),
})
type FormData = z.infer<typeof schema>

const inputClass =
  'w-full border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'

const currencies = ['ZAR', 'USD', 'EUR', 'GBP', 'NGN', 'KES', 'GHS']

const statusOptions = [
  { value: 'active', label: 'Active' },
  { value: 'on_hold', label: 'On Hold' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
]

export default function EditProcessPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const qc = useQueryClient()

  const { data: process, isLoading } = useQuery<Process>({
    queryKey: ['processes', id],
    queryFn: () => api.get(`/processes/${id}`).then((r) => r.data.data),
  })

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  useEffect(() => {
    if (process) {
      reset({
        title: process.title,
        status: process.status as FormData['status'],
        totalCost: process.totalCost ?? '',
        currency: process.currency,
        expectedCompletionAt: process.expectedCompletionAt
          ? format(new Date(process.expectedCompletionAt), "yyyy-MM-dd'T'HH:mm")
          : '',
      })
    }
  }, [process, reset])

  const updateProcess = useMutation({
    mutationFn: (data: FormData) => {
      const payload = {
        title: data.title,
        status: data.status,
        ...(data.totalCost && { totalCost: data.totalCost }),
        currency: data.currency,
        ...(data.expectedCompletionAt && {
          expectedCompletionAt: new Date(data.expectedCompletionAt).toISOString(),
        }),
      }
      return api.patch(`/processes/${id}`, payload)
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['processes', id] })
      qc.invalidateQueries({ queryKey: ['processes'] })
      toast.success('Process updated')
      router.push(`/processes/${id}`)
    },
    onError: (err: any) => toast.error(err.response?.data?.error ?? 'Update failed'),
  })

  if (isLoading || !process) {
    return <div className="p-8 text-center text-gray-400">Loading...</div>
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link href={`/processes/${id}`} className="text-gray-400 hover:text-gray-600 transition-colors">
          <ChevronLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Edit Process</h1>
          <p className="text-sm text-gray-500">{process.client.name}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit((d) => updateProcess.mutate(d))} className="space-y-5">
        <div className="bg-white rounded-xl border p-5 space-y-4">
          <h2 className="font-semibold text-gray-900">Job Details</h2>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Job title</label>
            <input {...register('title')} className={inputClass} />
            {errors.title && <p className="mt-1 text-xs text-red-500">{errors.title.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <select {...register('status')} className={inputClass}>
              {statusOptions.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="bg-white rounded-xl border p-5 space-y-4">
          <h2 className="font-semibold text-gray-900">Cost & Timeline</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Total cost</label>
              <input
                {...register('totalCost')}
                className={inputClass}
                placeholder="0.00"
                type="number"
                step="0.01"
                min="0"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Currency</label>
              <select {...register('currency')} className={inputClass}>
                {currencies.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Expected completion date
            </label>
            <input {...register('expectedCompletionAt')} type="datetime-local" className={inputClass} />
          </div>
        </div>

        <div className="flex items-center gap-3 justify-end">
          <Link
            href={`/processes/${id}`}
            className="border px-5 py-2.5 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={updateProcess.isPending}
            className="bg-blue-600 text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            {updateProcess.isPending ? 'Saving...' : 'Save changes'}
          </button>
        </div>
      </form>
    </div>
  )
}
