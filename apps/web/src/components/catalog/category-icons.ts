// Category icons. The admin stores a chosen Lucide icon NAME in categories.icon
// (auto-picked by AI on save, manually overridable). This module is the single
// source of allowed icons + the render-time resolver.
//   - ICONS:               name -> Lucide component (the allowed set; AI + picker choose from these keys)
//   - CATEGORY_ICON_NAMES: the allowed names (for the AI prompt + admin picker)
//   - keywordIcon():       deterministic fallback from the category name (no AI)
//   - resolveCategoryIcon(): DB icon -> seed slug map -> default
import {
  Wrench, Cpu, Waves, Zap, Plug, Plug2, PlugZap, HardHat, Thermometer, Cog,
  Monitor, Music, Droplets, Ruler, Gauge, BrickWall, Cylinder, Factory, Radar,
  FlaskConical, Stethoscope, Boxes, House, Disc3, BatteryFull, Cable, PocketKnife,
  Usb, Bolt, Activity, ScanLine, ScanSearch, Lightbulb, SlidersHorizontal, Sun,
  Omega, AudioWaveform, Power, ToggleRight, ToggleLeft, CircuitBoard, Package,
  Crosshair, Grip, Unplug, Link, Magnet, Spline,
  type LucideIcon,
} from 'lucide-react'

export const ICONS: Record<string, LucideIcon> = {
  Wrench, Cpu, Waves, Zap, Plug, Plug2, PlugZap, HardHat, Thermometer, Cog,
  Monitor, Music, Droplets, Ruler, Gauge, BrickWall, Cylinder, Factory, Radar,
  FlaskConical, Stethoscope, Boxes, House, Disc3, BatteryFull, Cable, PocketKnife,
  Usb, Bolt, Activity, ScanLine, ScanSearch, Lightbulb, SlidersHorizontal, Sun,
  Omega, AudioWaveform, Power, ToggleRight, ToggleLeft, CircuitBoard, Package,
  Crosshair, Grip, Unplug, Link, Magnet, Spline,
}

export const DEFAULT_ICON_NAME = 'Package'
export const CATEGORY_ICON_NAMES = Object.keys(ICONS)

export function isIconName(n: unknown): n is string {
  return typeof n === 'string' && n in ICONS
}

// Curated icons for the existing seed categories (slug -> icon name). Acts as a
// fallback for rows that don't yet have an `icon` value in the DB.
const SLUG_ICON_NAMES: Record<string, string> = {
  'asboblar': 'Wrench', 'avtomatika-boshqaruv': 'Cpu', 'chastota-datchiklari': 'Waves',
  'elektr-jihozlari': 'Zap', 'elektrqurilmalar': 'Plug', 'himoya-vositalari': 'HardHat',
  'issiqlik-almashuvlar': 'Thermometer', 'klapanlar-fitinglar': 'Cog', 'kompyuterlar': 'Monitor',
  'musiqa-asboblari': 'Music', 'nasos-kompressorlar': 'Droplets', 'olchash-asboblari': 'Ruler',
  'olchov-uskunalari': 'Gauge', 'qurilish-materiallari': 'BrickWall', 'quvur-armatura': 'Cylinder',
  'sanoat-uskunalari': 'Factory', 'sensor-datchiklar': 'Radar', 'suyuqlik-olchash': 'FlaskConical',
  'tibbiyot': 'Stethoscope', 'uskunalar': 'Boxes', 'uy-va-bog-uchun-maxsulotlar': 'House',
  'barabanlar': 'Disc3', 'batareykalar': 'BatteryFull', 'rozetkalar': 'Plug2',
  'tarmoq-uzaytirgichlari': 'Cable', 'boshqa-turdagi-asboblar': 'PocketKnife', 'usb-uyalar': 'Usb',
  'vintlar': 'Bolt', 'analizatorlar': 'ScanLine', 'boshqa-turdagi-olchov-asboblari': 'Gauge',
  'detetektorlar': 'ScanSearch', 'indikatorlar': 'Lightbulb', 'issiqlik-olchov-asboblari': 'Thermometer',
  'kalibratorlar': 'SlidersHorizontal', 'lyuksometrlar': 'Sun', 'multimetrlar': 'Gauge',
  'olchagichlar': 'Ruler', 'olchov-generatorlari': 'AudioWaveform',
  'olchov-uchun-signal-ozgartirgichlar': 'Waves', 'ohmmetr': 'Omega', 'ostsillograflar': 'Activity',
  'sarflash-hisoblagichlari': 'Gauge', 'shupslar': 'Crosshair', 'tok-qisqichlari': 'Grip',
  'voltmetr': 'Gauge', 'termometrlar': 'Thermometer', 'avtomatik-ochiruvchilar': 'ToggleRight',
  'boglovchi-shinalar': 'Spline', 'boshqa-turdagi-elektr-uskunalar': 'Zap',
  'chastota-ozgartirgichlari': 'Waves', 'dip-ozgartirgichlar': 'ToggleLeft', 'elektr-kabellar': 'Cable',
  'elektr-kabellari-qoshimcha-qismlar': 'Unplug', 'galtaklar': 'Disc3', 'kontaktorlar': 'Power',
  'mikroprotsessorlar-uchun-datchiklar': 'Cpu', 'mikrosxemalar-uchun-kontrollerlar': 'CircuitBoard',
  'quvvat-adapterlari': 'PlugZap', 'rele': 'Zap', 'tok-transformatorlari': 'Magnet',
  'ulagich-va-boglagichlar': 'Link', 'boshqa-turdagi-sanoat-uskunalari': 'Factory',
  'laboratoriya-olchov-asboblari': 'FlaskConical', 'nasoslar': 'Droplets',
  'qadoqlovchi-uskunalar-uchun-detalalr': 'Package',
}

