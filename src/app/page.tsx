'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuthStore } from '@/store/auth'
import {
  CheckCircle,
  Wrench,
  Smartphone,
  Truck,
  Home,
  Sofa,
  ArrowRight,
  BarChart3,
  Share2,
  Bell,
  Star,
  ChevronRight,
} from 'lucide-react'

const features = [
  {
    icon: Share2,
    title: 'Shareable Tracking Links',
    description:
      'Give every client a live tracking URL. They see exactly which stage their job is at — no calls, no chasing.',
  },
  {
    icon: Bell,
    title: 'Stage-by-Stage Updates',
    description:
      'Move jobs through your workflow in one click. Add internal notes or client-visible updates at each stage.',
  },
  {
    icon: BarChart3,
    title: 'Business Analytics',
    description:
      'Track completion rates, average turnaround time, and customer satisfaction scores across your workshop.',
  },
  {
    icon: Star,
    title: 'Built-in Client Feedback',
    description:
      'Collect star ratings and comments automatically when a job is marked complete. No third-party tools needed.',
  },
]

const industries = [
  { icon: Wrench, label: 'Auto Repair' },
  { icon: Smartphone, label: 'Electronics Repair' },
  { icon: Sofa, label: 'Furniture' },
  { icon: Truck, label: 'Logistics' },
  { icon: Home, label: 'Home Services' },
]

const steps = [
  {
    step: '01',
    title: 'Create a process',
    description: 'Log the job, select the client, and choose a workflow template matching your service type.',
  },
  {
    step: '02',
    title: 'Share the tracking link',
    description: 'Send the client a unique URL. They can check progress at any time — no login required.',
  },
  {
    step: '03',
    title: 'Advance through stages',
    description: 'Move the job forward as work progresses. Clients see updates in real time.',
  },
]

