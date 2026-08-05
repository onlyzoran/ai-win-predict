import { Link, useParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { IconArrowLeft } from '@/components/icons'
import { StandingsRankChart } from '@/components/StandingsRankChart'
import { TournamentDetails } from '@/components/TournamentDetails'
import { WinProbabilityPieChart } from '@/components/WinProbabilityPieChart'
import { Button } from '@/components/ui/button'
import { useLeague } from '@/hooks/useLeague'
import { useLeagueHistoryRanks } from '@/hooks/useLeagueHistoryRanks'

export default function TournamentPage() {
  const { id = '' } = useParams<{ id: string }>()
  const { t } = useTranslation()
  const { league, isLoading, notFound, loadError } = useLeague(id)
  const { series: rankSeries } = useLeagueHistoryRanks(
    league && !isLoading && !loadError && !notFound ? league.id : undefined,
  )

  return (
    <main className="mx-auto flex w-full flex-1 flex-col px-4 py-6 pt-20">
      <div className="mx-auto w-full max-w-5xl">
        <Button variant="ghost" size="sm" className="mb-4 w-fit cursor-pointer gap-1.5" asChild>
          <Link to="/">
            <IconArrowLeft className="size-4" />
            {t('team.back')}
          </Link>
        </Button>

        {isLoading ? <p className="text-sm text-muted-foreground">{t('data.loading')}</p> : null}
        {loadError ? (
          <p className="text-sm text-destructive">
            {t('data.error')}: {loadError}
          </p>
        ) : null}
        {notFound ? <p className="text-sm text-muted-foreground">{t('team.notFound')}</p> : null}
      </div>

      {league && !isLoading && !loadError && !notFound ? (
        <TournamentDetails
          title={league.title}
          fullTitle={league.fullTitle}
          teams={league.teams}
          progress={league.progress}
          startDate={league.startDate}
          endDate={league.endDate}
          icon={league.icon}
          leagueId={league.id}
          showChart
          pieChart={<WinProbabilityPieChart teams={league.teams} className="md:sticky md:top-20" />}
          rankChart={
            rankSeries ? <StandingsRankChart series={rankSeries} className="mt-8 w-full" /> : null
          }
        />
      ) : null}
    </main>
  )
}
