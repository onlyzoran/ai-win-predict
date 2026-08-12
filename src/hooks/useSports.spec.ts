import { renderHook, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useSports } from './useSports'
import { getFallbackSportsCatalog } from '@/lib/sportsData'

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

const catalog = [
  { id: '1', slug: 'tennis', label: 'Tennis', iconKey: 'tennis', sortOrder: 15, isEnabled: true },
  { id: '2', slug: 'football', label: 'Football', iconKey: 'football', sortOrder: 10, isEnabled: true },
]

describe('useSports', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
  })

  it('starts with fallback sports and replaces them with the API catalog in sortOrder', async () => {
    vi.stubEnv('VITE_SPORTS_URL', 'http://example.test/api/sports')
    vi.stubGlobal('fetch', vi.fn<() => Promise<unknown>>().mockResolvedValue(jsonResponse(catalog)))

    const { result } = renderHook(() => useSports())

    expect(result.current.sports.map((item) => item.slug)).toEqual(
      getFallbackSportsCatalog().map((item) => item.slug),
    )

    await waitFor(() => expect(result.current.isLoading).toBe(false))

    expect(result.current.loadError).toBeNull()
    expect(result.current.sports.map((item) => item.slug)).toEqual(['football', 'tennis'])
  })

  it('keeps fallback sports when the request fails', async () => {
    vi.stubEnv('VITE_SPORTS_URL', 'http://example.test/api/sports')
    vi.stubGlobal('fetch', vi.fn<() => Promise<unknown>>().mockResolvedValue(errorResponse(503)))

    const { result } = renderHook(() => useSports())
    await waitFor(() => expect(result.current.isLoading).toBe(false))

    expect(result.current.loadError).toMatch(/503/)
    expect(result.current.sports.map((item) => item.slug)).toEqual(
      getFallbackSportsCatalog().map((item) => item.slug),
    )
  })

  it('keeps fallback sports when the catalog is empty', async () => {
    vi.stubEnv('VITE_SPORTS_URL', 'http://example.test/api/sports')
    vi.stubGlobal('fetch', vi.fn<() => Promise<unknown>>().mockResolvedValue(jsonResponse([])))

    const { result } = renderHook(() => useSports())
    await waitFor(() => expect(result.current.isLoading).toBe(false))

    expect(result.current.loadError).toBeNull()
    expect(result.current.sports.map((item) => item.slug)).toEqual(
      getFallbackSportsCatalog().map((item) => item.slug),
    )
  })
})
