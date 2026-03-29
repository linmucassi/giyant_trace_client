'use client'

import { useAuthStore } from '@/store/auth'
import { useRouter } from 'next/navigation'
import { LogOut, User } from 'lucide-react'

export function DashboardHeader() {
  const { user, logout } = useAuthStore()
  const router = useRouter()

  return (
    <header className="bg-white border-b px-6 py-3 flex items-center justify-end gap-3">
      {user && (
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <div className="w-7 h-7 bg-blue-100 rounded-full flex items-center justify-center">
              <User className="w-4 h-4 text-blue-600" />
            </div>
            <span>{user.name}</span>
          </div>
          <button
            onClick={() => { logout(); router.push('/login') }}
            className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign out
          </button>
        </div>
      )}
    </header>
  )
}
