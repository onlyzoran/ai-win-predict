import { renderHook, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useLeague } from './useLeague'

function jsonResponse(data: unknown) {
  return {
    ok: true,
    json: async () => data,
  }
}

function errorResponse(status = 500) {
  return {
    ok: false,
    status,
    json: async () => ({}),
  }
}

describe('useLeague', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('loads a league by id', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn<(input: RequestInfo | URL) => Promise<unknown>>(async (input) => {
        const url = String(input)
        if (url.endsWith('leagues.json')) {
          return jsonResponse([
            {
              id: 'epl',
              title: 'Premier League',
              sport: 'football',
              file: 'epl.json',
              startDate: '2026-01-01',
              endDate: '2026-12-31',
              popularPriority: 1,
            },
          ])
        }
        if (url.endsWith('epl.json')) {
          return jsonResponse([{ team: 'Arsenal', win_predict: 40 }])
        }
        return errorResponse(404)
      }),
    )

    const { result } = renderHook(() => useLeague('epl'))
    await waitFor(() => expect(result.current.isLoading).toBe(false))

    expect(result.current.notFound).toBe(false)
    expect(result.current.loadError).toBeNull()
    expect(result.current.league?.title).toBe('Premier League')
    expect(result.current.league?.teams[0]?.name).toBe('Arsenal')
    expect(result.current.league?.teams[0]?.standings).toBeUndefined()
  })

  it('merges optional history standings when available', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn<(input: RequestInfo | URL) => Promise<unknown>>(async (input) => {
        const url = String(input)
        if (url.endsWith('leagues.json')) {
          return jsonResponse([
            {
              id: 'mlb-world-series-26',
              title: 'MLB World Series',
              sport: 'baseball',
              file: 'mlb-world-series-26.json',
              startDate: '2026-03-26',
              endDate: '2026-11-01',
              popularPriority: 130,
            },
          ])
        }
        if (url.endsWith('mlb-world-series-26.json')) {
          return jsonResponse([{ team: 'Milwaukee Brewers', win_predict: 18 }])
        }
        if (url.endsWith('history/mlb-world-series-26/latest.json')) {
          return jsonResponse({
            leagueId: 'mlb-world-series-26',
            date: '2026-08-03',
            metric: 'wins',
            standings: [
              {
                team: 'Milwaukee Brewers',
                played: 111,
                wins: 69,
                losses: 42,
                winPercent: 0.6216216,
                playoffSeed: 1,
                group: 'National League',
              },
            ],
          })
        }
        return errorResponse(404)
      }),
    )

    const { result } = renderHook(() => useLeague('mlb-world-series-26'))
    await waitFor(() => expect(result.current.isLoading).toBe(false))

    expect(result.current.loadError).toBeNull()
    expect(result.current.league?.layout).toBe('legacy')
    expect(result.current.league?.teams[0]?.standings).toEqual({
      group: 'National League',
      playoffSeed: 1,
      played: 111,
      wins: 69,
      losses: 42,
      winPercent: 0.6216216,
    })
  })

  it('loads contests layout via predictions, facts, and participants', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn<(input: RequestInfo | URL) => Promise<unknown>>(async (input) => {
        const url = String(input)
        if (url.endsWith('leagues.json')) {
          return jsonResponse([
            {
              id: 'mlb-world-series-26',
              title: 'MLB World Series',
              sport: 'baseball',
              layout: 'contests',
              contestPath: 'contests/mlb-world-series-26',
              startDate: '2026-03-26',
              endDate: '2026-11-01',
              popularPriority: 130,
            },
          ])
        }
        if (url.endsWith('contests/mlb-world-series-26/predictions/latest.json')) {
          return jsonResponse({
            kind: 'prediction',
            contestId: 'mlb-world-series-26',
            date: '2026-08-11',
            items: [{ participantId: 'milwaukee-brewers', probability: 18 }],
          })
        }
        if (url.endsWith('contests/mlb-world-series-26/facts/latest.json')) {
          return jsonResponse({
            kind: 'standings',
            contestId: 'mlb-world-series-26',
            date: '2026-08-11',
            metric: 'wins',
            rows: [
              {
                participantId: 'milwaukee-brewers',
                played: 111,
                wins: 69,
                losses: 42,
                winPercent: 0.6216216,
                playoffSeed: 1,
                group: 'National League',
              },
            ],
          })
        }
        if (url.endsWith('contests/mlb-world-series-26/participants.json')) {
          return jsonResponse({
            contestId: 'mlb-world-series-26',
            participants: [{ id: 'milwaukee-brewers', name: 'Milwaukee Brewers' }],
          })
        }
        return errorResponse(404)
      }),
    )

    const { result } = renderHook(() => useLeague('mlb-world-series-26'))
    await waitFor(() => expect(result.current.isLoading).toBe(false))

    expect(result.current.loadError).toBeNull()
    expect(result.current.league?.layout).toBe('contests')
    expect(result.current.league?.contestPath).toBe('contests/mlb-world-series-26')
    expect(result.current.league?.teams[0]?.id).toBe('milwaukee-brewers')
    expect(result.current.league?.teams[0]?.name).toBe('Milwaukee Brewers')
    expect(result.current.league?.teams[0]?.standings).toEqual({
      group: 'National League',
      playoffSeed: 1,
      played: 111,
      wins: 69,
      losses: 42,
      winPercent: 0.6216216,
    })
  })

  it('marks unknown ids as not found', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn<(input: RequestInfo | URL) => Promise<unknown>>(async (input) => {
        if (String(input).endsWith('leagues.json')) {
          return jsonResponse([])
        }
        return errorResponse(404)
      }),
    )

    const { result } = renderHook(() => useLeague('missing'))
    await waitFor(() => expect(result.current.isLoading).toBe(false))

    expect(result.current.notFound).toBe(true)
    expect(result.current.league).toBeNull()
  })
})
