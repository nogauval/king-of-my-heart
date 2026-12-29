import type { ThemeMode } from './types';

export interface ColorPalette {
  id: string;
  mode: ThemeMode;
  nameHe: string;
  nameEn: string;
  bg: string;
  card: string;
  accent: string;
  accentBright: string;
  accentSoft: string;
  accentBorder: string;
  accentContrast: string; // readable text color on top of accent button fill
  headerBg: string;
}

export const DARK_PALETTES: ColorPalette[] = [
  {
    id: 'royal-velvet',
    mode: 'dark',
    nameHe: 'קטיפה מלכותית',
    nameEn: 'Royal Velvet',
    bg: '#0B0B0D',
    card: '#18181C',
    accent: '#D4AF37',
    accentBright: '#E5C158',
    accentSoft: 'rgba(212, 175, 55, 0.15)',
    accentBorder: 'rgba(212, 175, 55, 0.34)',
    accentContrast: '#09090B',
    headerBg: 'rgba(11, 11, 13, 0.86)',
  },
  {
    id: 'casino-emerald',
    mode: 'dark',
    nameHe: 'אזמרגד קזינו',
    nameEn: 'Casino Emerald',
    bg: '#071A14',
    card: '#102B22',
    accent: '#E0B84C',
    accentBright: '#EECA6A',
    accentSoft: 'rgba(224, 184, 76, 0.16)',
    accentBorder: 'rgba(224, 184, 76, 0.36)',
    accentContrast: '#061510',
    headerBg: 'rgba(7, 26, 20, 0.88)',
  },
  {
    id: 'burgundy-lounge',
    mode: 'dark',
    nameHe: 'בורגונדי לאונג׳',
    nameEn: 'Burgundy Lounge',
    bg: '#16080B',
    card: '#281016',
    accent: '#E5B3A3',
    accentBright: '#F0C7BA',
    accentSoft: 'rgba(229, 179, 163, 0.16)',
    accentBorder: 'rgba(229, 179, 163, 0.36)',
    accentContrast: '#1A090C',
    headerBg: 'rgba(22, 8, 11, 0.88)',
  },
  {
    id: 'midnight-sapphire',
    mode: 'dark',
    nameHe: 'ספיר חצות',
    nameEn: 'Midnight Sapphire',
    bg: '#09111F',
    card: '#132038',
    accent: '#F0C674',
    accentBright: '#F7D591',
    accentSoft: 'rgba(240, 198, 116, 0.16)',
    accentBorder: 'rgba(240, 198, 116, 0.36)',
    accentContrast: '#09111F',
    headerBg: 'rgba(9, 17, 31, 0.88)',
  },
];

export const LIGHT_PALETTES: ColorPalette[] = [
  {
    id: 'cream-deck',
    mode: 'light',
    nameHe: 'קלפי שמנת',
    nameEn: 'Cream Deck',
    bg: '#F5F2EB',
    card: '#FFFFFF',
    accent: '#C81E32',
    accentBright: '#DF2B41',
    accentSoft: 'rgba(200, 30, 50, 0.11)',
    accentBorder: 'rgba(200, 30, 50, 0.30)',
    accentContrast: '#FFFFFF',
    headerBg: 'rgba(245, 242, 235, 0.88)',
  },
  {
    id: 'sky-mist',
    mode: 'light',
    nameHe: 'תכלת',
    nameEn: 'Sky Mist',
    bg: '#EAF3F8',
    card: '#FFFFFF',
    accent: '#2563EB',
    accentBright: '#3B82F6',
    accentSoft: 'rgba(37, 99, 235, 0.11)',
    accentBorder: 'rgba(37, 99, 235, 0.30)',
    accentContrast: '#FFFFFF',
    headerBg: 'rgba(234, 243, 248, 0.88)',
  },
  {
    id: 'warm-latte',
    mode: 'light',
    nameHe: 'חום לאטה',
    nameEn: 'Warm Latte',
    bg: '#F2EAE1',
    card: '#FFFDF9',
    accent: '#8B5E3C',
    accentBright: '#A37049',
    accentSoft: 'rgba(139, 94, 60, 0.12)',
    accentBorder: 'rgba(139, 94, 60, 0.32)',
    accentContrast: '#FFFFFF',
    headerBg: 'rgba(242, 234, 225, 0.88)',
  },
];

export const ALL_PALETTES: ColorPalette[] = [
  ...DARK_PALETTES,
  ...LIGHT_PALETTES,
];

export const DEFAULT_DARK_PALETTE_ID = 'midnight-sapphire';
export const DEFAULT_LIGHT_PALETTE_ID = 'sky-mist';

export function getPaletteById(
  id: string,
  mode: ThemeMode
): ColorPalette {
  const pool = mode === 'dark' ? DARK_PALETTES : LIGHT_PALETTES;
  return pool.find((p) => p.id === id) ?? pool[0];
}

export function applyPaletteToDocument(palette: ColorPalette): void {
  const root = document.documentElement;
  root.dataset.theme = palette.mode;
  root.style.setProperty('--bg-page', palette.bg);
  root.style.setProperty('--bg-surface', palette.card);
  root.style.setProperty('--bg-surface-elevated', palette.card);
  root.style.setProperty('--bg-header', palette.headerBg);
  root.style.setProperty('--gold', palette.accent);
  root.style.setProperty('--gold-fill', palette.accent);
  root.style.setProperty('--gold-bright', palette.accentBright);
  root.style.setProperty('--gold-soft', palette.accentSoft);
  root.style.setProperty('--gold-border', palette.accentBorder);
  root.style.setProperty('--accent-contrast', palette.accentContrast);

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', palette.bg);
  }
}
