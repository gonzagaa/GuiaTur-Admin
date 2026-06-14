import * as React from 'react'
import { useLocation, useNavigate, type Location } from 'react-router-dom'
import { FirebaseError } from 'firebase/app'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { useAuth, NotAdminError, NOT_ADMIN_ERROR } from '@/context/AuthContext'

function friendlyError(err: unknown): string {
  if (err instanceof NotAdminError) {
    return 'Acesso restrito a administradores.'
  }
  if (err instanceof FirebaseError) {
    if (err.code === NOT_ADMIN_ERROR) {
      return 'Acesso restrito a administradores.'
    }
    switch (err.code) {
      case 'auth/invalid-credential':
      case 'auth/invalid-email':
      case 'auth/user-not-found':
      case 'auth/wrong-password':
        return 'E-mail ou senha inválidos'
      case 'auth/user-disabled':
        return 'Esta conta está desativada'
      case 'auth/too-many-requests':
        return 'Muitas tentativas. Tente novamente em alguns minutos.'
      case 'auth/network-request-failed':
        return 'Falha de conexão. Verifique sua internet.'
      default:
        return 'Não foi possível entrar. Tente novamente.'
    }
  }
  return 'Não foi possível entrar. Tente novamente.'
}

export function LoginPage() {
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation() as Location & { state?: { from?: string } }
  const [email, setEmail] = React.useState('')
  const [password, setPassword] = React.useState('')
  const [submitting, setSubmitting] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      await signIn(email.trim(), password)
      const dest = location.state?.from ?? '/cidades'
      navigate(dest, { replace: true })
    } catch (err) {
      setError(friendlyError(err))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex h-full items-center justify-center p-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>GuiaTur Admin</CardTitle>
          <CardDescription>Entre com seu acesso de administrador</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="space-y-3">
            <div className="space-y-1">
              <Label htmlFor="email">E-mail</Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="password">Senha</Label>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            {error && (
              <div className="rounded-md border border-danger bg-danger/15 px-3 py-2 text-xs text-danger">
                {error}
              </div>
            )}
            <Button
              type="submit"
              className="w-full"
              disabled={submitting || !email || !password}
            >
              {submitting ? 'Entrando...' : 'Entrar'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
