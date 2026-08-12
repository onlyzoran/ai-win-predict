import { FALLBACK_SPORTS, type SportCatalogItem } from '@/types/sport'

export async function fetchSportsCatalog(): Promise<SportCatalogItem[]> {
  const sportsUrl = (import.meta.env.VITE_SPORTS_URL ?? '').replace(/\/$/, '')
  if (!sportsUrl) {
    throw new Error('VITE_SPORTS_URL is not set')
  }

  const res = await fetch(sportsUrl, {
    headers: { Accept: 'application/json' },
  })
  if (!res.ok) {
    throw new Error(`Failed to load sports catalog: ${res.status}`)
  }

  const data: unknown = await res.json()
  if (!Array.isArray(data)) {
    throw new Error('Invalid sports catalog payload')
  }

  return data as SportCatalogItem[]
}

export function resolveSportsCatalog(items: SportCatalogItem[]): SportCatalogItem[] {
  return items
    .filter((item) => item.isEnabled !== false && Boolean(item.slug))
    .slice()
    .sort((a, b) => a.sortOrder - b.sortOrder)
}

export function getFallbackSportsCatalog(): SportCatalogItem[] {
  return resolveSportsCatalog(FALLBACK_SPORTS)
}
