import * as React from 'react'
import { listDocsOrdered, type WithId } from '@/lib/firestore'
import type { City } from '@/types'

interface CitiesContextValue {
  cities: WithId<City>[]
  loading: boolean
  refresh: () => Promise<void>
}

const CitiesContext = React.createContext<CitiesContextValue | null>(null)

export function CitiesProvider({ children }: { children: React.ReactNode }) {
  const [cities, setCities] = React.useState<WithId<City>[]>([])
  const [loading, setLoading] = React.useState(true)

  const refresh = React.useCallback(async () => {
    setLoading(true)
    try {
      const list = await listDocsOrdered<City>('cities')
      list.sort((a, b) => (a.cityName || '').localeCompare(b.cityName || ''))
      setCities(list)
    } finally {
      setLoading(false)
    }
  }, [])

  React.useEffect(() => {
    refresh()
  }, [refresh])

  return (
    <CitiesContext.Provider value={{ cities, loading, refresh }}>
      {children}
    </CitiesContext.Provider>
  )
}

export function useCities() {
  const ctx = React.useContext(CitiesContext)
  if (!ctx) throw new Error('useCities must be used within CitiesProvider')
  return ctx
}
