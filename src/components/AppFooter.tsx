import { useTranslation } from 'react-i18next'

const version = __APP_VERSION__

export function AppFooter() {
  const { t } = useTranslation()

  return (
    <footer className="mt-auto border-t border-border/60 py-4">
      <div className="container mx-auto px-4 text-right text-xs text-muted-foreground">
        {t('app.version', { version })}
      </div>
    </footer>
  )
}
