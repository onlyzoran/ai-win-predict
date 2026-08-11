import { useCallback, useEffect, useState } from 'react'
import { fetchHistoryDaysOptional, fetchHistorySnapshot } from '@/lib/leagueData'
import { buildRankSeries, sampleHistoryDates, type RankSeries } from '@/lib/historyRank'
import type { LeagueManifest, TournamentLayout } from '@/types/league'

export type LeagueHistorySource = {
  id?: string
  layout?: TournamentLayout
  contestPath?: string
}

export function useLeagueHistoryRanks(source: LeagueHistorySource | undefined) {
  const [series, setSeries] = useState<RankSeries | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const leagueId = source?.id
  const layout = source?.layout
  const contestPath = source?.contestPath

  const load = useCallback(async () => {
    setSeries(null)
    setError(null)

    if (!leagueId) {
      setIsLoading(false)
      return
    }

    const historySource: Pick<LeagueManifest, 'id' | 'layout' | 'contestPath'> = {
      id: leagueId,
      layout,
      contestPath,
    }

    setIsLoading(true)

    try {
      const daysIndex = await fetchHistoryDaysOptional(historySource)
      if (!daysIndex || daysIndex.count <= 1 || daysIndex.days.length <= 1) {
        setSeries(null)
        return
      }

      const dates = sampleHistoryDates(daysIndex.days)
      const snapshots = await Promise.all(
        dates.map((date) => fetchHistorySnapshot(historySource, date)),
      )
      const built = buildRankSeries(snapshots)
      setSeries(built.points.length > 1 ? built : null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load history')
      setSeries(null)
    } finally {
      setIsLoading(false)
    }
  }, [leagueId, layout, contestPath])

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
