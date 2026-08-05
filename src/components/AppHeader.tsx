import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { IconBrandGithub, IconLogin, IconMoon, IconSun } from '@onlyzoran/ai-win-predict-icons'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { getLocale, localeLabels, locales, setLocale, type Locale } from '@/i18n'
import { useTheme } from '@/hooks/useTheme'
import { cn } from '@/lib/utils'

export function AppHeader() {
  const { t, i18n } = useTranslation()
  const { isDark, toggleTheme } = useTheme()
  const locale = (locales.includes(i18n.language as Locale) ? i18n.language : getLocale()) as Locale

  return (
    <header className="fixed top-0 right-0 left-0 z-50 flex h-14 items-center justify-between border-b bg-background/80 px-6 shadow-sm backdrop-blur-md">
      <Link to="/" className="font-semibold text-foreground hover:opacity-80">
        {t('app.title')}
      </Link>
      <div className="flex items-center gap-1">
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger
            className="rounded-md px-2 py-1 text-sm font-medium text-muted-foreground uppercase outline-none transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
            aria-label={t('language.label')}
          >
            {locale}
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuRadioGroup
              value={locale}
              onValueChange={(value) => {
                if (locales.includes(value as Locale)) {
                  setLocale(value as Locale)
                }
              }}
            >
              {locales.map((code) => (
                <DropdownMenuRadioItem key={code} value={code}>
                  <span className="w-6 text-muted-foreground uppercase">{code}</span>
                  {localeLabels[code]}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
        <button
          type="button"
          onClick={toggleTheme}
          className={cn(
            'relative inline-flex h-7 w-14 shrink-0 items-center rounded-full border transition-colors focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none',
            isDark
              ? 'border-zinc-700 bg-zinc-800 text-zinc-100'
              : 'border-zinc-300 bg-zinc-100 text-zinc-500',
          )}
          aria-label={isDark ? t('theme.switchToLight') : t('theme.switchToDark')}
        >
          <span
            className={cn(
              'pointer-events-none absolute top-1/2 inline-flex size-6 -translate-y-1/2 items-center justify-center rounded-full transition-[left,right,background-color,color,box-shadow] duration-200',
              isDark
                ? 'right-0.5 left-auto bg-zinc-950 text-white shadow-[0_2px_10px_rgba(0,0,0,0.35)]'
                : 'left-0.5 right-auto bg-white text-zinc-500 shadow-[0_2px_8px_rgba(15,23,42,0.18)]',
            )}
          >
            {isDark ? <IconMoon className="size-3.5" stroke={2} /> : <IconSun className="size-3.5" stroke={2} />}
          </span>
        </button>
        <span className="mx-1 h-5 w-px bg-border" aria-hidden="true" />
        <a
          href="https://github.com/onlyzoran/win-predict-ai"
          target="_blank"
          rel="noreferrer"
          className="rounded-md p-2 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          aria-label="GitHub"
        >
          <IconBrandGithub size={16} />
        </a>
        <span className="mx-1 h-5 w-px bg-border" aria-hidden="true" />
        <a
          href="https://onlyzoran.github.io/win-predict-ai-admin"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 rounded-md p-2 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground sm:px-2 sm:py-1.5"
          aria-label={t('auth.login')}
        >
          <IconLogin size={16} />
          <span className="hidden sm:inline">{t('auth.login')}</span>
        </a>
      </div>
    </header>
  )
}
