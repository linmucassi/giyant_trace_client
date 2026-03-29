import type { Metadata } from 'next'
import { PublicTrackingView } from '@/components/tracking/public-tracking-view'

export const metadata: Metadata = { title: 'Track Your Service' }

export default function TrackingPage({ params }: { params: { token: string } }) {
  return <PublicTrackingView token={params.token} />
}
