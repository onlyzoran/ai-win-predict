import { useTranslation } from 'react-i18next'

const version = __APP_VERSION__

const stack = [
  'React',
  'Vite',
  'TypeScript',
  'Tailwind',
  'React Router',
  'i18n',
  'Radix',
  'Unovis',
] as const

const stackRows = [stack.slice(0, 4), stack.slice(4)] as const

export function AppFooter() {
  const { t } = useTranslation()

  return (
    <footer className="mt-auto border-t border-border/60 py-4">
      <div className="w-full px-6 text-xs text-muted-foreground">
        {/* Mobile: two balanced rows */}
        <div className="flex flex-col gap-0.5 sm:hidden">
          {stackRows.map((row, rowIndex) => (
            <ul key={rowIndex} className="flex flex-wrap items-center gap-x-1.5">
              {row.map((item, index) => (
                <li key={item} className="inline-flex items-center">
                  <span>{item}</span>
                  {index < row.length - 1 ? (
                    <span aria-hidden="true" className="ml-1.5 text-border">
                      ·
                    </span>
                  ) : null}
                </li>
              ))}
              {rowIndex === 0 ? (
                <li className="ml-auto tabular-nums">{t('app.version', { version })}</li>
              ) : null}
            </ul>
          ))}
        </div>

        {/* sm+: single row */}
        <ul className="hidden flex-wrap items-center gap-x-1.5 gap-y-0.5 sm:flex">
          {stack.map((item, index) => (
            <li key={item} className="inline-flex items-center">
              <span>{item}</span>
              {index < stack.length - 1 ? (
                <span aria-hidden="true" className="ml-1.5 text-border">
                  ·
                </span>
              ) : null}
            </li>
          ))}
          <li className="ml-auto tabular-nums">{t('app.version', { version })}</li>
        </ul>
      </div>
    </footer>
  )
}
