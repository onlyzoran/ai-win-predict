import { IconSearch, IconX } from '@onlyzoran/ai-win-predict-icons'
import { cn } from '@/lib/utils'
import { useTranslation } from 'react-i18next'

interface TournamentSearchProps {
  value: string
  onChange: (value: string) => void
  className?: string
}

export function TournamentSearch({ value, onChange, className }: TournamentSearchProps) {
  const { t } = useTranslation()

  return (
    <div className={cn('relative w-full', className)}>
      <IconSearch className="pointer-events-none absolute top-1/2 left-2 size-3.5 -translate-y-1/2 text-muted-foreground" />
      <input
        type="search"
        value={value}
        placeholder={t('search.placeholder')}
        aria-label={t('search.placeholder')}
        className="h-8 w-full rounded-md border border-input bg-transparent py-1 pr-7 pl-7 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 [&::-webkit-search-cancel-button]:hidden"
        onChange={(event) => onChange(event.target.value)}
      />
      {value ? (
        <button
          type="button"
          className="absolute top-1/2 right-1.5 -translate-y-1/2 rounded p-0.5 text-muted-foreground hover:text-foreground"
          aria-label={t('search.clear')}
          onClick={() => onChange('')}
        >
          <IconX className="size-3.5" />
        </button>
      ) : null}
    </div>
  )
}
