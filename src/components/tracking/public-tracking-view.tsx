'use client'

import { useQuery, useMutation } from '@tanstack/react-query'
import { publicApi } from '@/lib/api'
import { format } from 'date-fns'
import { useState } from 'react'
import { toast } from 'sonner'
import { CheckCircle2, Clock, Circle, Star } from 'lucide-react'

type StageStatus = 'pending' | 'active' | 'completed' | 'skipped'

type PublicProcess = {
  id: string
  title: string
  referenceNumber: string
  status: string
  progressPercentage: number
  client: { name: string }
  expectedCompletionAt?: string
  workspace: { name: string; logoUrl?: string; primaryColor: string }
  stages: Array<{
    id: string; name: string; status: StageStatus; order: number
    completedAt?: string
    updates: Array<{ id: string; content: string; createdAt: string }>
  }>
}

function StageIcon({ status }: { status: StageStatus }) {
  if (status === 'completed') return <CheckCircle2 className="w-5 h-5 text-green-500" />
  if (status === 'active') return <Clock className="w-5 h-5 text-blue-500 animate-pulse" />
  return <Circle className="w-5 h-5 text-gray-300" />
}

export function PublicTrackingView({ token }: { token: string }) {
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false)

  const { data: process, isLoading, error } = useQuery<PublicProcess>({
    queryKey: ['track', token],
    queryFn: () => publicApi.get(`/track/${token}`).then((r) => r.data.data),
    refetchInterval: 30000,
  })

  const feedbackMutation = useMutation({
    mutationFn: (data: { rating: number; comment: string }) =>
      publicApi.post(`/track/${token}/feedback`, data),
    onSuccess: () => { setFeedbackSubmitted(true); toast.success('Thank you for your feedback!') },
  })

  if (isLoading) return <div className="min-h-screen flex items-center justify-center"><p className="text-gray-400">Loading your status...</p></div>

  if (error || !process) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <h1 className="text-xl font-semibold text-gray-800">Process not found</h1>
        <p className="text-gray-500 mt-2">The tracking link may be invalid or expired.</p>
      </div>
    </div>
  )

  const color = process.workspace.primaryColor

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center gap-3">
          {process.workspace.logoUrl ? (
            <img src={process.workspace.logoUrl} alt={process.workspace.name} className="h-8 w-8 rounded-lg object-cover" />
          ) : (
            <div className="h-8 w-8 rounded-lg flex items-center justify-center text-white text-sm font-bold" style={{ backgroundColor: color }}>
              {process.workspace.name[0]}
            </div>
          )}
          <span className="font-semibold text-gray-900">{process.workspace.name}</span>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-8 space-y-6">
        <div className="bg-white rounded-2xl border p-6">
          <p className="text-xs text-gray-400 font-mono mb-1">{process.referenceNumber}</p>
          <h1 className="text-xl font-bold text-gray-900">{process.title}</h1>
          <p className="text-sm text-gray-500 mt-0.5">For {process.client.name}</p>
          <div className="mt-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-600">Progress</span>
              <span className="text-sm font-bold">{process.progressPercentage}%</span>
            </div>
            <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
              <div className="h-full rounded-full transition-all duration-700" style={{ width: `${process.progressPercentage}%`, backgroundColor: color }} />
            </div>
          </div>
          {process.expectedCompletionAt && (
            <p className="text-sm text-gray-500 mt-3">
              Expected: <span className="font-medium text-gray-700">{format(new Date(process.expectedCompletionAt), 'EEEE, MMMM d, yyyy')}</span>
            </p>
          )}
        </div>

        <div className="bg-white rounded-2xl border p-6">
          <h2 className="font-semibold text-gray-900 mb-5">Status Timeline</h2>
          <div className="space-y-0">
            {process.stages.map((stage, i) => (
              <div key={stage.id} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <StageIcon status={stage.status} />
                  {i < process.stages.length - 1 && (
                    <div className={`w-0.5 flex-1 mt-1 mb-1 min-h-[24px] ${stage.status === 'completed' ? 'bg-green-200' : 'bg-gray-100'}`} />
                  )}
                </div>
                <div className={`pb-6 flex-1 ${i === process.stages.length - 1 ? 'pb-0' : ''}`}>
                  <div className="flex items-center justify-between gap-2 pt-0.5">
                    <span className={`text-sm font-medium ${stage.status === 'pending' ? 'text-gray-400' : 'text-gray-900'}`}>{stage.name}</span>
                    {stage.completedAt && <span className="text-xs text-gray-400">{format(new Date(stage.completedAt), 'MMM d')}</span>}
                    {stage.status === 'active' && <span className="text-xs text-blue-600 font-medium">In progress</span>}
                  </div>
                  {stage.updates.length > 0 && (
                    <div className="mt-2 space-y-1.5">
                      {stage.updates.map((u) => (
                        <div key={u.id} className="bg-gray-50 rounded-xl px-3 py-2.5">
                          <p className="text-sm text-gray-700">{u.content}</p>
                          <p className="text-xs text-gray-400 mt-1">{format(new Date(u.createdAt), 'MMM d, HH:mm')}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {process.status === 'completed' && !feedbackSubmitted && (
          <div className="bg-white rounded-2xl border p-6">
            <h2 className="font-semibold text-gray-900 mb-1">How was our service?</h2>
            <p className="text-sm text-gray-500 mb-4">Your feedback helps us improve.</p>
            <div className="flex gap-2 mb-4">
              {[1, 2, 3, 4, 5].map((r) => (
                <button key={r} onClick={() => setRating(r)} className="transition-transform hover:scale-110">
                  <Star className={`w-8 h-8 ${r <= rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
                </button>
              ))}
            </div>
            <textarea value={comment} onChange={(e) => setComment(e.target.value)}
              placeholder="Tell us about your experience (optional)" rows={3}
              className="w-full border rounded-xl px-3 py-2.5 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500" />
            <button onClick={() => feedbackMutation.mutate({ rating, comment })}
              disabled={rating === 0 || feedbackMutation.isPending}
              className="mt-3 w-full py-2.5 rounded-xl text-white font-medium disabled:opacity-50"
              style={{ backgroundColor: color }}>
              Submit Feedback
            </button>
          </div>
        )}

        {feedbackSubmitted && (
          <div className="bg-green-50 border border-green-100 rounded-2xl p-5 text-center">
            <CheckCircle2 className="w-8 h-8 text-green-500 mx-auto mb-2" />
            <p className="font-medium text-green-800">Thank you for your feedback!</p>
          </div>
        )}

        <p className="text-center text-xs text-gray-400 pb-4">Powered by GiyantTrace</p>
      </div>
    </div>
  )
}
