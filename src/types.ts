export type WinMode = 'single_winner' | 'multiple_winners' | 'single_loser';
export type GameCategory = 'strategy' | 'speed' | 'luck' | 'party' | 'memory';
export type FilterTag = 'favorites' | 'short' | 'speed' | 'strategy';

export type Language = 'he' | 'en';
export type ThemeMode = 'dark' | 'light';

export interface PowerCardItem {
  rank: string;
  suit?: 'red' | 'black' | 'gold';
  descHe: string;
  descEn: string;
}

export interface Game {
  id: string;
  nogaRecommended?: boolean;
  category?: GameCategory;
  isShort?: boolean;
  scorekeeperType?: 'yaniv' | 'betting';
  powerCards?: PowerCardItem[];
  minPlayers: number;
  maxPlayers: number;
  durationHe: string;
  durationEn: string;
  winMode: WinMode;
  nameHe: string;
  nameEn: string;
  shortSummaryHe: string;
  shortSummaryEn: string;
  playersNoteHe: string;
  playersNoteEn: string;
  objectiveHe: string;
  objectiveEn: string;
  setupHe: string;
  setupEn: string;
  gameplayHe: string;
  gameplayEn: string;
}

export interface MatchRecord {
  id: string;
  gameId: string;
  date: string; // YYYY-MM-DD
  participants: string[];
  winners: string[];
  loser?: string;
  note?: string;
  createdAt: number;
}

export interface BackupPayload {
  version: number;
  exportedAt: string;
  games: Game[];
  favorites: string[];
  matches: MatchRecord[];
  players: string[];
}
