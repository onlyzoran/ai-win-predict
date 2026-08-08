import { screen, waitFor } from '@testing-library/react'
import type { ComponentProps } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { TournamentDetails } from './TournamentDetails'
import { renderWithProviders } from '@/test/render'

vi.mock('@/components/WinProbabilityPieChart', () => ({
  WinProbabilityPieChart: () => <div data-testid="win-probability-pie" />,
}))

vi.mock('@/components/StandingsRankChart', () => ({
  StandingsRankChart: () => <div data-testid="standings-rank-chart" />,
}))

const teams = [
  { id: '1', name: 'Team A', winProbability: 40 },
  { id: '2', name: 'Team B', winProbability: 30 },
  { id: '3', name: 'Team C', winProbability: 20 },
  { id: '4', name: 'Team D', winProbability: 5 },
  { id: '5', name: 'Team E', winProbability: 3 },
  { id: '6', name: 'Team F', winProbability: 2 },
]

function jsonResponse(data: unknown) {
  return {
    ok: true,
    json: async () => data,
  }
}

function errorResponse(status = 404) {
  return {
    ok: false,
    status,
    json: async () => ({}),
  }
}

function renderDetails(props: Partial<ComponentProps<typeof TournamentDetails>> = {}) {
  return renderWithProviders(
    <TournamentDetails
      title="EPL"
      fullTitle="England Premier League"
      teams={teams}
      progress={10}
      startDate="2026-08-21"
      endDate="2027-05-30"
      {...props}
    />,
  )
}

