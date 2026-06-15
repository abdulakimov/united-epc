// Lucide icon components for categories. Render side only — DO NOT import this
// from server-only modules (it pulls lucide-react); use category-icon-names.ts
// there instead. The admin stores a chosen icon NAME in categories.icon.
import {
  Wrench, Cpu, Waves, Zap, Plug, Plug2, PlugZap, HardHat, Thermometer, Cog,
  Monitor, Music, Droplets, Ruler, Gauge, BrickWall, Cylinder, Factory, Radar,
  FlaskConical, Stethoscope, Boxes, House, Disc3, BatteryFull, Cable, PocketKnife,
  Usb, Bolt, Activity, ScanLine, ScanSearch, Lightbulb, SlidersHorizontal, Sun,
  Omega, AudioWaveform, Power, ToggleRight, ToggleLeft, CircuitBoard, Package,
  Crosshair, Grip, Unplug, Link, Magnet, Spline,
  type LucideIcon,
} from 'lucide-react'
import { SLUG_ICON_NAMES, DEFAULT_ICON_NAME } from './category-icon-names'

export const ICONS: Record<string, LucideIcon> = {
  Wrench, Cpu, Waves, Zap, Plug, Plug2, PlugZap, HardHat, Thermometer, Cog,
  Monitor, Music, Droplets, Ruler, Gauge, BrickWall, Cylinder, Factory, Radar,
  FlaskConical, Stethoscope, Boxes, House, Disc3, BatteryFull, Cable, PocketKnife,
  Usb, Bolt, Activity, ScanLine, ScanSearch, Lightbulb, SlidersHorizontal, Sun,
  Omega, AudioWaveform, Power, ToggleRight, ToggleLeft, CircuitBoard, Package,
  Crosshair, Grip, Unplug, Link, Magnet, Spline,
}

export { CATEGORY_ICON_NAMES, DEFAULT_ICON_NAME } from './category-icon-names'

/** DB icon (AI/manual) → seed slug map → default. Always returns a component. */
export function resolveCategoryIcon(icon?: string | null, slug?: string | null): LucideIcon {
  if (icon && ICONS[icon]) return ICONS[icon]
  if (slug && SLUG_ICON_NAMES[slug] && ICONS[SLUG_ICON_NAMES[slug]]) return ICONS[SLUG_ICON_NAMES[slug]]
  return ICONS[DEFAULT_ICON_NAME]
}
