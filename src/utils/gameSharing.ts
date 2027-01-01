import type { Game } from '../types';

const DEFAULT_PUBLIC_URL = 'https://nogauval.github.io/king-of-my-heart/';

export interface ParsedRulesResult {
  name?: string;
  minPlayers?: number;
  maxPlayers?: number;
  duration?: string;
  playersNote?: string;
  objective?: string;
  setup?: string;
  gameplay?: string;
  isShort?: boolean;
}

/**
 * Infers whether a game is short (<= 10 mins) from a duration string like "~5-10 דקות" or "~2 mins".
 */
export function inferIsShortFromDuration(duration: string): boolean {
  const nums = duration.match(/\d+/g)?.map(Number) ?? [];
  if (nums.length === 0) return false;
  const maxMins = Math.max(...nums);
  return maxMins > 0 && maxMins <= 10;
}

/**
 * Parses text formatted by the "Copy Rules / העתק חוקים" action into structured game fields.
 * Supports both Hebrew and English section headers.
 */
export function parsePastedRules(raw: string): ParsedRulesResult {
  const text = raw.replace(/\r\n/g, '\n').trim();
  if (!text) return {};

  const result: ParsedRulesResult = {};
  const lines = text.split('\n');

  type SectionKey = 'none' | 'players' | 'objective' | 'setup' | 'gameplay';
  let currentSection: SectionKey = 'none';
  const buffers: Record<Exclude<SectionKey, 'none'>, string[]> = {
    players: [],
    objective: [],
    setup: [],
    gameplay: [],
  };

  const matchHeader = (
    line: string
  ): { key: Exclude<SectionKey, 'none'>; inline: string } | null => {
    const cleaned = line.trim().replace(/^[*•\-–—\s]+/, '');
    const patterns: { key: Exclude<SectionKey, 'none'>; re: RegExp }[] = [
      { key: 'players', re: /^(?:כמות שחקנים|שחקנים|Player Count|Players)\s*[:：]\s*(.*)$/i },
      { key: 'objective', re: /^(?:מטרת המשחק|מטרה|Objective|Goal)\s*[:：]?\s*(.*)$/i },
      { key: 'setup', re: /^(?:הכנת המשחק|הכנה|Setup\s*&\s*Deal|Setup)\s*[:：]?\s*(.*)$/i },
      { key: 'gameplay', re: /^(?:מהלך המשחק|חוקים|Gameplay|Rules)\s*[:：]?\s*(.*)$/i },
    ];
    for (const p of patterns) {
      const m = cleaned.match(p.re);
      if (m) {
        return { key: p.key, inline: (m[1] ?? '').trim() };
      }
    }
    return null;
  };

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    const header = matchHeader(trimmed);
    if (header) {
      currentSection = header.key;
      if (header.inline) {
        buffers[currentSection].push(header.inline);
      }
      continue;
    }

    if (currentSection === 'none') {
      if (!result.name && trimmed) {
        result.name = trimmed.replace(/^🃏\s*/, '').trim();
      }
    } else {
      buffers[currentSection].push(rawLine);
    }
  }

  // Parse players line: e.g. "2–6 שחקנים (~5–10 דקות)" or "3-8 players · ~10 mins"
  const playersFull = buffers.players.join(' ').trim();
  if (playersFull) {
    let notePart = playersFull;

    // Extract duration inside trailing parentheses if present
    const parenMatch = playersFull.match(/\(([^()]*?(?:דק|min)[^()]*)\)\s*$/i);
    if (parenMatch) {
      result.duration = parenMatch[1].trim();
      notePart = playersFull.slice(0, parenMatch.index).trim();
    } else {
      // Or separated by middot ·
      const dotParts = playersFull.split('·').map((s) => s.trim());
      if (dotParts.length >= 2) {
        notePart = dotParts[0];
        result.duration = dotParts.slice(1).join(' · ');
      }
    }

    result.playersNote = notePart || playersFull;

    // Extract min/max player numbers
    const rangeMatch = notePart.match(/(\d+)\s*[-–—]\s*(\d+)/);
    if (rangeMatch) {
      result.minPlayers = Math.max(1, parseInt(rangeMatch[1], 10));
      result.maxPlayers = Math.max(result.minPlayers, parseInt(rangeMatch[2], 10));
    } else {
      const singleMatch = notePart.match(/(\d+)/);
      if (singleMatch) {
        const n = Math.max(1, parseInt(singleMatch[1], 10));
        result.minPlayers = n;
        result.maxPlayers = n;
      }
    }

    if (result.duration) {
      result.isShort = inferIsShortFromDuration(result.duration);
    }
  }

  const objective = buffers.objective.join('\n').trim();
  if (objective) result.objective = objective;

  const setup = buffers.setup.join('\n').trim();
  if (setup) result.setup = setup;

  const gameplay = buffers.gameplay.join('\n').trim();
  if (gameplay) result.gameplay = gameplay;

  return result;
}

