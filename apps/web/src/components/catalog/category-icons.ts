// AI-curated category → Lucide icon map (one hand-picked icon per category).
// Used by CategoryCard when a category has no uploaded image (image_url).
// Keyed by category slug; falls back to DEFAULT_CATEGORY_ICON for any unmapped
// (e.g. newly added) category. All names verified against lucide-react@1.17.0.
import {
  Wrench, Cpu, Waves, Zap, Plug, Plug2, PlugZap, HardHat, Thermometer, Cog,
  Monitor, Music, Droplets, Ruler, Gauge, BrickWall, Cylinder, Factory, Radar,
  FlaskConical, Stethoscope, Boxes, House, Disc3, BatteryFull, Cable, PocketKnife,
  Usb, Bolt, Activity, ScanLine, ScanSearch, Lightbulb, SlidersHorizontal, Sun,
  Omega, AudioWaveform, Power, ToggleRight, ToggleLeft, CircuitBoard, Package,
  Crosshair, Grip, Unplug, Link, Magnet, Spline,
  type LucideIcon,
} from 'lucide-react'

export const DEFAULT_CATEGORY_ICON: LucideIcon = Package

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  // ── Top-level ─────────────────────────────────────────────
  'asboblar': Wrench,
  'avtomatika-boshqaruv': Cpu,
  'chastota-datchiklari': Waves,
  'elektr-jihozlari': Zap,
  'elektrqurilmalar': Plug,
  'himoya-vositalari': HardHat,
  'issiqlik-almashuvlar': Thermometer,
  'klapanlar-fitinglar': Cog,
  'kompyuterlar': Monitor,
  'musiqa-asboblari': Music,
  'nasos-kompressorlar': Droplets,
  'olchash-asboblari': Ruler,
  'olchov-uskunalari': Gauge,
  'qurilish-materiallari': BrickWall,
  'quvur-armatura': Cylinder,
  'sanoat-uskunalari': Factory,
  'sensor-datchiklar': Radar,
  'suyuqlik-olchash': FlaskConical,
  'tibbiyot': Stethoscope,
  'uskunalar': Boxes,
  'uy-va-bog-uchun-maxsulotlar': House,
  // ── Sub-categories ────────────────────────────────────────
  'barabanlar': Disc3,
  'batareykalar': BatteryFull,
  'rozetkalar': Plug2,
  'tarmoq-uzaytirgichlari': Cable,
  'boshqa-turdagi-asboblar': PocketKnife,
  'usb-uyalar': Usb,
  'vintlar': Bolt,
  'analizatorlar': ScanLine,
  'boshqa-turdagi-olchov-asboblari': Gauge,
  'detetektorlar': ScanSearch,
  'indikatorlar': Lightbulb,
  'issiqlik-olchov-asboblari': Thermometer,
  'kalibratorlar': SlidersHorizontal,
  'lyuksometrlar': Sun,
  'multimetrlar': Gauge,
  'olchagichlar': Ruler,
  'olchov-generatorlari': AudioWaveform,
  'olchov-uchun-signal-ozgartirgichlar': Waves,
  'ohmmetr': Omega,
  'ostsillograflar': Activity,
  'sarflash-hisoblagichlari': Gauge,
  'shupslar': Crosshair,
  'tok-qisqichlari': Grip,
  'voltmetr': Gauge,
  'termometrlar': Thermometer,
  'avtomatik-ochiruvchilar': ToggleRight,
  'boglovchi-shinalar': Spline,
  'boshqa-turdagi-elektr-uskunalar': Zap,
  'chastota-ozgartirgichlari': Waves,
  'dip-ozgartirgichlar': ToggleLeft,
  'elektr-kabellar': Cable,
  'elektr-kabellari-qoshimcha-qismlar': Unplug,
  'galtaklar': Disc3,
  'kontaktorlar': Power,
  'mikroprotsessorlar-uchun-datchiklar': Cpu,
  'mikrosxemalar-uchun-kontrollerlar': CircuitBoard,
  'quvvat-adapterlari': PlugZap,
  'rele': Zap,
  'tok-transformatorlari': Magnet,
  'ulagich-va-boglagichlar': Link,
  'boshqa-turdagi-sanoat-uskunalari': Factory,
  'laboratoriya-olchov-asboblari': FlaskConical,
  'nasoslar': Droplets,
  'qadoqlovchi-uskunalar-uchun-detalalr': Package,
}

/** Resolve a category slug to its curated Lucide icon (or the default). */
export function categoryIcon(slug: string | null | undefined): LucideIcon {
  return (slug && CATEGORY_ICONS[slug]) || DEFAULT_CATEGORY_ICON
}
