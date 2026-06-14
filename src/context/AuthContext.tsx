import * as React from 'react'
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut as fbSignOut,
  type User,
} from 'firebase/auth'
import { doc, getDoc } from 'firebase/firestore'
import { auth, db } from '@/lib/firebase'

export const NOT_ADMIN_ERROR = 'auth/not-admin'

export class NotAdminError extends Error {
  code = NOT_ADMIN_ERROR
  constructor() {
    super('Acesso restrito a administradores.')
    this.name = 'NotAdminError'
  }
}

interface AuthContextValue {
  user: User | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = React.createContext<AuthContextValue | null>(null)

async function isAdmin(uid: string): Promise<boolean> {
  const snap = await getDoc(doc(db, 'usuarios', uid))
  if (!snap.exists()) return false
  const data = snap.data() as { perfil?: unknown }
  return data.perfil === 'admin'
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<User | null>(null)
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      if (!u) {
        setUser(null)
        setLoading(false)
        return
      }
      try {
        const allowed = await isAdmin(u.uid)
        if (!allowed) {
          await fbSignOut(auth)
          setUser(null)
        } else {
          setUser(u)
        }
      } catch {
        // On Firestore failure, fail closed: treat as not authorized.
        await fbSignOut(auth).catch(() => {})
        setUser(null)
      } finally {
        setLoading(false)
      }
    })
    return unsub
  }, [])

  const signIn = React.useCallback(async (email: string, password: string) => {
    const cred = await signInWithEmailAndPassword(auth, email, password)
    const allowed = await isAdmin(cred.user.uid)
    if (!allowed) {
      await fbSignOut(auth)
      throw new NotAdminError()
    }
  }, [])

  const signOut = React.useCallback(async () => {
    await fbSignOut(auth)
  }, [])

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = React.useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
