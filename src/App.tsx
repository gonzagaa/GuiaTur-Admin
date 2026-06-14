import { Navigate, Route, Routes } from 'react-router-dom'
import { Sidebar } from '@/components/Sidebar'
import { CrudPage } from '@/components/CrudPage'
import { RequireAuth } from '@/components/RequireAuth'
import { AuthProvider, useAuth } from '@/context/AuthContext'
import { CitiesProvider, useCities } from '@/context/CitiesContext'
import { LoginPage } from '@/pages/Login'
import {
  citiesConfig,
  placesConfig,
  mostVisitedConfig,
  tourAgenciesConfig,
  hotelsConfig,
  exchangesConfig,
  riskZonesConfig,
} from '@/config/collections'

function CitiesRoute() {
  const { refresh } = useCities()
  return <CrudPage config={{ ...citiesConfig, onAfterSave: refresh }} />
}

function LoginRoute() {
  const { user, loading } = useAuth()
  if (loading) {
    return (
      <div className="flex h-full items-center justify-center text-sm text-muted">
        Carregando...
      </div>
    )
  }
  if (user) return <Navigate to="/cidades" replace />
  return <LoginPage />
}

function AdminShell() {
  return (
    <CitiesProvider>
      <div className="flex h-full">
        <Sidebar />
        <main className="flex-1 overflow-y-auto p-6">
          <Routes>
            <Route path="/" element={<Navigate to="/cidades" replace />} />
            <Route path="/cidades" element={<CitiesRoute />} />
            <Route path="/dicas" element={<CrudPage config={placesConfig} />} />
            <Route
              path="/mais-visitados"
              element={<CrudPage config={mostVisitedConfig} />}
            />
            <Route
              path="/agencias"
              element={<CrudPage config={tourAgenciesConfig} />}
            />
            <Route
              path="/hoteis"
              element={<CrudPage config={hotelsConfig} />}
            />
            <Route
              path="/intercambio"
              element={<CrudPage config={exchangesConfig} />}
            />
            <Route
              path="/zonas-risco"
              element={<CrudPage config={riskZonesConfig} />}
            />
            <Route path="*" element={<div>404</div>} />
          </Routes>
        </main>
      </div>
    </CitiesProvider>
  )
}

export function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<LoginRoute />} />
        <Route
          path="/*"
          element={
            <RequireAuth>
              <AdminShell />
            </RequireAuth>
          }
        />
      </Routes>
    </AuthProvider>
  )
}
