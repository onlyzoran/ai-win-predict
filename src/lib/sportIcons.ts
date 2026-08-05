import type { IconComponent } from '@/types/league'
import type { Sport } from '@/types/sport'

/** Placeholder until real SVG icons are added. */
function PlaceholderIcon(_props: { size?: number | string; stroke?: number | string; className?: string }) {
  return null
}

export const sportIcons: Record<Sport, IconComponent> = {
  football: PlaceholderIcon,
  basketball: PlaceholderIcon,
  americanFootball: PlaceholderIcon,
  hockey: PlaceholderIcon,
  baseball: PlaceholderIcon,
  motorsport: PlaceholderIcon,
  golf: PlaceholderIcon,
  politics: PlaceholderIcon,
}
