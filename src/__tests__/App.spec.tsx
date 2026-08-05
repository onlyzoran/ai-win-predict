import { fireEvent, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AppRoutes } from '@/AppRoutes'
import { renderWithProviders } from '@/test/render'

vi.mock('@/components/WinProbabilityPieChart', () => ({
  WinProbabilityPieChart: () => <div data-testid="win-probability-pie" />,
}))

vi.mock('@/components/StandingsRankChart', () => ({
  StandingsRankChart: () => <div data-testid="standings-rank-chart" />,
}))

const manifest = [
  {
    id: 'epl',
    title: 'Premier League',
    sport: 'football',
    file: 'epl.json',
    startDate: '2026-01-01',
    endDate: '2026-12-31',
    popularPriority: 1,
  },
  {
    id: 'nba',
    title: 'NBA',
    sport: 'basketball',
    file: 'nba.json',
    startDate: '2026-01-01',
    endDate: '2026-12-31',
    popularPriority: 2,
  },
]

const eplTeams = [
  { team: 'Arsenal', win_predict: 40 },
  { team: 'Chelsea', win_predict: 30 },
]

const nbaTeams = [
  { team: 'Lakers', win_predict: 55 },
  { team: 'Celtics', win_predict: 45 },
]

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

function mockFetchByFile(handlers: Record<string, () => unknown>) {
  return vi.fn<(input: RequestInfo | URL) => Promise<unknown>>(async (input) => {
    const url = String(input)
    for (const [file, handler] of Object.entries(handlers)) {
      if (url.endsWith(file)) {
        return handler()
      }
    }
    return errorResponse(404)
  })
}

function renderApp(initialPath = '/') {
  return renderWithProviders(<AppRoutes />, { initialEntries: [initialPath] })
}

describe('App', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('mounts and renders the app title', async () => {
    vi.stubGlobal('fetch', vi.fn<() => Promise<unknown>>().mockResolvedValue(jsonResponse([])))

    renderApp()
    await waitFor(() => expect(screen.getByText('Win Predict AI')).toBeInTheDocument())
  })

  it('loads leagues and renders tournament cards', async () => {
    vi.stubGlobal(
      'fetch',
      mockFetchByFile({
        'leagues.json': () => jsonResponse(manifest),
        'epl.json': () => jsonResponse(eplTeams),
        'nba.json': () => jsonResponse(nbaTeams),
      }),
    )

    renderApp()
    await waitFor(() => expect(screen.getByText(/Premier League/)).toBeInTheDocument())
    expect(screen.getByText(/NBA/)).toBeInTheDocument()
    expect(screen.getByText('Arsenal')).toBeInTheDocument()
    expect(screen.getByText('Lakers')).toBeInTheDocument()
  })

  it('shows an error when the manifest fails to load', async () => {
    vi.stubGlobal('fetch', vi.fn<() => Promise<unknown>>().mockResolvedValue(errorResponse(503)))

    renderApp()
    await waitFor(() => expect(screen.getByText(/Could not load data/)).toBeInTheDocument())
  })

  it('shows a partial error when a league fails to load and keeps the rest', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    vi.stubGlobal(
      'fetch',
      mockFetchByFile({
        'leagues.json': () => jsonResponse(manifest),
        'epl.json': () => jsonResponse(eplTeams),
        'nba.json': () => errorResponse(404),
      }),
    )

    try {
      renderApp()
      await waitFor(() => expect(screen.getByText(/Premier League/)).toBeInTheDocument())
      await vi.runAllTimersAsync()
      await waitFor(() =>
        expect(screen.getByText(/1 tournaments failed to load/)).toBeInTheDocument(),
      )
      expect(screen.queryByText(/^NBA/)).not.toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Retry' })).toBeInTheDocument()
    } finally {
      vi.useRealTimers()
    }
  })

  it('retries failed leagues when Retry is clicked', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    let nbaAttempts = 0
    vi.stubGlobal(
      'fetch',
      mockFetchByFile({
        'leagues.json': () => jsonResponse(manifest),
        'epl.json': () => jsonResponse(eplTeams),
        'nba.json': () => {
          nbaAttempts += 1
          return nbaAttempts <= 2 ? errorResponse(404) : jsonResponse(nbaTeams)
        },
      }),
    )

    try {
      renderApp()
      await waitFor(() =>
        expect(screen.getByText(/1 tournaments failed to load/)).toBeInTheDocument(),
      )

      fireEvent.click(screen.getByRole('button', { name: 'Retry' }))
      await vi.runAllTimersAsync()
      await waitFor(() => expect(screen.getByText(/NBA/)).toBeInTheDocument())
      expect(screen.getByText('Lakers')).toBeInTheDocument()
      expect(screen.queryByText(/tournaments failed to load/)).not.toBeInTheDocument()
    } finally {
      vi.useRealTimers()
    }
  })

  it('opens the tournament page for a league id', async () => {
    vi.stubGlobal(
      'fetch',
      mockFetchByFile({
        'leagues.json': () => jsonResponse(manifest),
        'epl.json': () => jsonResponse(eplTeams),
      }),
    )

    renderApp('/tournament/epl')
    await waitFor(() => expect(screen.getByText(/Premier League/)).toBeInTheDocument())
    expect(screen.getByText('Arsenal')).toBeInTheDocument()
    expect(screen.getByText('Chelsea')).toBeInTheDocument()
    expect(screen.getByText('Back')).toBeInTheDocument()
  })

  it('shows not found when the tournament id is unknown', async () => {
    vi.stubGlobal(
      'fetch',
      mockFetchByFile({
        'leagues.json': () => jsonResponse(manifest),
      }),
    )

    renderApp('/tournament/missing')
    await waitFor(() => expect(screen.getByText('Tournament not found')).toBeInTheDocument())
  })
})
