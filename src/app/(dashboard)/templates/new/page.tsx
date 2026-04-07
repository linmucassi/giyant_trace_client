'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import Link from 'next/link'
import { ChevronLeft, Plus, Trash2, GripVertical } from 'lucide-react'

const schema = z.object({
  name: z.string().min(2, 'Template name is required'),
  industry: z.string().min(1, 'Please select an industry'),
  description: z.string().optional(),
})
type FormData = z.infer<typeof schema>

type Stage = {
  id: string
  name: string
  expectedDurationHours: number
  color: string
}

const STAGE_COLORS = [
  '#3B82F6', '#10B981', '#F59E0B', '#EF4444',
  '#8B5CF6', '#EC4899', '#14B8A6', '#F97316',
]

const industries = [
  { value: 'auto_repair', label: 'Auto Repair' },
  { value: 'electronics_repair', label: 'Electronics Repair' },
  { value: 'furniture', label: 'Furniture' },
  { value: 'logistics', label: 'Logistics' },
  { value: 'home_services', label: 'Home Services' },
  { value: 'custom', label: 'Custom / Other' },
]

const inputClass =
  'w-full border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'

let stageIdCounter = 1

function newStage(): Stage {
  return {
    id: `s-${stageIdCounter++}`,
    name: '',
    expectedDurationHours: 2,
    color: STAGE_COLORS[(stageIdCounter - 1) % STAGE_COLORS.length],
  }
}

export default function NewTemplatePage() {
  const router = useRouter()
  const qc = useQueryClient()
  const [stages, setStages] = useState<Stage[]>([newStage()])

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { industry: 'custom' },
  })

  const createTemplate = useMutation({
    mutationFn: (data: FormData) => {
      const payload = {
        name: data.name,
        industry: data.industry,
        ...(data.description && { description: data.description }),
        stages: stages.map((s, i) => ({
          name: s.name,
          order: i + 1,
          expectedDurationHours: s.expectedDurationHours,
          color: s.color,
        })),
      }
      return api.post('/templates', payload)
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['templates'] })
      toast.success('Template created')
      router.push('/templates')
    },
    onError: (err: any) => toast.error(err.response?.data?.error ?? 'Failed to create template'),
  })

  const addStage = () => setStages((prev) => [...prev, newStage()])

  const removeStage = (id: string) => {
    if (stages.length <= 1) return
    setStages((prev) => prev.filter((s) => s.id !== id))
  }

  const updateStage = (id: string, field: keyof Stage, value: string | number) => {
    setStages((prev) => prev.map((s) => (s.id === id ? { ...s, [field]: value } : s)))
  }

  const hasEmptyStage = stages.some((s) => !s.name.trim())

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/templates" className="text-gray-400 hover:text-gray-600 transition-colors">
          <ChevronLeft className="w-5 h-5" />
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">New Template</h1>
      </div>

      <form
        onSubmit={handleSubmit((d) => {
          if (hasEmptyStage) {
            toast.error('All stages must have a name')
            return
          }
          createTemplate.mutate(d)
        })}
        className="space-y-5"
      >
        {/* Template info */}
        <div className="bg-white rounded-xl border p-5 space-y-4">
          <h2 className="font-semibold text-gray-900">Template Details</h2>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Template name <span className="text-red-500">*</span>
            </label>
            <input
              {...register('name')}
              className={inputClass}
              placeholder="e.g. Standard Auto Repair"
            />
            {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Industry <span className="text-red-500">*</span>
            </label>
            <select {...register('industry')} className={inputClass}>
              {industries.map((ind) => (
                <option key={ind.value} value={ind.value}>{ind.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description <span className="text-gray-400 font-normal">(optional)</span>
            </label>
            <textarea
              {...register('description')}
              className={inputClass}
              rows={2}
              placeholder="Describe when to use this template..."
            />
          </div>
        </div>

        {/* Stages */}
        <div className="bg-white rounded-xl border p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-gray-900">Stages</h2>
            <span className="text-xs text-gray-400">{stages.length} stage{stages.length !== 1 ? 's' : ''}</span>
          </div>

          <div className="space-y-3">
            {stages.map((stage, index) => (
              <div
                key={stage.id}
                className="flex items-center gap-3 bg-gray-50 rounded-xl p-3"
              >
                <div className="text-gray-300 cursor-grab">
                  <GripVertical className="w-4 h-4" />
                </div>

                <div
                  className="w-4 h-4 rounded-full flex-shrink-0 cursor-pointer ring-2 ring-white ring-offset-1"
                  style={{ backgroundColor: stage.color }}
                  title="Stage color"
                />

                <input
                  value={stage.name}
                  onChange={(e) => updateStage(stage.id, 'name', e.target.value)}
                  className="flex-1 bg-white border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder={`Stage ${index + 1} name`}
                />

                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <input
                    type="number"
                    value={stage.expectedDurationHours}
                    onChange={(e) =>
                      updateStage(stage.id, 'expectedDurationHours', Number(e.target.value))
                    }
                    min={1}
                    className="w-16 bg-white border rounded-lg px-2 py-2 text-sm text-center focus:outline-none focus:ring-2 focus:ring-blue-500"
                    title="Expected hours"
                  />
                  <span className="text-xs text-gray-400 whitespace-nowrap">hrs</span>
                </div>

                <div className="flex gap-1 flex-shrink-0">
                  {STAGE_COLORS.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => updateStage(stage.id, 'color', color)}
                      className={`w-4 h-4 rounded-full transition-transform ${
                        stage.color === color ? 'scale-125 ring-2 ring-offset-1 ring-gray-400' : 'hover:scale-110'
                      }`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => removeStage(stage.id)}
                  disabled={stages.length <= 1}
                  className="text-gray-300 hover:text-red-400 disabled:opacity-30 transition-colors flex-shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={addStage}
            className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 font-medium transition-colors"
          >
            <Plus className="w-4 h-4" /> Add stage
          </button>

          {/* Preview */}
          {stages.some((s) => s.name.trim()) && (
            <div className="pt-3 border-t">
              <p className="text-xs text-gray-500 mb-2">Preview:</p>
              <div className="flex flex-wrap gap-1.5">
                {stages
                  .filter((s) => s.name.trim())
                  .map((s) => (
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

        <div className="flex items-center gap-3 justify-end">
          <Link
            href="/templates"
            className="border px-5 py-2.5 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={createTemplate.isPending}
            className="bg-blue-600 text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            {createTemplate.isPending ? 'Creating...' : 'Create template'}
          </button>
        </div>
      </form>
    </div>
  )
}
