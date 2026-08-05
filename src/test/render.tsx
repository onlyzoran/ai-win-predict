import { render } from '@testing-library/react'
import { I18nextProvider } from 'react-i18next'
import { MemoryRouter } from 'react-router'
import type { ReactElement } from 'react'
import i18n from '@/i18n'

const basename = import.meta.env.BASE_URL.replace(/\/$/, '') || '/'

export function renderWithProviders(
  ui: ReactElement,
  options?: { initialEntries?: string[] },
) {
  const entries = (options?.initialEntries ?? ['/']).map((path) =>
    path.startsWith(basename) ? path : `${basename}${path === '/' ? '/' : path}`,
  )

  return render(
    <I18nextProvider i18n={i18n}>
      <MemoryRouter basename={basename} initialEntries={entries}>
        {ui}
      </MemoryRouter>
    </I18nextProvider>,
  )
}
