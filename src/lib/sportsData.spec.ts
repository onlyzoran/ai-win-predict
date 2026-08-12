import { afterEach, describe, expect, it, vi } from 'vitest'
import { FALLBACK_SPORTS } from '@/types/sport'
import {
  fetchSportsCatalog,
  getFallbackSportsCatalog,
  resolveSportsCatalog,
} from './sportsData'

function jsonResponse(data: unknown) {
  return {
    ok: true,
    json: async () => data,
  }
}

function errorResponse(status = 500) {
  return {
    ok: false,
    status,
    json: async () => ({}),
  }
}

describe('resolveSportsCatalog', () => {
  it('drops disabled items and missing slugs, then sorts by sortOrder', () => {
    const resolved = resolveSportsCatalog([
      { id: 'b', slug: 'basketball', label: 'Basketball', iconKey: 'basketball', sortOrder: 20, isEnabled: true },
      { id: 'off', slug: 'golf', label: 'Golf', iconKey: 'golf', sortOrder: 5, isEnabled: false },
      { id: 'a', slug: 'football', label: 'Football', iconKey: 'football', sortOrder: 10, isEnabled: true },
      { id: 'empty', slug: '', label: 'Nope', iconKey: 'nope', sortOrder: 1, isEnabled: true },
    ])

    expect(resolved.map((item) => item.slug)).toEqual(['football', 'basketball'])
  })
})

describe('getFallbackSportsCatalog', () => {
  it('returns the eight built-in sports in sortOrder', () => {
    expect(getFallbackSportsCatalog().map((item) => item.slug)).toEqual(
      FALLBACK_SPORTS.map((item) => item.slug),
    )
  })
})

describe('fetchSportsCatalog', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
  })

  it('loads a JSON array from VITE_SPORTS_URL', async () => {
    vi.stubEnv('VITE_SPORTS_URL', 'http://example.test/api/sports')
    vi.stubGlobal(
      'fetch',
      vi.fn<(input: RequestInfo | URL) => Promise<unknown>>().mockResolvedValue(
        jsonResponse([
          { id: '1', slug: 'football', label: 'Football', iconKey: 'football', sortOrder: 10, isEnabled: true },
        ]),
      ),
    )

    await expect(fetchSportsCatalog()).resolves.toEqual([
      { id: '1', slug: 'football', label: 'Football', iconKey: 'football', sortOrder: 10, isEnabled: true },
    ])
    expect(fetch).toHaveBeenCalledWith('http://example.test/api/sports', {
      headers: { Accept: 'application/json' },
    })
  })

  it('throws when the payload is not JSON array', async () => {
    vi.stubEnv('VITE_SPORTS_URL', 'http://example.test/api/sports')
    vi.stubGlobal(
      'fetch',
      vi.fn<() => Promise<unknown>>().mockResolvedValue(jsonResponse({ sports: [] })),
    )

    await expect(fetchSportsCatalog()).rejects.toThrow('Invalid sports catalog payload')
  })

  it('throws on a non-OK response', async () => {
    vi.stubEnv('VITE_SPORTS_URL', 'http://example.test/api/sports')
    vi.stubGlobal('fetch', vi.fn<() => Promise<unknown>>().mockResolvedValue(errorResponse(503)))

    await expect(fetchSportsCatalog()).rejects.toThrow('Failed to load sports catalog: 503')
  })

  it('throws when the body is not JSON', async () => {
    vi.stubEnv('VITE_SPORTS_URL', 'http://example.test/api/sports')
    vi.stubGlobal(
      'fetch',
      vi.fn<() => Promise<unknown>>().mockResolvedValue({
        ok: true,
        json: async () => {
          throw new SyntaxError('Unexpected token <')
        },
      }),
    )

    await expect(fetchSportsCatalog()).rejects.toThrow('Unexpected token <')
  })
})
