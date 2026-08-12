import { useTranslation } from 'react-i18next'
import { IconArrowsSort } from '@onlyzoran/ai-win-predict-icons'
import { TournamentSearch } from '@/components/TournamentSearch'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useSports } from '@/hooks/useSports'
import { getSportIcon, type IconComponent } from '@/lib/sportIcons'
import type { SortMode } from '@/types/sort'
import type { Sport } from '@/types/sport'

interface SportFilterProps {
  sport: Sport | 'all'
  search: string
  sort: SortMode
  onSportChange: (value: Sport | 'all') => void
  onSearchChange: (value: string) => void
  onSortChange: (value: SortMode) => void
}

export function SportFilter({
  sport,
  search,
  sort,
  onSportChange,
  onSearchChange,
  onSortChange,
}: SportFilterProps) {
  const { t, i18n } = useTranslation()
  const { sports: catalog } = useSports()

  function sportLabel(slug: string, apiLabel: string): string {
    const key = `sports.${slug}`
    return i18n.exists(key) ? t(key) : apiLabel
  }

  const sports: Array<{ id: Sport | 'all'; label: string; Icon?: IconComponent }> = [
    { id: 'all', label: t('sports.all') },
    ...catalog.map((item) => ({
      id: item.slug,
      label: sportLabel(item.slug, item.label),
      Icon: getSportIcon(item.iconKey),
    })),
  ]

  const sortOptions: Array<{ id: SortMode; label: string }> = [
    { id: 'popular', label: t('sort.popular') },
    { id: 'name', label: t('sort.name') },
    { id: 'endingSoon', label: t('sort.endingSoon') },
  ]

  const sortMenu = (align: 'start' | 'end', showLabel: boolean) => (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="shrink-0 cursor-pointer" aria-label={t('sort.label')}>
          <IconArrowsSort className="size-4" />
          {showLabel ? <span className="hidden min-[1350px]:inline">{t(`sort.${sort}`)}</span> : null}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align={align}>
        <DropdownMenuRadioGroup
          value={sort}
          onValueChange={(value) => {
            if (value === 'popular' || value === 'name' || value === 'endingSoon') {
              onSortChange(value)
            }
          }}
        >
          {sortOptions.map((option) => (
            <DropdownMenuRadioItem key={option.id} value={option.id}>
              {option.label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )

  return (
    <div className="sticky top-14 z-40 mt-14 border-b bg-background/80 backdrop-blur-md">
      <div className="flex items-center gap-2 px-4 py-2">
        <div className="flex min-w-0 flex-1 items-center justify-start gap-2 overflow-x-auto">
          {sports.map((item) => (
            <Button
              key={item.id}
              variant={sport === item.id ? 'secondary' : 'ghost'}
              size="sm"
              className="shrink-0 cursor-pointer"
              aria-label={item.Icon ? item.label : undefined}
              onClick={() => onSportChange(item.id)}
            >
              {item.Icon ? <item.Icon className="size-4" /> : null}
              <span className={item.Icon ? 'hidden min-[1300px]:inline' : undefined}>{item.label}</span>
            </Button>
          ))}
        </div>

        <div className="hidden shrink-0 items-center gap-2 md:flex">
          {sortMenu('end', true)}
          <TournamentSearch className="w-48 shrink-0 md:w-56" value={search} onChange={onSearchChange} />
        </div>
      </div>

      <div className="flex items-center gap-2 border-t px-4 py-2 md:hidden">
        {sortMenu('start', false)}
        <TournamentSearch className="min-w-0 flex-1" value={search} onChange={onSearchChange} />
      </div>
    </div>
  )
}
