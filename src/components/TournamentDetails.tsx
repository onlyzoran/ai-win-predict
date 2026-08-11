import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { IconBallFootball } from '@onlyzoran/ai-win-predict-icons'
import { MlbPlayoffBracket } from '@/components/MlbPlayoffBracket'
import { StandingsRankChart } from '@/components/StandingsRankChart'
import { WinProbabilityPieChart } from '@/components/WinProbabilityPieChart'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import { useLeagueHistoryRanks } from '@/hooks/useLeagueHistoryRanks'
import { getLocale } from '@/i18n'
import { canBuildMlbBracket } from '@/lib/mlbPlayoffBracket'
import { abbreviateGroup, formatRecord, formatWinPercent, hasWinsStandings } from '@/lib/standings'
import { formatDate, formatPercent, formatSeason, getDaysSince, getDaysUntil } from '@/lib/utils'
import type { IconComponent, TeamProbability, TournamentLayout } from '@/types/league'

interface TournamentDetailsProps {
  title: string
  fullTitle?: string
  teams: TeamProbability[]
  progress?: number
  startDate?: string
  endDate?: string
  icon?: IconComponent
  showChart?: boolean
  compact?: boolean
  leagueId?: string
  layout?: TournamentLayout
  contestPath?: string
  pieChart?: ReactNode
  rankChart?: ReactNode
}

