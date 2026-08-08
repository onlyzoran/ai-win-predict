import { useTranslation } from 'react-i18next'
import { MlbBracketMatchup } from '@/components/MlbBracketMatchup'
import { MlbLeagueBracket } from '@/components/MlbLeagueBracket'
import { Badge } from '@/components/ui/badge'
import { buildMlbPlayoffBracket, shortTeamName } from '@/lib/mlbPlayoffBracket'
import type { TeamProbability } from '@/types/league'
import { cn, formatPercent } from '@/lib/utils'

interface MlbPlayoffBracketProps {
  teams: TeamProbability[]
  className?: string
}

export function MlbPlayoffBracket({ teams, className }: MlbPlayoffBracketProps) {
  const { t } = useTranslation()
  const bracket = buildMlbPlayoffBracket(teams)

  if (!bracket) {
    return null
  }

  return (
    <section className={cn('w-full min-w-0', className)}>
      <div className="mb-5 space-y-1">
        <h3 className="text-base leading-none font-semibold">{t('playoff.title')}</h3>
        <p className="text-sm text-muted-foreground">{t('playoff.subtitle')}</p>
      </div>

      {/* Mobile / tablet: vertical league rounds, no horizontal scroll */}
      <div className="space-y-8 xl:hidden">
        <MlbLeagueBracket bracket={bracket.al} layout="vertical" />

        <div className="w-full rounded-lg border border-border bg-card px-4 py-5 shadow-sm">
          <p className="mb-3 text-center text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            {t('playoff.worldSeries')}
          </p>
          <MlbBracketMatchup matchup={bracket.worldSeries} tbdLabel={t('playoff.tbd')} />
          {bracket.winner ? (
            <div className="mt-4 border-t border-border pt-4 text-center">
              <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                {t('playoff.winner')}
              </p>
              <p className="mt-1 text-sm font-semibold" title={bracket.winner.name}>
                {shortTeamName(bracket.winner.name)}
              </p>
              <Badge variant="secondary" className="mt-2">
                {formatPercent(bracket.winner.winProbability)}
              </Badge>
            </div>
          ) : null}
        </div>

        <MlbLeagueBracket bracket={bracket.nl} layout="vertical" />
      </div>

      {/* Wide desktop: full-width mirrored AL | WS | NL */}
      <div className="hidden w-full items-stretch gap-4 xl:flex 2xl:gap-6">
        <MlbLeagueBracket bracket={bracket.al} className="min-w-0 flex-[3]" />

        <div className="flex w-[12rem] shrink-0 flex-col justify-center self-center rounded-lg border border-border bg-card px-3 py-5 shadow-sm 2xl:w-[14rem]">
          <p className="mb-3 text-center text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            {t('playoff.worldSeries')}
          </p>
          <MlbBracketMatchup matchup={bracket.worldSeries} tbdLabel={t('playoff.tbd')} />
          {bracket.winner ? (
            <div className="mt-4 border-t border-border pt-4 text-center">
              <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                {t('playoff.winner')}
              </p>
              <p className="mt-1 text-sm font-semibold" title={bracket.winner.name}>
                {shortTeamName(bracket.winner.name)}
              </p>
              <Badge variant="secondary" className="mt-2">
                {formatPercent(bracket.winner.winProbability)}
              </Badge>
            </div>
          ) : null}
        </div>

        <MlbLeagueBracket bracket={bracket.nl} mirror className="min-w-0 flex-[3]" />
      </div>
    </section>
  )
}