/**
 * Encodes a Game object into a URL-safe base64 string (UTF-8 safe for Hebrew).
 */
function encodeUtf8Base64Url(jsonStr: string): string {
  const bytes = new TextEncoder().encode(jsonStr);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function decodeUtf8Base64Url(encoded: string): string {
  const padded = encoded
    .replace(/-/g, '+')
    .replace(/_/g, '/')
    .padEnd(encoded.length + ((4 - (encoded.length % 4)) % 4), '=');
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

/**
 * Generates a shareable link: https://nogauval.github.io/king-of-my-heart/#import=<encoded>
 */
export function buildShareGameUrl(game: Game): string {
  // Keep payload compact by stripping empty optional fields
  const compact: Partial<Game> = {
    id: game.id,
    nameHe: game.nameHe,
    nameEn: game.nameEn,
    minPlayers: game.minPlayers,
    maxPlayers: game.maxPlayers,
    durationHe: game.durationHe,
    durationEn: game.durationEn,
    winMode: game.winMode,
    shortSummaryHe: game.shortSummaryHe,
    shortSummaryEn: game.shortSummaryEn,
    playersNoteHe: game.playersNoteHe,
    playersNoteEn: game.playersNoteEn,
    objectiveHe: game.objectiveHe,
    objectiveEn: game.objectiveEn,
    setupHe: game.setupHe,
    setupEn: game.setupEn,
    gameplayHe: game.gameplayHe,
    gameplayEn: game.gameplayEn,
    ...(game.category ? { category: game.category } : {}),
    ...(game.isShort ? { isShort: true } : {}),
    ...(game.nogaRecommended ? { nogaRecommended: true } : {}),
    ...(game.scorekeeperType ? { scorekeeperType: game.scorekeeperType } : {}),
    ...(game.powerCards?.length ? { powerCards: game.powerCards } : {}),
  };

  const encoded = encodeUtf8Base64Url(JSON.stringify(compact));
  return `${DEFAULT_PUBLIC_URL}#import=${encoded}`;
}

/**
 * Decodes a Game from a URL hash like "#import=<base64url>". Returns null if absent or invalid.
 */
export function decodeGameFromHash(hash: string): Game | null {
  if (!hash) return null;
  const match = hash.match(/#import=([A-Za-z0-9\-_]+)/);
  if (!match) return null;

  try {
    const json = decodeUtf8Base64Url(match[1]);
    const parsed = JSON.parse(json) as Partial<Game>;
    if (!parsed || (!parsed.nameHe && !parsed.nameEn)) {
      return null;
    }

    const min = Math.max(1, Number(parsed.minPlayers) || 2);
    const max = Math.max(min, Number(parsed.maxPlayers) || 6);

    return {
      id:
        typeof parsed.id === 'string' && parsed.id.trim()
          ? parsed.id.trim()
          : `shared-${Date.now().toString(36)}`,
      nogaRecommended: Boolean(parsed.nogaRecommended),
      category: parsed.category,
      isShort: Boolean(parsed.isShort),
      scorekeeperType: parsed.scorekeeperType,
      powerCards: Array.isArray(parsed.powerCards) ? parsed.powerCards : undefined,
      minPlayers: min,
      maxPlayers: max,
      durationHe: parsed.durationHe || '~10 דקות',
      durationEn: parsed.durationEn || parsed.durationHe || '~10 mins',
      winMode:
        parsed.winMode === 'multiple_winners' || parsed.winMode === 'single_loser'
          ? parsed.winMode
          : 'single_winner',
      nameHe: parsed.nameHe || parsed.nameEn || '',
      nameEn: parsed.nameEn || parsed.nameHe || '',
      shortSummaryHe: parsed.shortSummaryHe || parsed.shortSummaryEn || '',
      shortSummaryEn: parsed.shortSummaryEn || parsed.shortSummaryHe || '',
      playersNoteHe: parsed.playersNoteHe || `${min}–${max} שחקנים`,
      playersNoteEn: parsed.playersNoteEn || `${min}–${max} players`,
      objectiveHe: parsed.objectiveHe || parsed.objectiveEn || '',
      objectiveEn: parsed.objectiveEn || parsed.objectiveHe || '',
      setupHe: parsed.setupHe || parsed.setupEn || '',
      setupEn: parsed.setupEn || parsed.setupHe || '',
      gameplayHe: parsed.gameplayHe || parsed.gameplayEn || '',
      gameplayEn: parsed.gameplayEn || parsed.gameplayHe || '',
    };
  } catch {
    return null;
  }
}
