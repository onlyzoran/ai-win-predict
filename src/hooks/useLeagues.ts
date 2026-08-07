import { useCallback, useEffect, useRef, useState } from 'react'
import type { LeagueEntry, LeagueManifest, LeagueSlot } from '@/types/league'
import {
  fetchLeaguesManifest,
  fetchJsonWithRetry,
  fetchStandingsOptional,
  toLeague,
  toSlot,
} from '@/lib/leagueData'

const INITIAL_BATCH_SIZE = 12

export function useLeagues() {
  const [slots, setSlots] = useState<LeagueSlot[]>([])
  const [configs, setConfigs] = useState<LeagueManifest[]>([])
  const [isManifestLoading, setIsManifestLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [failedConfigs, setFailedConfigs] = useState<LeagueManifest[]>([])
  const [loadingIds, setLoadingIds] = useState<string[]>([])
  const [isRetrying, setIsRetrying] = useState(false)

  const slotsRef = useRef(slots)
  const loadingIdsRef = useRef(loadingIds)
  const loadErrorRef = useRef(loadError)
  const configsRef = useRef(configs)
  const failedConfigsRef = useRef(failedConfigs)
  const isRetryingRef = useRef(isRetrying)

  slotsRef.current = slots
  loadingIdsRef.current = loadingIds
  loadErrorRef.current = loadError
  configsRef.current = configs
  failedConfigsRef.current = failedConfigs
  isRetryingRef.current = isRetrying

  const loadLeague = useCallback(async (config: LeagueManifest) => {
    const [entries, standings] = await Promise.all([
      fetchJsonWithRetry<LeagueEntry[]>(config.file),
      fetchStandingsOptional(config.id),
    ])
    setSlots((prev) =>
      prev.map((slot) =>
        slot.id === config.id ? { ...slot, league: toLeague(config, entries, standings) } : slot,
      ),
    )
  }, [])

  const loadLeagues = useCallback(
    async (configBatch: LeagueManifest[]) => {
      const pending = configBatch.filter(
        (config) =>
          !slotsRef.current.some((slot) => slot.id === config.id && slot.league) &&
          !loadingIdsRef.current.includes(config.id),
      )

      if (pending.length === 0) {
        return
      }

      setLoadingIds((prev) => [...prev, ...pending.map((config) => config.id)])

      for (const config of pending) {
        try {
          await loadLeague(config)
        } catch {
          setSlots((prev) => prev.filter((slot) => slot.id !== config.id))
          setFailedConfigs((prev) =>
            prev.some((failedConfig) => failedConfig.id === config.id)
              ? prev
              : [...prev, config],
          )
        } finally {
          setLoadingIds((prev) => prev.filter((loadingId) => loadingId !== config.id))
        }
      }
    },
    [loadLeague],
  )

  const loadNextBatch = useCallback(
    async (ids: string[]) => {
      if (loadErrorRef.current || ids.length === 0) {
        return
      }

      const configBatch = ids
        .map((id) => configsRef.current.find((config) => config.id === id))
        .filter((config): config is LeagueManifest => Boolean(config))

      await loadLeagues(configBatch)
    },
    [loadLeagues],
  )

  const retryFailed = useCallback(async () => {
    if (isRetryingRef.current || failedConfigsRef.current.length === 0) {
      return
    }

    setIsRetrying(true)
    const toRetry = failedConfigsRef.current
    setFailedConfigs([])
    setSlots((prev) => [...prev, ...toRetry.map(toSlot)])

    try {
      await loadLeagues(toRetry)
    } finally {
      setIsRetrying(false)
    }
  }, [loadLeagues])

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const nextConfigs = await fetchLeaguesManifest<LeagueManifest[]>()
        if (cancelled) return
        setConfigs(nextConfigs)
        setSlots(nextConfigs.map(toSlot))
        setIsManifestLoading(false)
      } catch (error) {
        if (cancelled) return
        setLoadError(error instanceof Error ? error.message : 'Failed to load data')
        setIsManifestLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  return {
    slots,
    isManifestLoading,
    loadError,
    initialBatchSize: INITIAL_BATCH_SIZE,
    isLoadingMore: loadingIds.length > 0,
    failedCount: failedConfigs.length,
    isRetrying,
    loadNextBatch,
    retryFailed,
  }
}
