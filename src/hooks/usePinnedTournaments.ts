import { useCallback } from 'react'
import { togglePinned } from '@/lib/tournaments'
import { useLocalStorage } from '@/hooks/useLocalStorage'

export function usePinnedTournaments() {
  const [pinnedTournaments, setPinnedTournaments] = useLocalStorage<string[]>(
    'pinnedTournaments',
    [],
  )

  const handlePin = useCallback(
    (id: string, pinned: boolean) => {
      setPinnedTournaments((prev) => togglePinned(prev, id, pinned))
    },
    [setPinnedTournaments],
  )

  return { pinnedTournaments, handlePin }
}
