import { describe, expect, it } from 'vitest'
import { getSportIcon, sportIcons } from './sportIcons'

describe('getSportIcon', () => {
  it('returns a known icon from the icons package', () => {
    expect(getSportIcon('football')).toBe(sportIcons.football)
  })

  it('returns undefined for an unknown key instead of throwing', () => {
    expect(getSportIcon('not-a-sport')).toBeUndefined()
    expect(getSportIcon(undefined)).toBeUndefined()
    expect(getSportIcon('')).toBeUndefined()
  })
})
