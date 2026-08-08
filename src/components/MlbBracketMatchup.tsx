import type { BracketMatchup, BracketTeam } from '@/lib/mlbPlayoffBracket'
import { shortTeamName } from '@/lib/mlbPlayoffBracket'
import { cn, formatPercent } from '@/lib/utils'

interface MlbBracketMatchupProps {
  matchup: BracketMatchup
  tbdLabel?: string
}

export function MlbBracketMatchup({ matchup, tbdLabel = 'TBD' }: MlbBracketMatchupProps) {
  function isWinner(team: BracketTeam | null): boolean {
    return Boolean(team && matchup.winner && team.id === matchup.winner.id)
  }

  function displayName(team: BracketTeam | null): string {
    if (!team) {
      return tbdLabel
    }

    return shortTeamName(team.name)
  }

  return (
    <div className="w-full min-w-0 rounded-md border border-border bg-card text-card-foreground shadow-sm">
      {[matchup.higher, matchup.lower].map((side, index) => (
        <div
          key={`${matchup.id}-${index}`}
          className={cn(
            'flex items-center gap-2 px-2.5 py-2 text-sm',
            index === 0 && 'border-b border-border',
            isWinner(side) ? 'bg-muted/50 font-semibold text-foreground' : 'text-muted-foreground',
          )}
        >
          <span className="inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-muted text-[10px] font-semibold tabular-nums text-foreground">
            {side?.seed ?? '—'}
          </span>
          <span className="min-w-0 flex-1 truncate" title={side?.name ?? tbdLabel}>
            {displayName(side)}
          </span>
          {side ? (
            <span
              className={cn(
                'shrink-0 text-xs tabular-nums',
                isWinner(side) ? 'text-foreground' : 'text-muted-foreground',
              )}
            >
              {formatPercent(side.winProbability)}
            </span>
          ) : null}
        </div>
      ))}
    </div>
  )
}
