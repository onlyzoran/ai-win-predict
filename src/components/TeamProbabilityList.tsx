import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { IconBallFootball, IconPin, IconPinnedOff } from '@onlyzoran/ai-win-predict-icons'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import { aggregateTopTeams, TOP_TEAMS_COUNT } from '@/lib/teamProbability'
import { formatPercent, formatSeason } from '@/lib/utils'
import type { IconComponent, SelectedLeague, TeamProbability } from '@/types/league'

interface TeamProbabilityListProps {
  id: string
  title: string
  fullTitle?: string
  teams: TeamProbability[]
  progress?: number
  startDate?: string
  endDate?: string
  icon?: IconComponent
  pinned: boolean
  onPin: (id: string, pinned: boolean) => void
  onPreview: (league: SelectedLeague & { pinned: boolean }) => void
}

export function TeamProbabilityList({
  id,
  title,
  fullTitle,
  teams,
  progress = 0,
  startDate = '',
  endDate = '',
  icon: Icon = IconBallFootball,
  pinned,
  onPin,
  onPreview,
}: TeamProbabilityListProps) {
  const { t } = useTranslation()

  const season = formatSeason(startDate, endDate, { short: true })
  const displayTitle = season
    ? `${title.replace(/\s+(?:\d{4}|\d{2})(?:\/(?:\d{4}|\d{2}))?$/, '')} ${season}`
    : title

  const restCount = Math.max(0, teams.length - TOP_TEAMS_COUNT)
  const visibleTeams = aggregateTopTeams(teams, {
    topN: TOP_TEAMS_COUNT,
    othersLabel: t('team.others', { count: restCount }),
  })

  return (
    <Card className="w-full p-0 sm:max-w-xs sm:min-w-3xs">
      <CardHeader className="px-4 pt-4">
        <div className="flex justify-between">
          <CardTitle className="flex items-center gap-2">
            <Icon className="size-4" />
            {displayTitle}
          </CardTitle>
          <button
            type="button"
            className="rounded-md px-2 py-1 text-sm font-medium text-muted-foreground uppercase transition-colors hover:bg-accent hover:text-foreground"
            aria-label={pinned ? t('pin.remove') : t('pin.add')}
            onClick={() => onPin(id, pinned)}
          >
            {pinned ? <IconPinnedOff /> : <IconPin />}
          </button>
        </div>
        <Progress value={progress} className="mt-4 h-1" />
      </CardHeader>
      <CardContent className="p-0">
        {visibleTeams.map((team, index) => (
          <div key={team.id}>
            <div className="flex items-center justify-between px-4 py-2">
              <span className="font-medium">{team.name}</span>
              <Badge variant="secondary">{formatPercent(team.winProbability)}</Badge>
            </div>
            {index < visibleTeams.length - 1 ? <Separator /> : null}
          </div>
        ))}
      </CardContent>
      <CardFooter className="flex gap-2 px-4 pb-4">
        <Button
          variant="outline"
          className="flex-1 cursor-pointer"
          onClick={() =>
            onPreview({
              id,
              title,
              fullTitle,
              teams,
              progress,
              startDate,
              endDate,
              icon: Icon,
              pinned,
            })
          }
        >
          {t('team.preview')}
        </Button>
        <Button asChild className="flex-1 cursor-pointer">
          <Link to={`/tournament/${id}`}>{t('team.details')}</Link>
        </Button>
      </CardFooter>
    </Card>
  )
}