describe('TournamentDetails', () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    vi.setSystemTime(new Date('2026-08-01T12:00:00Z'))
    vi.stubGlobal(
      'fetch',
      vi.fn<(input: RequestInfo | URL) => Promise<unknown>>(async () => errorResponse()),
    )
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('does not render pie chart by default', async () => {
    renderDetails()
    await waitFor(() => expect(screen.getByText('Team F')).toBeInTheDocument())

    expect(screen.queryByTestId('win-probability-pie')).not.toBeInTheDocument()
  })

  it('renders pie chart when showChart is true', async () => {
    renderDetails({ showChart: true })
    await waitFor(() => expect(screen.getByText('Team F')).toBeInTheDocument())

    expect(screen.getByTestId('win-probability-pie')).toBeInTheDocument()
  })

  it('does not render rank chart when history is unavailable', async () => {
    renderDetails({ showChart: true, leagueId: 'mlb' })
    await waitFor(() => expect(screen.getByTestId('win-probability-pie')).toBeInTheDocument())

    expect(screen.queryByTestId('standings-rank-chart')).not.toBeInTheDocument()
  })

  it('renders rank chart when multi-day history is available', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn<(input: RequestInfo | URL) => Promise<unknown>>(async (input) => {
        const url = String(input)
        if (url.endsWith('history/mlb/days.json')) {
          return jsonResponse({
            leagueId: 'mlb',
            count: 2,
            first: '2026-03-25',
            last: '2026-03-26',
            days: ['2026-03-25', '2026-03-26'],
          })
        }
        if (url.endsWith('history/mlb/2026-03-25.json')) {
          return jsonResponse({
            leagueId: 'mlb',
            date: '2026-03-25',
            metric: 'wins',
            standings: [
              { team: 'Yankees', group: 'AL', rank: 1 },
              { team: 'Dodgers', group: 'NL', rank: 2 },
            ],
          })
        }
        if (url.endsWith('history/mlb/2026-03-26.json')) {
          return jsonResponse({
            leagueId: 'mlb',
            date: '2026-03-26',
            metric: 'wins',
            standings: [
              { team: 'Dodgers', group: 'NL', rank: 1 },
              { team: 'Yankees', group: 'AL', rank: 2 },
            ],
          })
        }
        return errorResponse()
      }),
    )

    renderDetails({
      showChart: true,
      leagueId: 'mlb',
    })

    await waitFor(() =>
      expect(screen.getByTestId('standings-rank-chart')).toBeInTheDocument(),
    )
  })

  it('does not load rank history in compact mode', async () => {
    const fetchMock = vi.fn<(input: RequestInfo | URL) => Promise<unknown>>(async () =>
      errorResponse(),
    )
    vi.stubGlobal('fetch', fetchMock)

    renderDetails({ compact: true, showChart: true, leagueId: 'mlb' })
    await waitFor(() => expect(screen.getByText('Team F')).toBeInTheDocument())

    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('renders days remaining until start and end in parentheses', async () => {
    renderDetails()
    await waitFor(() => expect(screen.getByText(/in 20 days/)).toBeInTheDocument())

    expect(screen.getByText(/302 days left/)).toBeInTheDocument()
  })

  it('renders how long the tournament has been ongoing when in progress', async () => {
    vi.setSystemTime(new Date('2026-09-10T12:00:00Z'))
    renderDetails()
    await waitFor(() => expect(screen.getByText(/ongoing for 20 days/)).toBeInTheDocument())

    expect(screen.getByText(/262 days left/)).toBeInTheDocument()
  })

  it('renders started and ended labels when dates have passed', async () => {
    vi.setSystemTime(new Date('2027-06-01T12:00:00Z'))
    renderDetails()
    await waitFor(() => expect(screen.getByText(/Started/)).toBeInTheDocument())

    expect(screen.getByText(/Ended/)).toBeInTheDocument()
  })

  it('renders standings columns when teams include wins standings', async () => {
    renderDetails({
      title: 'MLB',
      teams: [
        {
          id: '1',
          name: 'Milwaukee Brewers',
          winProbability: 18,
          standings: {
            group: 'National League',
            playoffSeed: 1,
            played: 111,
            wins: 69,
            losses: 42,
            winPercent: 0.6216216,
          },
        },
      ],
    })

    await waitFor(() => expect(screen.getByText('Conf')).toBeInTheDocument())
    expect(screen.getByText('NL')).toBeInTheDocument()
    expect(screen.getByText('111')).toBeInTheDocument()
    expect(screen.getByText('69–42')).toBeInTheDocument()
    expect(screen.getByText('.622')).toBeInTheDocument()
    expect(screen.getByText('18%')).toBeInTheDocument()
  })

  it('hides date countdown labels and extra standings columns in compact mode', async () => {
    renderDetails({
      compact: true,
      title: 'MLB',
      teams: [
        {
          id: '1',
          name: 'Milwaukee Brewers',
          winProbability: 18,
          standings: {
            group: 'National League',
            playoffSeed: 1,
            played: 111,
            wins: 69,
            losses: 42,
            winPercent: 0.6216216,
          },
        },
      ],
    })

    await waitFor(() => expect(screen.getByText('69–42')).toBeInTheDocument())
    expect(screen.queryByText(/in 20 days/)).not.toBeInTheDocument()
    expect(screen.queryByText(/302 days left/)).not.toBeInTheDocument()
    expect(screen.getByText('Team')).toBeInTheDocument()
    expect(screen.getByText('W–L')).toBeInTheDocument()
    expect(screen.getByText('Win %')).toBeInTheDocument()
    expect(screen.queryByText('Conf')).not.toBeInTheDocument()
    expect(screen.queryByText('Pos')).not.toBeInTheDocument()
    expect(screen.queryByText('GP')).not.toBeInTheDocument()
    expect(screen.queryByText('PCT')).not.toBeInTheDocument()
    expect(screen.getByText('18%')).toBeInTheDocument()
    expect(screen.queryByText('.622')).not.toBeInTheDocument()
  })

  it('renders playoff projection for MLB detail view with AL and NL teams', async () => {
    renderDetails({
      showChart: true,
      title: 'MLB World Series',
      teams: [
        {
          id: 'nyy',
          name: 'New York Yankees',
          winProbability: 12,
          standings: {
            group: 'American League',
            wins: 64,
            losses: 51,
            winPercent: 0.557,
          },
        },
        {
          id: 'lad',
          name: 'Los Angeles Dodgers',
          winProbability: 31,
          standings: {
            group: 'National League',
            wins: 69,
            losses: 46,
            winPercent: 0.6,
          },
        },
      ],
    })

    expect(await screen.findByText('Playoff projection')).toBeInTheDocument()
    expect(screen.getAllByText('World Series').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Projected champion').length).toBeGreaterThan(0)
    expect(screen.getByText('Los Angeles Dodgers')).toBeInTheDocument()
  })

  it('does not render playoff projection in compact preview', () => {
    renderDetails({
      compact: true,
      showChart: true,
      title: 'MLB World Series',
      teams: [
        {
          id: 'nyy',
          name: 'New York Yankees',
          winProbability: 12,
          standings: {
            group: 'American League',
            wins: 64,
            losses: 51,
            winPercent: 0.557,
          },
        },
        {
          id: 'lad',
          name: 'Los Angeles Dodgers',
          winProbability: 31,
          standings: {
            group: 'National League',
            wins: 69,
            losses: 46,
            winPercent: 0.6,
          },
        },
      ],
    })

    expect(screen.queryByText('Playoff projection')).not.toBeInTheDocument()
  })
})
