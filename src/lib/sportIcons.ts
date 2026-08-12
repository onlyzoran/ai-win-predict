import {
  sportIcons as allSportIcons,
  type IconComponent,
} from '@onlyzoran/ai-win-predict-icons'

export { allSportIcons as sportIcons }
export type { IconComponent }

export function getSportIcon(iconKey: string | undefined): IconComponent | undefined {
  if (!iconKey || !(iconKey in allSportIcons)) {
    return undefined
  }
  return allSportIcons[iconKey as keyof typeof allSportIcons]
}
