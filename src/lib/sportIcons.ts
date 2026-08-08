import {
  sportIcons as allSportIcons,
  type IconComponent,
} from '@onlyzoran/ai-win-predict-icons'
import type { Sport } from '@/types/sport'

/** Only sports the app supports (icons package may export extras). */
export const sportIcons: Record<Sport, IconComponent> = {
  football: allSportIcons.football,
  basketball: allSportIcons.basketball,
  americanFootball: allSportIcons.americanFootball,
  hockey: allSportIcons.hockey,
  baseball: allSportIcons.baseball,
  motorsport: allSportIcons.motorsport,
  golf: allSportIcons.golf,
  politics: allSportIcons.politics,
}
