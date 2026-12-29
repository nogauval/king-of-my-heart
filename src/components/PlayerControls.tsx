import { Dices, Users } from 'lucide-react';
import { UI_STRINGS } from '../i18n';
import type { FilterTag, Language } from '../types';

interface PlayerControlsProps {
  lang: Language;
  playerCount: number; // 0 = All, 1..9 = exact count, 10 = 10+
  onPlayerCountChange: (value: number) => void;
  activeFilters: FilterTag[];
  onToggleFilter: (tag: FilterTag) => void;
  filteredCount: number;
  isRolling: boolean;
  onSurpriseMe: () => void;
}

const TICKS = [
  { val: 0, labelHe: 'הכל', labelEn: 'All' },
  { val: 2, labelHe: '2', labelEn: '2' },
  { val: 4, labelHe: '4', labelEn: '4' },
  { val: 6, labelHe: '6', labelEn: '6' },
  { val: 8, labelHe: '8', labelEn: '8' },
  { val: 10, labelHe: '10+', labelEn: '10+' },
];

export function PlayerControls({
  lang,
  playerCount,
  onPlayerCountChange,
  activeFilters,
  onToggleFilter,
  filteredCount,
  isRolling,
  onSurpriseMe,
}: PlayerControlsProps) {
  const t = UI_STRINGS[lang];

  const getValueLabel = () => {
    if (playerCount === 0) return t.allPlayers;
    if (playerCount === 1) return `1 ${t.playerSingle}`;
    if (playerCount >= 10) return `10+ ${t.playersUnit}`;
    return `${playerCount} ${t.playersUnit}`;
  };

  const filterChips: { tag: FilterTag; emoji: string; label: string }[] = [
    { tag: 'favorites', emoji: '❤️', label: t.filterFavorites },
    { tag: 'short', emoji: '⏱️', label: t.filterShort },
    { tag: 'speed', emoji: '⚡', label: t.filterSpeed },
    { tag: 'strategy', emoji: '🧠', label: t.filterStrategy },
  ];

  return (
    <section
      id="controls-panel"
      className="controls-panel"
      aria-label={t.playerCountLabel}
    >
      <div id="player-slider-box" className="slider-box">
        <div className="slider-header">
          <label htmlFor="player-count-slider" className="slider-label">
            <Users size={15} strokeWidth={2.2} />
            <span>{t.playerCountLabel}</span>
          </label>
          <span className="slider-value-pill">{getValueLabel()}</span>
        </div>

        <div className="slider-track-wrap">
          <input
            id="player-count-slider"
            type="range"
            className="player-range-input"
            min={0}
            max={10}
            step={1}
            value={playerCount}
            onChange={(e) => onPlayerCountChange(Number(e.target.value))}
            aria-valuetext={getValueLabel()}
          />
        </div>

        <div className="slider-ticks" aria-hidden="true">
          {TICKS.map((tick) => (
            <span
              key={tick.val}
              className={playerCount === tick.val ? 'active-tick' : ''}
            >
              {lang === 'he' ? tick.labelHe : tick.labelEn}
            </span>
          ))}
        </div>
      </div>

      {/* Thin, sleek single-row Quick Filter Bar right below the slider */}
      <div
        id="quick-filter-bar"
        className="filter-bar"
        role="group"
        aria-label="Quick filters"
      >
        {filterChips.map((chip) => {
          const active = activeFilters.includes(chip.tag);
          return (
            <button
              key={chip.tag}
              id={`btn-filter-${chip.tag}`}
              type="button"
              className={`filter-pill ${active ? 'active' : ''}`}
              aria-pressed={active}
              onClick={() => onToggleFilter(chip.tag)}
            >
              <span aria-hidden="true">{chip.emoji}</span>
              <span>{chip.label}</span>
            </button>
          );
        })}
      </div>

      <div className="controls-bottom-row">
        <span className="games-count-label">{t.gamesCount(filteredCount)}</span>
        <button
          id="btn-surprise-me"
          type="button"
          className={`surprise-btn ${isRolling ? 'rolling' : ''}`}
          disabled={filteredCount === 0 || isRolling}
          onClick={onSurpriseMe}
        >
          <Dices size={18} strokeWidth={2.3} />
          <span>{isRolling ? t.rolling : t.surpriseMe}</span>
        </button>
      </div>
    </section>
  );
}
