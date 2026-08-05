import { Link, useParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { IconArrowLeft } from '@/components/icons'
import { Button } from '@/components/ui/button'

export default function TournamentPage() {
  const { id } = useParams<{ id: string }>()
  const { t } = useTranslation()

  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-6 pt-20 pb-10">
      <Button asChild variant="ghost" size="sm" className="mb-4 -ml-2">
        <Link to="/">
          <IconArrowLeft className="size-4" />
          {t('team.back')}
        </Link>
      </Button>
      <p className="text-muted-foreground text-sm">Tournament: {id}</p>
    </main>
  )
}
