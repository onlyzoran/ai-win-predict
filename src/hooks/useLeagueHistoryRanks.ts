import { useCallback, useEffect, useState } from 'react'
import { fetchHistoryDaysOptional, fetchHistorySnapshot } from '@/lib/leagueData'
import { buildRankSeries, sampleHistoryDates, type RankSeries } from '@/lib/historyRank'

export function useLeagueHistoryRanks(id: string | undefined) {
  const [series, setSeries] = useState<RankSeries | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setSeries(null)
    setError(null)

    if (!id) {
      setIsLoading(false)
      return
    }

    setIsLoading(true)

    try {
      const daysIndex = await fetchHistoryDaysOptional(id)
      if (!daysIndex || daysIndex.count <= 1 || daysIndex.days.length <= 1) {
        setSeries(null)
        return
      }

      const dates = sampleHistoryDates(daysIndex.days)
      const snapshots = await Promise.all(dates.map((date) => fetchHistorySnapshot(id, date)))
      const built = buildRankSeries(snapshots)
      setSeries(built.points.length > 1 ? built : null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load history')
      setSeries(null)
    } finally {
      setIsLoading(false)
    }
  }, [id])

  useEffect(() => {
    void load()
  }, [load])

  return {
    series,
    isLoading,
    error,
    reload: load,
  }
}
