import { useEffect, useState } from 'react'
import {
  fetchSportsCatalog,
  getFallbackSportsCatalog,
  resolveSportsCatalog,
} from '@/lib/sportsData'
import type { SportCatalogItem } from '@/types/sport'

export function useSports() {
  const [sports, setSports] = useState<SportCatalogItem[]>(() => getFallbackSportsCatalog())
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const next = resolveSportsCatalog(await fetchSportsCatalog())
        if (cancelled) return
        setSports(next.length > 0 ? next : getFallbackSportsCatalog())
        setLoadError(null)
      } catch (error) {
        if (cancelled) return
        setSports(getFallbackSportsCatalog())
        setLoadError(error instanceof Error ? error.message : 'Failed to load sports')
      } finally {
        if (!cancelled) {
          setIsLoading(false)
        }
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  return {
    sports,
    isLoading,
    loadError,
  }
}
