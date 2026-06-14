import { NavLink, useNavigate } from 'react-router-dom'
import {
  Building2,
  Lightbulb,
  Star,
  Briefcase,
  Hotel,
  Banknote,
  ShieldAlert,
  LogOut,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuth } from '@/context/AuthContext'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/toast'

const items = [
  { to: '/cidades', label: 'Cidades', icon: Building2 },
  { to: '/dicas', label: 'Dicas', icon: Lightbulb },
  { to: '/mais-visitados', label: 'Mais Visitados', icon: Star },
  { to: '/agencias', label: 'Agências', icon: Briefcase },
  { to: '/hoteis', label: 'Hotéis', icon: Hotel },
  { to: '/intercambio', label: 'Intercâmbio', icon: Banknote },
  { to: '/zonas-risco', label: 'Zonas de Risco', icon: ShieldAlert },
]

export function Sidebar() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const { toast } = useToast()

  const handleSignOut = async () => {
    try {
      await signOut()
      navigate('/login', { replace: true })
    } catch (err) {
      toast(`Erro ao sair: ${(err as Error).message}`, 'error')
    }
  }

  return (
    <aside className="w-60 shrink-0 border-r border-border bg-surface flex flex-col">
      <div className="px-4 py-5 border-b border-border">
        <div className="text-lg font-semibold text-foreground">GuiaTur</div>
        <div className="text-xs text-muted">Admin</div>
      </div>
      <nav className="p-2 space-y-1 flex-1 overflow-y-auto">
        {items.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors',
                isActive
                  ? 'bg-primary/15 text-primary'
                  : 'text-foreground hover:bg-surface-2',
              )
            }
          >
            <Icon className="h-4 w-4" />
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-border p-3 space-y-2">
        {user?.email && (
          <div
            className="text-xs text-muted truncate"
            title={user.email}
          >
            {user.email}
          </div>
        )}
        <Button
          variant="outline"
          size="sm"
          className="w-full justify-center"
          onClick={handleSignOut}
        >
          <LogOut className="h-3.5 w-3.5" />
          Sair
        </Button>
        <div className="text-[10px] text-muted">Firebase: guiatur-new</div>
      </div>
    </aside>
  )
}
