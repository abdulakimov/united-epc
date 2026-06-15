// Lucide-FREE category-icon metadata. Safe to import from server-only modules
// (AI suggester / route handlers) without pulling lucide-react into that bundle.
// The actual icon components live in category-icons.ts.

export const DEFAULT_ICON_NAME = 'Package'

export const CATEGORY_ICON_NAMES = [
  'Wrench', 'Cpu', 'Waves', 'Zap', 'Plug', 'Plug2', 'PlugZap', 'HardHat', 'Thermometer', 'Cog',
  'Monitor', 'Music', 'Droplets', 'Ruler', 'Gauge', 'BrickWall', 'Cylinder', 'Factory', 'Radar',
  'FlaskConical', 'Stethoscope', 'Boxes', 'House', 'Disc3', 'BatteryFull', 'Cable', 'PocketKnife',
  'Usb', 'Bolt', 'Activity', 'ScanLine', 'ScanSearch', 'Lightbulb', 'SlidersHorizontal', 'Sun',
  'Omega', 'AudioWaveform', 'Power', 'ToggleRight', 'ToggleLeft', 'CircuitBoard', 'Package',
  'Crosshair', 'Grip', 'Unplug', 'Link', 'Magnet', 'Spline',
]

const NAME_SET = new Set(CATEGORY_ICON_NAMES)
export function isIconName(n: unknown): n is string {
  return typeof n === 'string' && NAME_SET.has(n)
}

// Curated icons for the existing seed categories (slug -> icon name); fallback
// for rows without an `icon` value in the DB.
export const SLUG_ICON_NAMES: Record<string, string> = {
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
  [/kontroller|mikrosxema|chip|protsessor|plata/i, 'CircuitBoard'],
  [/kompyuter|computer|monitor|ekran/i, 'Monitor'],
  [/tibbiyot|medic|stetoskop/i, 'Stethoscope'],
  [/himoya|ppe|xavfsiz|kaska/i, 'HardHat'],
  [/issiqlik|temperatur|termo|thermo|konditsioner|panel/i, 'Thermometer'],
  [/klapan|fiting|valve|armatura|quvur|truba|pipe/i, 'Cylinder'],
  [/qurilish|construct|material|beton|kirpich/i, 'BrickWall'],
  [/musiqa|music/i, 'Music'],
  [/laboratoriya|lab|analiz|reaktiv/i, 'FlaskConical'],
  [/qadoq|pack|upakov/i, 'Package'],
  [/payvand|weld/i, 'Wrench'],
  [/quyosh|solar|panel/i, 'Sun'],
  [/elektr|tok|quvvat|electr|adapter/i, 'Zap'],
  [/sanoat|zavod|factory|industrial/i, 'Factory'],
  [/asbob|tool|uskuna|instrument/i, 'Wrench'],
]

export function keywordIcon(name: string): string {
  const n = name || ''
  for (const [re, icon] of KEYWORDS) if (re.test(n)) return icon
  return DEFAULT_ICON_NAME
}
