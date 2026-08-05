import {
  IconBallAmericanFootball,
  IconBallBaseball,
  IconBallBasketball,
  IconBallFootball,
  IconFlag,
  IconGolf,
  IconHockey,
  IconSteeringWheel,
} from '@/components/icons'
import type { IconComponent } from '@/types/league'
import type { Sport } from '@/types/sport'

export const sportIcons: Record<Sport, IconComponent> = {
  football: IconBallFootball,
  basketball: IconBallBasketball,
  americanFootball: IconBallAmericanFootball,
  hockey: IconHockey,
  baseball: IconBallBaseball,
  motorsport: IconSteeringWheel,
  golf: IconGolf,
  politics: IconFlag,
}
