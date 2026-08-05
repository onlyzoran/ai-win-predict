import { fireEvent, screen } from '@testing-library/react'
import type { ComponentProps } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { TeamProbabilityList } from './TeamProbabilityList'
import { renderWithProviders } from '@/test/render'

const teams = [
  { id: '1', name: 'Team A', winProbability: 30 },
  { id: '2', name: 'Team B', winProbability: 20 },
  { id: '3', name: 'Team C', winProbability: 15 },
  { id: '4', name: 'Team D', winProbability: 12 },
  { id: '5', name: 'Team E', winProbability: 10 },
  { id: '6', name: 'Team F', winProbability: 8 },
  { id: '7', name: 'Team G', winProbability: 5 },
]

function renderList(props: Partial<ComponentProps<typeof TeamProbabilityList>> = {}) {
  const onPin = vi.fn()
  const onPreview = vi.fn()
  const result = renderWithProviders(
    <TeamProbabilityList
      id="epl"
      title="Premier League"
      teams={teams}
      pinned={false}
      onPin={onPin}
      onPreview={onPreview}
      {...props}
    />,
  )
  return { ...result, onPin, onPreview }
}

describe('TeamProbabilityList', () => {
  it('shows top 5 teams and aggregates the rest as Others', () => {
    renderList()

    expect(screen.getByText('Team A')).toBeInTheDocument()
    expect(screen.getByText('Team E')).toBeInTheDocument()
    expect(screen.queryByText('Team F')).not.toBeInTheDocument()
    expect(screen.getByText('Others (2)')).toBeInTheDocument()
    expect(screen.getByText('13%')).toBeInTheDocument()
  })

  it('does not show Others when there are 5 or fewer teams', () => {
    renderList({ teams: teams.slice(0, 5) })

    expect(screen.queryByText(/Others/)).not.toBeInTheDocument()
    expect(screen.getByText('Team E')).toBeInTheDocument()
  })

  it('emits pin with id and current pinned state', () => {
    const { onPin } = renderList({ pinned: false })

    fireEvent.click(screen.getByLabelText('Pin tournament'))

    expect(onPin).toHaveBeenCalledWith('epl', false)
  })

  it('emits preview with league payload', () => {
    const { onPreview } = renderList({
      fullTitle: 'England Premier League',
      progress: 42,
      startDate: '2026-01-01',
      endDate: '2026-12-31',
      pinned: true,
    })

    fireEvent.click(screen.getByRole('button', { name: 'Preview' }))

    expect(onPreview).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 'epl',
        title: 'Premier League',
        fullTitle: 'England Premier League',
        teams,
        progress: 42,
        startDate: '2026-01-01',
        endDate: '2026-12-31',
        pinned: true,
      }),
    )
  })

  it('links Details to the tournament page', () => {
    renderList()

    const detailsLink = screen.getByRole('link', { name: 'Details' })
    expect(detailsLink.getAttribute('href')).toMatch(/\/tournament\/epl$/)
  })

  it('shows season years in the title from start and end dates', () => {
    renderList({
      title: 'UCL 26/27',
      startDate: '2026-09-15',
      endDate: '2027-05-30',
    })

    expect(screen.getByText(/UCL 26\/27/)).toBeInTheDocument()
    expect(screen.queryByText('Season')).not.toBeInTheDocument()
  })
})
