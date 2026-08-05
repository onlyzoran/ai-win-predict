import { useCallback, useEffect, useState } from 'react'
import type { League } from '@/types/league'
import { loadLeagueById } from '@/lib/leagueData'

export function useLeague(id: string) {
  const [league, setLeague] = useState<League | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setIsLoading(true)
    setNotFound(false)
    setLoadError(null)
    setLeague(null)

    try {
      const result = await loadLeagueById(id)
      if (!result) {
        setNotFound(true)
      } else {
        setLeague(result)
      }
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : 'Failed to load data')
    } finally {
      setIsLoading(false)
    }
  }, [id])

  useEffect(() => {
    void load()
  }, [load])

  return {
    league,
    isLoading,
    notFound,
    loadError,
    reload: load,
  }
}
