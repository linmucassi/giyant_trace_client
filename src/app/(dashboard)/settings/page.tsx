'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { useAuthStore } from '@/store/auth'
import { toast } from 'sonner'
import { User, Building2, Lock, AlertTriangle } from 'lucide-react'

const profileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Enter a valid email'),
})

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: z.string().min(8, 'New password must be at least 8 characters'),
    confirmPassword: z.string().min(1, 'Please confirm your new password'),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })

const workspaceSchema = z.object({
  name: z.string().min(2, 'Workspace name must be at least 2 characters'),
  industry: z.string().min(1, 'Please select an industry'),
})

type ProfileData = z.infer<typeof profileSchema>
type PasswordData = z.infer<typeof passwordSchema>
type WorkspaceData = z.infer<typeof workspaceSchema>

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

export default function SettingsPage() {
  const { user, setAuth, token } = useAuthStore()
  const [activeTab, setActiveTab] = useState<'profile' | 'workspace' | 'password'>('profile')

  const profileForm = useForm<ProfileData>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: user?.name ?? '', email: user?.email ?? '' },
  })

  const passwordForm = useForm<PasswordData>({
    resolver: zodResolver(passwordSchema),
  })

  const workspaceForm = useForm<WorkspaceData>({
    resolver: zodResolver(workspaceSchema),
    defaultValues: { name: '', industry: 'custom' },
  })

  const updateProfile = useMutation({
    mutationFn: (data: ProfileData) => api.patch('/auth/profile', data),
    onSuccess: (res) => {
      if (token) setAuth(res.data.data, token)
      toast.success('Profile updated')
    },
    onError: (err: any) => toast.error(err.response?.data?.error ?? 'Update failed'),
  })

  const updatePassword = useMutation({
    mutationFn: (data: PasswordData) =>
      api.patch('/auth/password', {
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      }),
    onSuccess: () => {
      toast.success('Password changed')
      passwordForm.reset()
    },
    onError: (err: any) => toast.error(err.response?.data?.error ?? 'Password change failed'),
  })

  const updateWorkspace = useMutation({
    mutationFn: (data: WorkspaceData) => api.patch('/workspaces/current', data),
    onSuccess: () => toast.success('Workspace updated'),
    onError: (err: any) => toast.error(err.response?.data?.error ?? 'Update failed'),
  })

  const tabs = [
    { key: 'profile', label: 'Profile', icon: User },
    { key: 'workspace', label: 'Workspace', icon: Building2 },
    { key: 'password', label: 'Password', icon: Lock },
  ] as const

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Settings</h1>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 rounded-xl p-1 w-fit">
        {tabs.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeTab === key
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

      {/* Profile tab */}
      {activeTab === 'profile' && (
        <div className="bg-white rounded-xl border p-6">
          <h2 className="font-semibold text-gray-900 mb-5">Your Profile</h2>
          <form
            onSubmit={profileForm.handleSubmit((d) => updateProfile.mutate(d))}
            className="space-y-4"
          >
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Full name</label>
              <input {...profileForm.register('name')} className={inputClass} />
              {profileForm.formState.errors.name && (
                <p className="mt-1 text-xs text-red-500">{profileForm.formState.errors.name.message}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email address</label>
              <input {...profileForm.register('email')} type="email" className={inputClass} />
              {profileForm.formState.errors.email && (
                <p className="mt-1 text-xs text-red-500">{profileForm.formState.errors.email.message}</p>
              )}
            </div>
            <div className="pt-2">
              <button
                type="submit"
                disabled={updateProfile.isPending}
                className="bg-blue-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
              >
                {updateProfile.isPending ? 'Saving...' : 'Save changes'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Workspace tab */}
      {activeTab === 'workspace' && (
        <div className="bg-white rounded-xl border p-6">
          <h2 className="font-semibold text-gray-900 mb-5">Workspace Settings</h2>
          <form
            onSubmit={workspaceForm.handleSubmit((d) => updateWorkspace.mutate(d))}
            className="space-y-4"
          >
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Company / Workshop name
              </label>
              <input {...workspaceForm.register('name')} className={inputClass} placeholder="Jozi Auto Repairs" />
              {workspaceForm.formState.errors.name && (
                <p className="mt-1 text-xs text-red-500">{workspaceForm.formState.errors.name.message}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Industry</label>
              <select {...workspaceForm.register('industry')} className={inputClass}>
                {industries.map((ind) => (
                  <option key={ind.value} value={ind.value}>{ind.label}</option>
                ))}
              </select>
            </div>
            <div className="pt-2">
              <button
                type="submit"
                disabled={updateWorkspace.isPending}
                className="bg-blue-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
              >
                {updateWorkspace.isPending ? 'Saving...' : 'Save changes'}
              </button>
            </div>
          </form>

          <div className="mt-8 pt-6 border-t">
            <div className="flex items-start gap-3 p-4 bg-red-50 rounded-xl border border-red-100">
              <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-red-700 text-sm">Danger Zone</h3>
                <p className="text-sm text-red-600 mt-1">
                  Deleting your workspace is permanent and cannot be undone. All processes, clients,
                  and templates will be removed.
                </p>
                <button className="mt-3 text-sm text-red-600 font-medium border border-red-300 px-4 py-1.5 rounded-lg hover:bg-red-100 transition-colors">
                  Delete workspace
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Password tab */}
      {activeTab === 'password' && (
        <div className="bg-white rounded-xl border p-6">
          <h2 className="font-semibold text-gray-900 mb-5">Change Password</h2>
          <form
            onSubmit={passwordForm.handleSubmit((d) => updatePassword.mutate(d))}
            className="space-y-4"
          >
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Current password</label>
              <input
                {...passwordForm.register('currentPassword')}
                type="password"
                className={inputClass}
                placeholder="••••••••"
              />
              {passwordForm.formState.errors.currentPassword && (
                <p className="mt-1 text-xs text-red-500">
                  {passwordForm.formState.errors.currentPassword.message}
                </p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">New password</label>
              <input
                {...passwordForm.register('newPassword')}
                type="password"
                className={inputClass}
                placeholder="Min 8 characters"
              />
              {passwordForm.formState.errors.newPassword && (
                <p className="mt-1 text-xs text-red-500">
                  {passwordForm.formState.errors.newPassword.message}
                </p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Confirm new password</label>
              <input
                {...passwordForm.register('confirmPassword')}
                type="password"
                className={inputClass}
                placeholder="••••••••"
              />
              {passwordForm.formState.errors.confirmPassword && (
                <p className="mt-1 text-xs text-red-500">
                  {passwordForm.formState.errors.confirmPassword.message}
                </p>
              )}
            </div>
            <div className="pt-2">
              <button
                type="submit"
                disabled={updatePassword.isPending}
                className="bg-blue-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
              >
                {updatePassword.isPending ? 'Updating...' : 'Update password'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