// Deterministic, AI-free fallback: guess an icon from keywords in the name.
const KEYWORDS: [RegExp, string][] = [
  [/nasos|kompressor|suyuq|pump/i, 'Droplets'],
  [/kabel|cable|provod|sim/i, 'Cable'],
  [/datchik|sensor/i, 'Radar'],
  [/multimetr|voltmetr|ampermetr|o.?lch|metr|gauge/i, 'Gauge'],
  [/ohm/i, 'Omega'],
  [/ostsillograf|signal|generator|chastota|waveform/i, 'Waves'],
  [/batar|battery|akkum/i, 'BatteryFull'],
  [/usb/i, 'Usb'],
  [/rozetka|vilka|socket/i, 'Plug2'],
  [/rele|kontaktor|avtomat|ochiruvchi|relay|breaker/i, 'ToggleRight'],
  [/kabel|kontroller|mikrosxema|chip|protsessor|plata/i, 'CircuitBoard'],
  [/kompyuter|computer|monitor|ekran/i, 'Monitor'],
  [/tibbiyot|medic|stetoskop/i, 'Stethoscope'],
  [/himoya|ppe|xavfsiz|kaska/i, 'HardHat'],
  [/issiqlik|temperatur|termo|thermo/i, 'Thermometer'],
  [/klapan|fiting|valve|armatura|quvur|truba|pipe/i, 'Cylinder'],
  [/qurilish|construct|material|beton|kirpich/i, 'BrickWall'],
  [/musiqa|music/i, 'Music'],
  [/laboratoriya|lab|analiz|reaktiv/i, 'FlaskConical'],
  [/qadoq|pack|upakov/i, 'Package'],
  [/elektr|tok|quvvat|electr|adapter/i, 'Zap'],
  [/sanoat|zavod|factory|industrial/i, 'Factory'],
  [/asbob|tool|uskuna|instrument/i, 'Wrench'],
]

export function keywordIcon(name: string): string {
  const n = name || ''
  for (const [re, icon] of KEYWORDS) if (re.test(n)) return icon
  return DEFAULT_ICON_NAME
}

/** DB icon (AI/manual) → seed slug map → default. Always returns a component. */
export function resolveCategoryIcon(icon?: string | null, slug?: string | null): LucideIcon {
  if (icon && ICONS[icon]) return ICONS[icon]
  if (slug && SLUG_ICON_NAMES[slug] && ICONS[SLUG_ICON_NAMES[slug]]) return ICONS[SLUG_ICON_NAMES[slug]]
  return ICONS[DEFAULT_ICON_NAME]
}
