import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Donut } from '@unovis/ts'
import { VisDonut, VisSingleContainer, VisTooltip } from '@unovis/react'
import type { TeamProbability } from '@/types/league'
import {
  aggregateTopTeams,
  CHART_COLORS,
  getTeamChartColor,
  OTHERS_CHART_COLOR,
  TOP_TEAMS_COUNT,
} from '@/lib/teamProbability'
import { cn, formatPercent } from '@/lib/utils'

interface PieSlice {
  key: string
  name: string
  winProbability: number
  fill: string
}

interface WinProbabilityPieChartProps {
  teams: TeamProbability[]
  className?: string
}

function tooltipHtml(slice: PieSlice | undefined) {
  if (!slice) return ''
  return `<div class="grid min-w-[8rem] items-start gap-1.5 rounded-lg border border-border/50 bg-background px-2.5 py-1.5 text-xs shadow-xl">
    <div class="font-medium">${slice.name}</div>
    <div class="font-mono font-medium tabular-nums text-foreground">${formatPercent(slice.winProbability)}</div>
  </div>`
}

export function WinProbabilityPieChart({ teams, className }: WinProbabilityPieChartProps) {
  const { t } = useTranslation()

  const slices = useMemo<PieSlice[]>(() => {
    const restCount = Math.max(0, teams.length - TOP_TEAMS_COUNT)
    const aggregated = aggregateTopTeams(teams, {
      topN: TOP_TEAMS_COUNT,
      othersLabel: t('team.others', { count: restCount }),
    })

    return aggregated.map((team, index) => {
      const key = team.id === 'rest' ? 'others' : `team-${team.id}`
      const fill =
        team.id === 'rest' ? OTHERS_CHART_COLOR : (getTeamChartColor(index) ?? CHART_COLORS[0])

      return {
        key,
        name: team.name,
        winProbability: team.winProbability,
        fill,
      }
    })
  }, [teams, t])

  return (
    <div data-testid="win-probability-pie" className={cn('w-full space-y-4', className)}>
      <div
        className="mx-auto aspect-square max-h-[260px] w-full"
        style={
          {
            '--vis-tooltip-padding': '0px',
            '--vis-tooltip-background-color': 'transparent',
            '--vis-tooltip-border-color': 'transparent',
            '--vis-tooltip-text-color': 'none',
            '--vis-tooltip-shadow-color': 'none',
            '--vis-tooltip-backdrop-filter': 'none',
          } as React.CSSProperties
        }
      >
        <VisSingleContainer data={slices} margin={{ top: 4, bottom: 4 }}>
          <VisDonut
            value={(d: PieSlice) => d.winProbability}
            color={(d: PieSlice) => d.fill}
            arcWidth={28}
          />
          <VisTooltip
            triggers={{
              [Donut.selectors.segment]: (d: PieSlice) => tooltipHtml(d),
            }}
          />
        </VisSingleContainer>
      </div>

      <ul className="grid gap-2 text-sm">
        {slices.map((slice) => (
          <li key={slice.key} className="flex items-center justify-between gap-3">
            <span className="flex min-w-0 items-center gap-2">
              <span
                className="size-2.5 shrink-0 rounded-xs"
                style={{ backgroundColor: slice.fill }}
                aria-hidden="true"
              />
              <span className="truncate font-medium">{slice.name}</span>
            </span>
            <span className="shrink-0 text-muted-foreground tabular-nums">
              {formatPercent(slice.winProbability)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
