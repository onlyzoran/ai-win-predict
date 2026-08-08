import { useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { CurveType, Line } from '@unovis/ts'
import { VisAxis, VisCrosshair, VisLine, VisTooltip, VisXYContainer } from '@unovis/react'
import type { RankSeries } from '@/lib/historyRank'
import { getLocale } from '@/i18n'
import { cn } from '@/lib/utils'

const PLOT_HEIGHT_PX = 768
const PLOT_INSET_PX = 6

interface SideLabel {
  name: string
  color: string
  rank: number
}

interface StandingsRankChartProps {
  series: RankSeries
  className?: string
}

export function StandingsRankChart({ series, className }: StandingsRankChartProps) {
  const { t } = useTranslation()
  const locale = getLocale()
  const plotEl = useRef<HTMLDivElement | null>(null)
  const [highlightedTeam, setHighlightedTeam] = useState<string | null>(null)

  const teamColor = useMemo(() => {
    const map = new Map<string, string>()
    for (const team of series.teams) {
      map.set(team.name, team.color)
    }
    return map
  }, [series.teams])

  const teamIndex = useMemo(() => {
    const map = new Map<string, number>()
    series.teams.forEach((team, index) => {
      map.set(team.name, index)
    })
    return map
  }, [series.teams])

  const maxRank = useMemo(
    () =>
      Math.max(
        series.teams.length,
        ...series.points.flatMap((point) => Object.values(point.ranks)),
      ),
    [series],
  )

  const yDomain: [number, number] = [maxRank, 1]

  const flatPoints = useMemo(
    () =>
      series.points.map((point) => {
        const flat: Record<string, string | number> = {
          date: point.date,
          x: point.x,
        }
        for (const team of series.teams) {
          const rank = point.ranks[team.name]
          if (rank != null) {
            flat[team.name] = rank
          }
        }
        return flat
      }),
    [series],
  )

  const yAccessors = useMemo(
    () =>
      series.teams.map(
        (team) => (d: Record<string, string | number>) => Number(d[team.name]),
      ),
    [series.teams],
  )

  const lineColors = useMemo(() => series.teams.map((team) => team.color), [series.teams])

  function labelsForPoint(point: RankSeries['points'][number] | undefined): SideLabel[] {
    if (!point) return []
    return Object.entries(point.ranks)
      .map(([name, rank]) => ({
        name,
        rank,
        color: teamColor.get(name) ?? 'currentColor',
      }))
      .sort((a, b) => a.rank - b.rank)
  }

  const leftLabels = labelsForPoint(series.points[0])
  const rightLabels = labelsForPoint(series.points[series.points.length - 1])

  const axisDates = useMemo(() => {
    const points = series.points
    if (points.length === 0) return []
    if (points.length <= 6) return points.map((point) => point.date)
    const lastIndex = points.length - 1
    const indexes = new Set<number>()
    for (let i = 0; i < 6; i++) {
      indexes.add(Math.round((i * lastIndex) / 5))
    }
    return [...indexes].sort((a, b) => a - b).map((index) => points[index]!.date)
  }, [series.points])

  function labelTop(rank: number): string {
    if (maxRank <= 1) return `${PLOT_INSET_PX}px`
    const trackHeight = PLOT_HEIGHT_PX - PLOT_INSET_PX * 2
    const top = PLOT_INSET_PX + ((rank - 1) / (maxRank - 1)) * trackHeight
    return `${top}px`
  }

  function formatAxisDate(date: string): string {
    return new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric' }).format(
      new Date(`${date}T00:00:00Z`),
    )
  }

  function formatTooltipLabel(value: number | Date): string {
    const date = value instanceof Date ? value : new Date(value)
    return new Intl.DateTimeFormat(locale, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(date)
  }

  function setHighlighted(teamName: string | null) {
    setHighlightedTeam(teamName)
    const root = plotEl.current
    if (!root) return

    const activeIndex = teamName == null ? -1 : (teamIndex.get(teamName) ?? -1)
    const lineGroups = root.querySelectorAll(`.${Line.selectors.line}`)

    lineGroups.forEach((element, index) => {
      element.classList.toggle(Line.selectors.dim, activeIndex !== -1 && index !== activeIndex)
    })
  }

  function labelClass(teamName: string): string {
    const base =
      'absolute flex max-w-full -translate-y-1/2 cursor-pointer items-center gap-1.5 text-[10px] leading-none transition-opacity sm:text-xs'
    if (highlightedTeam && highlightedTeam !== teamName) {
      return `${base} opacity-30`
    }
    return base
  }

  const crosshairTemplate = (d: Record<string, string | number>) => {
    const x = Number(d.x)
    const rows = series.teams
      .map((team) => {
        const rank = d[team.name]
        if (rank == null) return ''
        return `<div class="flex items-center justify-between gap-4"><span style="color:${team.color}">${team.name}</span><span class="tabular-nums">${rank}</span></div>`
      })
      .join('')
    return `<div class="grid min-w-[10rem] gap-1 rounded-lg border border-border/50 bg-background px-2.5 py-1.5 text-xs shadow-xl">
      <div class="font-medium mb-1">${formatTooltipLabel(x)}</div>
      ${rows}
    </div>`
  }

  return (
    <div data-testid="standings-rank-chart" className={cn('w-full space-y-3', className)}>
      <h3 className="text-sm font-medium">{t('standings.rankMovement')}</h3>

      <div className="flex w-full gap-2">
        <ul
          className="relative w-28 shrink-0 sm:w-36 md:w-44"
          style={{ height: `${PLOT_HEIGHT_PX}px` }}
          aria-label="Start standings"
        >
          {leftLabels.map((team) => (
            <li
              key={`start-${team.name}`}
              className={`${labelClass(team.name)} right-0 justify-end text-right`}
              style={{ top: labelTop(team.rank) }}
              onMouseEnter={() => setHighlighted(team.name)}
              onMouseLeave={() => setHighlighted(null)}
            >
              <span className="truncate font-medium" style={{ color: team.color }}>
                {team.name}
              </span>
              <span
                className="size-1.5 shrink-0 rounded-full"
                style={{ backgroundColor: team.color }}
                aria-hidden="true"
              />
            </li>
          ))}
        </ul>

        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <div
            ref={plotEl}
            className="aspect-auto h-[768px] w-full min-w-0 [&_[data-vis-xy-container]]:h-full [&_[data-vis-xy-container]]:w-full"
            style={
              {
                '--vis-tooltip-padding': '0px',
                '--vis-tooltip-background-color': 'transparent',
                '--vis-tooltip-border-color': 'transparent',
                '--vis-tooltip-text-color': 'none',
                '--vis-tooltip-shadow-color': 'none',
                '--vis-crosshair-circle-stroke-color': '#0000',
                // Match Vue ChartContainer muted grid (Unovis defaults are too bright on dark)
                '--vis-axis-grid-color': 'var(--border)',
                '--vis-axis-tick-color': 'var(--border)',
                '--vis-axis-grid-opacity': '1',
              } as React.CSSProperties
            }
          >
            <VisXYContainer
              data={flatPoints}
              height={PLOT_HEIGHT_PX}
              yDomain={yDomain}
              autoMargin={false}
              margin={{
                top: PLOT_INSET_PX,
                right: PLOT_INSET_PX,
                bottom: PLOT_INSET_PX,
                left: PLOT_INSET_PX,
              }}
            >
              <VisLine
                x={(d: Record<string, string | number>) => Number(d.x)}
                y={yAccessors}
                color={lineColors}
                curveType={CurveType.MonotoneX}
                lineWidth={1.5}
                highlightOnHover
              />
              <VisAxis
                type="y"
                tickLine={false}
                domainLine={false}
                gridLine
                numTicks={maxRank}
                tickFormat={() => ''}
              />
              <VisCrosshair template={crosshairTemplate} color={lineColors} />
              <VisTooltip />
            </VisXYContainer>
          </div>

          <div className="flex justify-between px-1.5 text-[10px] text-muted-foreground sm:text-xs">
            {axisDates.map((date) => (
              <span key={date}>{formatAxisDate(date)}</span>
            ))}
          </div>
        </div>

        <ul
          className="relative w-28 shrink-0 sm:w-36 md:w-44"
          style={{ height: `${PLOT_HEIGHT_PX}px` }}
          aria-label="Latest standings"
        >
          {rightLabels.map((team) => (
            <li
              key={`end-${team.name}`}
              className={`${labelClass(team.name)} left-0`}
              style={{ top: labelTop(team.rank) }}
              onMouseEnter={() => setHighlighted(team.name)}
              onMouseLeave={() => setHighlighted(null)}
            >
              <span
                className="size-1.5 shrink-0 rounded-full"
                style={{ backgroundColor: team.color }}
                aria-hidden="true"
              />
              <span className="truncate font-medium" style={{ color: team.color }}>
                {team.name}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
