import React, { createContext, useContext, useEffect, useRef } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { useCartStore } from '@/stores/cartStore'
import type { Session, User } from '@supabase/supabase-js'
import type { Profile } from '@/types/database'

interface AuthContextValue {
  user: User | null
  session: Session | null
  profile: Profile | null
  loading: boolean
  isAdmin: boolean
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const auth = useAuth()
  const syncCartForUser = useCartStore((s) => s.syncCartForUser)
  const clearCartOnLogout = useCartStore((s) => s.clearCartOnLogout)
  const prevUserId = useRef<string | null | undefined>(undefined)

  useEffect(() => {
    if (auth.loading) return
    const currentId = auth.user?.id ?? null
    if (currentId === prevUserId.current) return

    if (currentId) {
      syncCartForUser(currentId)
    } else if (prevUserId.current) {
      clearCartOnLogout()
    }
    prevUserId.current = currentId
  }, [auth.user?.id, auth.loading, syncCartForUser, clearCartOnLogout])

  return <AuthContext.Provider value={auth}>{children}</AuthContext.Provider>
}

export function useAuthContext(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuthContext must be used within AuthProvider')
  return ctx
}
