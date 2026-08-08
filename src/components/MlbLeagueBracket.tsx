import { useTranslation } from 'react-i18next'
import { MlbBracketMatchup } from '@/components/MlbBracketMatchup'
import type { LeagueBracket } from '@/lib/mlbPlayoffBracket'
import { cn } from '@/lib/utils'

interface MlbLeagueBracketProps {
  bracket: LeagueBracket
  /** Mirror column order for NL on wide desktop (CS ← DS ← WC) */
  mirror?: boolean
  /** Vertical rounds (mobile) vs side-by-side columns (desktop) */
  layout?: 'horizontal' | 'vertical'
  className?: string
}

export function MlbLeagueBracket({
  bracket,
  mirror = false,
  layout = 'horizontal',
  className,
}: MlbLeagueBracketProps) {
  const { t } = useTranslation()

  const divisionLabel = bracket.league === 'al' ? t('playoff.alds') : t('playoff.nlds')
  const championshipLabel = bracket.league === 'al' ? t('playoff.alcs') : t('playoff.nlcs')

  const cols = [
    {
      key: 'wc',
      label: t('playoff.wildCard'),
      matchups: bracket.wildCard,
    },
    {
      key: 'ds',
      label: divisionLabel,
      matchups: bracket.divisionSeries,
    },
    {
      key: 'cs',
      label: championshipLabel,
      matchups: [bracket.championshipSeries],
    },
  ]

  const rounds = mirror ? [...cols].reverse() : cols

  return (
    <div className={cn('w-full min-w-0', className)}>
      <h4 className="mb-3 text-center text-xs font-semibold tracking-wide text-muted-foreground uppercase">
        {bracket.league === 'al' ? t('playoff.americanLeague') : t('playoff.nationalLeague')}
      </h4>

      {layout === 'vertical' ? (
        <div className="space-y-5">
          {rounds.map((round) => (
            <div key={round.key} className="space-y-2">
              <p className="text-center text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                {round.label}
              </p>
              <div
                className={cn(
                  'grid gap-2',
                  round.matchups.length > 1 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1',
                )}
              >
                {round.matchups.map((matchup) => (
                  <MlbBracketMatchup
                    key={matchup.id}
                    matchup={matchup}
                    tbdLabel={t('playoff.tbd')}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex w-full gap-3 sm:gap-4">
          {rounds.map((column) => (
            <div key={column.key} className="flex min-w-0 flex-1 flex-col">
              <p className="mb-2 text-center text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                {column.label}
              </p>
              <div
                className={cn(
                  'flex flex-1 flex-col gap-4',
                  column.matchups.length === 1 ? 'justify-center' : 'justify-between',
                )}
              >
                {column.matchups.map((matchup) => (
                  <MlbBracketMatchup
                    key={matchup.id}
                    matchup={matchup}
                    tbdLabel={t('playoff.tbd')}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
