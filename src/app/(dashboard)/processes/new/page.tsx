'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'

type Client = { id: string; name: string; phone?: string }
type Template = {
  id: string
  name: string
  industry: string
  stages: Array<{ id: string; name: string; order: number; color: string }>
}

const schema = z.object({
  title: z.string().min(2, 'Title is required'),
  clientId: z.string().min(1, 'Please select a client'),
  templateId: z.string().optional(),
  totalCost: z.string().optional(),
  currency: z.string().default('ZAR'),
  expectedCompletionAt: z.string().optional(),
})
type FormData = z.infer<typeof schema>

const inputClass =
  'w-full border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'

const currencies = ['ZAR', 'USD', 'EUR', 'GBP', 'NGN', 'KES', 'GHS']

export default function NewProcessPage() {
  const router = useRouter()
  const qc = useQueryClient()

  const { data: clientsData } = useQuery<{ data: Client[] }>({
    queryKey: ['clients'],
    queryFn: () => api.get('/clients').then((r) => r.data),
  })

  const { data: templatesData } = useQuery<{ data: Template[] }>({
    queryKey: ['templates'],
    queryFn: () => api.get('/templates').then((r) => r.data),
  })

  const clients = clientsData?.data ?? []
  const templates = templatesData?.data ?? []

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { currency: 'ZAR' },
  })

  const selectedTemplateId = watch('templateId')
  const selectedTemplate = templates.find((t) => t.id === selectedTemplateId)

  const createProcess = useMutation({
    mutationFn: (data: FormData) => {
      const payload = {
        title: data.title,
        clientId: data.clientId,
        ...(data.templateId && { templateId: data.templateId }),
        ...(data.totalCost && { totalCost: data.totalCost }),
        currency: data.currency,
        ...(data.expectedCompletionAt && {
          expectedCompletionAt: new Date(data.expectedCompletionAt).toISOString(),
        }),
      }
      return api.post('/processes', payload)
    },
    onSuccess: (res) => {
      qc.invalidateQueries({ queryKey: ['processes'] })
      toast.success('Process created')
      router.push(`/processes/${res.data.data.id}`)
    },
    onError: (err: any) => toast.error(err.response?.data?.error ?? 'Failed to create process'),
  })

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/processes" className="text-gray-400 hover:text-gray-600 transition-colors">
          <ChevronLeft className="w-5 h-5" />
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">New Process</h1>
      </div>

      <form onSubmit={handleSubmit((d) => createProcess.mutate(d))} className="space-y-5">
        {/* Title */}
        <div className="bg-white rounded-xl border p-5 space-y-4">
          <h2 className="font-semibold text-gray-900">Job Details</h2>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Job title <span className="text-red-500">*</span>
            </label>
            <input
              {...register('title')}
              className={inputClass}
              placeholder="e.g. BMW 320i Full Service"
            />
            {errors.title && <p className="mt-1 text-xs text-red-500">{errors.title.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Client <span className="text-red-500">*</span>
            </label>
            <select {...register('clientId')} className={inputClass}>
              <option value="">— Select a client —</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}{c.phone ? ` (${c.phone})` : ''}
                </option>
              ))}
            </select>
            {errors.clientId && <p className="mt-1 text-xs text-red-500">{errors.clientId.message}</p>}
            {clients.length === 0 && (
              <p className="mt-1 text-xs text-gray-400">
                No clients yet.{' '}
                <Link href="/clients" className="text-blue-600 hover:underline">
                  Add a client first.
                </Link>
              </p>
            )}
          </div>
        </div>

        {/* Template */}
        <div className="bg-white rounded-xl border p-5 space-y-4">
          <h2 className="font-semibold text-gray-900">Workflow Template</h2>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Template <span className="text-gray-400 font-normal">(optional)</span>
            </label>
            <select {...register('templateId')} className={inputClass}>
              <option value="">— No template (manual stages) —</option>
              {templates.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
            <p className="mt-1 text-xs text-gray-400">
              Selecting a template pre-fills the stage workflow for this job type.
            </p>
          </div>

          {selectedTemplate && (
            <div>
              <p className="text-xs font-medium text-gray-500 mb-2">Stages in this template:</p>
              <div className="flex flex-wrap gap-1.5">
                {selectedTemplate.stages.map((s) => (
                  <span
                    key={s.id}
                    className="text-xs px-2 py-0.5 rounded-full text-white"
                    style={{ backgroundColor: s.color }}
                  >
                    {s.name}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Cost & timing */}
        <div className="bg-white rounded-xl border p-5 space-y-4">
          <h2 className="font-semibold text-gray-900">Cost & Timeline</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Total cost <span className="text-gray-400 font-normal">(optional)</span>
              </label>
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
              Expected completion date <span className="text-gray-400 font-normal">(optional)</span>
            </label>
            <input
              {...register('expectedCompletionAt')}
              type="datetime-local"
              className={inputClass}
            />
          </div>
        </div>

        <div className="flex items-center gap-3 justify-end">
          <Link
            href="/processes"
            className="border px-5 py-2.5 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={createProcess.isPending}
            className="bg-blue-600 text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            {createProcess.isPending ? 'Creating...' : 'Create process'}
          </button>
        </div>
      </form>
    </div>
  )
}
