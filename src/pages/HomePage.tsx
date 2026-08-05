import { useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { SportFilter } from '@/components/SportFilter'
import { TeamProbabilityList } from '@/components/TeamProbabilityList'
import { TeamProbabilityListSkeleton } from '@/components/TeamProbabilityListSkeleton'
import { TournamentDetails } from '@/components/TournamentDetails'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { useLeagues } from '@/hooks/useLeagues'
import { useLocalStorage } from '@/hooks/useLocalStorage'
import { usePinnedTournaments } from '@/hooks/usePinnedTournaments'
import { getLocale } from '@/i18n'
import { filterSlots, sortSlotsWithPinned } from '@/lib/tournaments'
import type { SelectedLeague } from '@/types/league'
import type { SortMode } from '@/types/sort'
import type { Sport } from '@/types/sport'

export default function HomePage() {
  const { t } = useTranslation()
  const {
    slots,
    isManifestLoading,
    loadError,
    initialBatchSize,
    isLoadingMore,
    failedCount,
    isRetrying,
    loadNextBatch,
    retryFailed,
  } = useLeagues()
  const { pinnedTournaments, handlePin } = usePinnedTournaments()

  const [selectedSport, setSelectedSport] = useState<Sport | 'all'>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [sortMode, setSortMode] = useLocalStorage<SortMode>('tournamentSort', 'popular')
  const [visibleCount, setVisibleCount] = useState(initialBatchSize)
  const loadMoreTriggerRef = useRef<HTMLDivElement | null>(null)

  const [isPreviewOpen, setIsPreviewOpen] = useState(false)
  const [selectedLeague, setSelectedLeague] = useState<SelectedLeague | null>(null)

  const locale = getLocale()

  const filteredSlots = useMemo(
    () => filterSlots(slots, selectedSport, searchQuery),
    [slots, selectedSport, searchQuery],
  )

  const sortedSlots = useMemo(
    () => sortSlotsWithPinned(filteredSlots, pinnedTournaments, sortMode, locale),
    [filteredSlots, pinnedTournaments, sortMode, locale],
  )

  const visibleSlots = useMemo(
    () => sortedSlots.slice(0, visibleCount),
    [sortedSlots, visibleCount],
  )

  const hasPendingSlots = visibleSlots.some((slot) => !slot.league)
  const hasMore = sortedSlots.length > visibleCount

  const visibleIds = useMemo(() => visibleSlots.map((slot) => slot.id), [visibleSlots])

  useEffect(() => {
    if (isManifestLoading || loadError || visibleIds.length === 0) {
      return
    }
    void loadNextBatch(visibleIds)
  }, [isManifestLoading, loadError, visibleIds, loadNextBatch])

  useEffect(() => {
    setVisibleCount(initialBatchSize)
  }, [selectedSport, sortMode, initialBatchSize])

  useEffect(() => {
    setVisibleCount(initialBatchSize)
    if (!searchQuery.trim() || isManifestLoading || loadError) {
      return
    }
    void loadNextBatch(slots.map((slot) => slot.id))
  }, [searchQuery, initialBatchSize, isManifestLoading, loadError, loadNextBatch, slots])

  useEffect(() => {
    const node = loadMoreTriggerRef.current
    if (!node) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (
          entry?.isIntersecting &&
          hasMore &&
          !isManifestLoading &&
          !loadError &&
          !isLoadingMore
        ) {
          setVisibleCount((prev) => prev + initialBatchSize)
        }
      },
      { rootMargin: '200px 0px' },
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [hasMore, isManifestLoading, loadError, isLoadingMore, initialBatchSize, visibleSlots.length])

  return (
    <div className="flex flex-1 flex-col">
      <SportFilter
        sport={selectedSport}
        search={searchQuery}
        sort={sortMode}
        onSportChange={setSelectedSport}
        onSearchChange={setSearchQuery}
        onSortChange={setSortMode}
      />
      <main className="flex flex-1 flex-wrap items-start justify-start gap-4 px-4 py-4">
        {isManifestLoading ? (
          <>
            <span className="sr-only">{t('data.loading')}</span>
            {Array.from({ length: 6 }, (_, n) => (
              <TeamProbabilityListSkeleton key={n} />
            ))}
          </>
        ) : loadError ? (
          <p className="text-sm text-destructive">
            {t('data.error')}: {loadError}
          </p>
        ) : (
          <>
            {hasPendingSlots ? <span className="sr-only">{t('data.loading')}</span> : null}
            {failedCount > 0 ? (
              <div
                className="flex w-full flex-wrap items-center justify-between gap-3 rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive"
                role="alert"
              >
                <p>{t('data.partialError', { count: failedCount })}</p>
                <Button
                  variant="outline"
                  size="sm"
                  className="border-destructive/40 text-destructive hover:bg-destructive/10"
                  disabled={isRetrying}
                  onClick={() => void retryFailed()}
                >
                  {t('data.retry')}
                </Button>
              </div>
            ) : null}
            {visibleSlots.length === 0 ? (
              <p className="w-full py-8 text-center text-sm text-muted-foreground">
                {t('search.empty')}
              </p>
            ) : null}
            {visibleSlots.map((slot) =>
              slot.league ? (
                <TeamProbabilityList
                  key={slot.id}
                  id={slot.league.id}
                  title={slot.league.title}
                  fullTitle={slot.league.fullTitle}
                  teams={slot.league.teams}
                  progress={slot.league.progress}
                  startDate={slot.league.startDate}
                  endDate={slot.league.endDate}
                  icon={slot.league.icon}
                  pinned={pinnedTournaments.includes(slot.league.id)}
                  onPin={handlePin}
                  onPreview={(league) => {
                    setSelectedLeague(league)
                    setIsPreviewOpen(true)
                  }}
                />
              ) : (
                <TeamProbabilityListSkeleton key={slot.id} />
              ),
            )}
            {hasMore ? (
              <div ref={loadMoreTriggerRef} className="h-px w-full" aria-hidden="true" />
            ) : null}
          </>
        )}
      </main>

      <Sheet open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
        <SheetContent>
          <SheetHeader className="sr-only">
            <SheetTitle>{selectedLeague?.fullTitle || selectedLeague?.title}</SheetTitle>
          </SheetHeader>
          {selectedLeague ? (
            <div className="overflow-y-auto p-4">
              <TournamentDetails
                title={selectedLeague.title}
                fullTitle={selectedLeague.fullTitle}
                teams={selectedLeague.teams}
                progress={selectedLeague.progress}
                startDate={selectedLeague.startDate}
                endDate={selectedLeague.endDate}
                icon={selectedLeague.icon}
                compact
              />
            </div>
          ) : null}
        </SheetContent>
      </Sheet>
    </div>
  )
}