export function TournamentDetails({
  title,
  fullTitle,
  teams,
  progress = 0,
  startDate = '',
  endDate = '',
  icon: Icon = IconBallFootball,
  showChart = false,
  compact = false,
  leagueId,
  layout = 'legacy',
  contestPath,
  pieChart,
  rankChart,
}: TournamentDetailsProps) {
  const { t } = useTranslation()
  const locale = getLocale()

  const historySource =
    showChart && !compact && leagueId
      ? { id: leagueId, layout, contestPath }
      : undefined
  const { series: rankSeries } = useLeagueHistoryRanks(historySource)

  const daysUntilStart = getDaysUntil(startDate)
  const daysUntilEnd = getDaysUntil(endDate)
  const daysSinceStart = getDaysSince(startDate)
  const showStandings = hasWinsStandings(teams)
  const showPlayoffBracket = !compact && showChart && canBuildMlbBracket(teams)

  let startCountdownLabel: string | null = null
  if (daysUntilStart !== null) {
    if (daysUntilStart > 0) {
      startCountdownLabel = t('team.daysUntilStart', { count: daysUntilStart })
    } else if (daysUntilEnd !== null && daysUntilEnd > 0 && (daysSinceStart ?? 0) > 0) {
      startCountdownLabel = t('team.daysSinceStart', { count: daysSinceStart! })
    } else {
      startCountdownLabel = t('team.started')
    }
  }

  const resolvedPieChart =
    pieChart ??
    (showChart ? (
      <WinProbabilityPieChart teams={teams} className="md:sticky md:top-20" />
    ) : null)

  const resolvedRankChart =
    rankChart ??
    (rankSeries ? <StandingsRankChart series={rankSeries} className="mt-8 w-full" /> : null)

  return (
    <div className="w-full">
      <div className={showChart ? 'mx-auto w-full max-w-5xl' : undefined}>
        <div className="space-y-2">
          <h2 className="flex items-center gap-2 text-lg leading-none font-semibold">
            <Icon className="size-4" />
            {fullTitle || title}
          </h2>
          <p className="text-sm text-muted-foreground">
            {t('team.season')} {formatSeason(startDate, endDate)}
          </p>
          <Progress value={progress} className="h-1" />
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>
              {formatDate(startDate, locale)}
              {!compact && startCountdownLabel !== null ? ` (${startCountdownLabel})` : null}
            </span>
            <span>
              {formatDate(endDate, locale)}
              {!compact && daysUntilEnd !== null
                ? ` (${daysUntilEnd === 0 ? t('team.ended') : t('team.daysUntilEnd', { count: daysUntilEnd })})`
                : null}
            </span>
          </div>
        </div>

        <div
          className={
            showChart
              ? 'mt-6 grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,240px)] lg:grid-cols-[minmax(0,1fr)_minmax(0,280px)]'
              : 'mt-6'
          }
        >
          {showStandings ? (
            <div className="min-w-0 overflow-x-auto">
              <table
                className={`w-full table-fixed border-collapse text-sm ${compact ? '' : 'md:min-w-[34rem]'}`}
              >
                <colgroup>
                  <col />
                  {!compact ? (
                    <>
                      <col className="hidden w-11 md:table-column" />
                      <col className="hidden w-9 md:table-column" />
                      <col className="hidden w-10 md:table-column" />
                    </>
                  ) : null}
                  <col className="w-16 md:w-14" />
                  {!compact ? <col className="hidden w-11 md:table-column" /> : null}
                  <col className="w-16 md:w-14" />
                </colgroup>
                <thead>
                  <tr className="text-xs font-medium text-muted-foreground">
                    <th className="pb-2 pr-3 text-left font-medium">{t('standings.team')}</th>
                    {!compact ? (
                      <>
                        <th className="hidden pb-2 text-center font-medium md:table-cell">
                          {t('standings.conf')}
                        </th>
                        <th className="hidden pb-2 text-center font-medium md:table-cell">
                          {t('standings.pos')}
                        </th>
                        <th className="hidden pb-2 text-center font-medium md:table-cell">
                          {t('standings.gp')}
                        </th>
                      </>
                    ) : null}
                    <th className="pb-2 text-center font-medium">{t('standings.record')}</th>
                    {!compact ? (
                      <th className="hidden pb-2 text-center font-medium md:table-cell">
                        {t('standings.pct')}
                      </th>
                    ) : null}
                    <th className="pb-2 text-center font-medium">{t('standings.winChance')}</th>
                  </tr>
                </thead>
                <tbody>
                  {teams.map((team, index) => (
                    <tr
                      key={team.id}
                      className={`border-border ${index < teams.length - 1 ? 'border-b' : ''}`}
                    >
                      <td className="truncate py-2 pr-3 font-medium">{team.name}</td>
                      {!compact ? (
                        <>
                          <td className="hidden py-2 text-center text-muted-foreground tabular-nums md:table-cell">
                            {team.standings ? abbreviateGroup(team.standings.group) : '—'}
                          </td>
                          <td className="hidden py-2 text-center text-muted-foreground tabular-nums md:table-cell">
                            {team.standings?.playoffSeed || '—'}
                          </td>
                          <td className="hidden py-2 text-center text-muted-foreground tabular-nums md:table-cell">
                            {team.standings?.played ?? '—'}
                          </td>
                        </>
                      ) : null}
                      <td className="py-2 text-center text-muted-foreground tabular-nums">
                        {team.standings
                          ? formatRecord(team.standings.wins, team.standings.losses)
                          : '—'}
                      </td>
                      {!compact ? (
                        <td className="hidden py-2 text-center text-muted-foreground tabular-nums md:table-cell">
                          {team.standings ? formatWinPercent(team.standings.winPercent) : '—'}
                        </td>
                      ) : null}
                      <td className="py-2">
                        <div className="flex justify-center">
                          <Badge variant="secondary" className="shrink-0">
                            {formatPercent(team.winProbability)}
                          </Badge>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div>
              {teams.map((team, index) => (
                <div key={team.id}>
                  <div className="flex items-center justify-between gap-3 py-2">
                    <span className="truncate font-medium">{team.name}</span>
                    <Badge variant="secondary" className="shrink-0">
                      {formatPercent(team.winProbability)}
                    </Badge>
                  </div>
                  {index < teams.length - 1 ? <Separator /> : null}
                </div>
              ))}
            </div>
          )}

          {resolvedPieChart}
        </div>
      </div>

      {showPlayoffBracket ? <MlbPlayoffBracket teams={teams} className="mt-8 w-full" /> : null}

      {resolvedRankChart}
    </div>
  )
}