export default function LandingPage() {
  const router = useRouter()
  const token = useAuthStore((s) => s.token)

  useEffect(() => {
    if (token) router.replace('/dashboard')
  }, [token, router])

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Nav */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur border-b">
        <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
          <span className="text-lg font-bold text-gray-900">GiyantTrace</span>
          <nav className="hidden md:flex items-center gap-6 text-sm text-gray-600">
            <a href="#how-it-works" className="hover:text-gray-900 transition-colors">How it works</a>
            <a href="#features" className="hover:text-gray-900 transition-colors">Features</a>
            <a href="#industries" className="hover:text-gray-900 transition-colors">Industries</a>
          </nav>
          <div className="flex items-center gap-3">
            <Link href="/login" className="text-sm text-gray-600 hover:text-gray-900 font-medium transition-colors">
              Sign in
            </Link>
            <Link
              href="/register"
              className="bg-blue-600 text-white text-sm px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors"
            >
              Start free trial
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="bg-gradient-to-b from-blue-50/60 to-white pt-20 pb-16 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <span className="inline-block bg-blue-100 text-blue-700 text-xs font-semibold px-3 py-1 rounded-full mb-5 tracking-wide uppercase">
            Real-time job tracking
          </span>
          <h1 className="text-5xl md:text-6xl font-extrabold text-gray-900 leading-tight tracking-tight">
            Your clients always know{' '}
            <span className="text-blue-600">where their job stands</span>
          </h1>
          <p className="mt-6 text-xl text-gray-500 max-w-2xl mx-auto leading-relaxed">
            GiyantTrace gives service businesses a simple way to track jobs through every stage and let clients follow
            progress live — without a single phone call.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/register"
              className="flex items-center gap-2 bg-blue-600 text-white px-7 py-3.5 rounded-xl font-semibold text-base hover:bg-blue-700 transition-colors shadow-sm"
            >
              Start free — 14 days <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href="#how-it-works"
              className="flex items-center gap-2 border px-7 py-3.5 rounded-xl font-semibold text-base text-gray-700 hover:bg-gray-50 transition-colors"
            >
              See how it works
            </a>
          </div>
          <p className="mt-5 text-sm text-gray-400">No credit card required. Cancel any time.</p>
        </div>

        {/* Mock dashboard preview */}
        <div className="max-w-4xl mx-auto mt-14">
          <div className="bg-white border rounded-2xl shadow-xl overflow-hidden">
            <div className="bg-gray-100 border-b px-4 py-3 flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-red-400" />
              <div className="w-3 h-3 rounded-full bg-yellow-400" />
              <div className="w-3 h-3 rounded-full bg-green-400" />
              <div className="ml-4 bg-white rounded-md px-4 py-1 text-xs text-gray-400 flex-1 max-w-xs">
                giyanttrace.com/dashboard
              </div>
            </div>
            <div className="flex h-48">
              <div className="w-44 bg-gray-50 border-r p-3 space-y-1">
                {['Dashboard', 'Processes', 'Clients', 'Templates', 'Analytics'].map((item, i) => (
                  <div
                    key={item}
                    className={`px-3 py-2 rounded-lg text-xs font-medium ${
                      i === 1 ? 'bg-blue-50 text-blue-700' : 'text-gray-500'
                    }`}
                  >
                    {item}
                  </div>
                ))}
              </div>
              <div className="flex-1 p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="h-4 bg-gray-200 rounded w-24" />
                  <div className="h-7 bg-blue-600 rounded-lg w-28" />
                </div>
                <div className="space-y-2">
                  {[80, 45, 100, 20].map((pct, i) => (
                    <div key={i} className="flex items-center gap-3 bg-gray-50 rounded-lg px-3 py-2.5">
                      <div className="w-16 h-2 bg-gray-200 rounded" />
                      <div className="flex-1 h-1.5 bg-gray-200 rounded-full">
                        <div className="h-full bg-blue-500 rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                      <div className="w-12 h-2 bg-gray-200 rounded" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="py-20 px-6 bg-white">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-gray-900">Up and running in minutes</h2>
            <p className="mt-3 text-gray-500">Three steps to give your clients real-time visibility</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {steps.map((s) => (
              <div key={s.step} className="flex flex-col items-start">
                <span className="text-5xl font-black text-blue-100 leading-none mb-4">{s.step}</span>
                <h3 className="text-lg font-bold text-gray-900 mb-2">{s.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{s.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 px-6 bg-gray-50">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-gray-900">Everything your team needs</h2>
            <p className="mt-3 text-gray-500">Built for service businesses that want to stop chasing clients</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {features.map((f) => (
              <div key={f.title} className="bg-white rounded-2xl border p-6 flex gap-4">
                <div className="bg-blue-50 p-3 rounded-xl h-fit">
                  <f.icon className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 mb-1">{f.title}</h3>
                  <p className="text-sm text-gray-500 leading-relaxed">{f.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Industries */}
      <section id="industries" className="py-20 px-6 bg-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-3">Built for your industry</h2>
          <p className="text-gray-500 mb-10">Pre-built workflow templates for common service types</p>
          <div className="flex flex-wrap justify-center gap-4">
            {industries.map((ind) => (
              <div
                key={ind.label}
                className="flex items-center gap-3 bg-gray-50 border rounded-xl px-5 py-3.5 text-sm font-medium text-gray-700 hover:border-blue-300 hover:bg-blue-50 transition-colors cursor-default"
              >
                <ind.icon className="w-4 h-4 text-blue-600" />
                {ind.label}
              </div>
            ))}
            <div className="flex items-center gap-2 bg-gray-50 border rounded-xl px-5 py-3.5 text-sm font-medium text-gray-500">
              <CheckCircle className="w-4 h-4" /> Custom workflows
            </div>
          </div>
        </div>
      </section>

      {/* Stats strip */}
      <section className="py-12 px-6 bg-blue-600">
        <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 text-white text-center">
          {[
            { value: '500+', label: 'Businesses onboarded' },
            { value: '12k+', label: 'Jobs tracked monthly' },
            { value: '4.8★', label: 'Average client rating' },
          ].map((stat) => (
            <div key={stat.label}>
              <p className="text-3xl font-black">{stat.value}</p>
              <p className="text-blue-200 text-sm mt-1">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-6 bg-gray-50">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-4xl font-extrabold text-gray-900 mb-4">
            Ready to stop fielding status calls?
          </h2>
          <p className="text-gray-500 mb-8 text-lg">
            Start tracking jobs and sharing live updates with clients today.
          </p>
          <Link
            href="/register"
            className="inline-flex items-center gap-2 bg-blue-600 text-white px-8 py-4 rounded-xl font-bold text-base hover:bg-blue-700 transition-colors shadow-sm"
          >
            Start your free trial <ChevronRight className="w-5 h-5" />
          </Link>
          <p className="mt-4 text-sm text-gray-400">14 days free. No credit card needed.</p>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t py-8 px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-gray-400">
          <span className="font-bold text-gray-700">GiyantTrace</span>
          <div className="flex items-center gap-6">
            <Link href="/login" className="hover:text-gray-600 transition-colors">Sign in</Link>
            <Link href="/register" className="hover:text-gray-600 transition-colors">Register</Link>
          </div>
          <span>© {new Date().getFullYear()} GiyantTrace. All rights reserved.</span>
        </div>
      </footer>
    </div>
  )
}
