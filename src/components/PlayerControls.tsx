import { Dices, Users } from 'lucide-react';
import { UI_STRINGS } from '../i18n';
import type { FilterTag, GameCategory, Language } from '../types';

interface PlayerControlsProps {
  lang: Language;
  playerCount: number; // 0 = All, 1..9 = exact count, 10 = 10+
  onPlayerCountChange: (value: number) => void;
  activeFilters: FilterTag[];
  onToggleFilter: (tag: FilterTag) => void;
  categoryFilter: GameCategory | '';
  onCategoryFilterChange: (category: GameCategory | '') => void;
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
  categoryFilter,
  onCategoryFilterChange,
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

  const favActive = activeFilters.includes('favorites');
  const shortActive = activeFilters.includes('short');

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

      {/* Sleek single-line filter row: Favorites | Short | Category Dropdown */}
      <div
        id="quick-filter-bar"
        className="filter-bar with-dropdown"
        role="group"
        aria-label="Quick filters"
      >
        <button
          id="btn-filter-favorites"
          type="button"
          className={`filter-pill ${favActive ? 'active' : ''}`}
          aria-pressed={favActive}
          onClick={() => onToggleFilter('favorites')}
        >
          <span aria-hidden="true">❤️</span>
          <span>{t.filterFavorites}</span>
        </button>

        <button
          id="btn-filter-short"
          type="button"
          className={`filter-pill ${shortActive ? 'active' : ''}`}
          aria-pressed={shortActive}
          onClick={() => onToggleFilter('short')}
        >
          <span aria-hidden="true">⏱️</span>
          <span>{t.filterShort}</span>
        </button>

        <select
          id="select-filter-category"
          className={`filter-category-select ${categoryFilter ? 'active' : ''}`}
          value={categoryFilter}
          onChange={(e) =>
            onCategoryFilterChange(e.target.value as GameCategory | '')
          }
          aria-label={t.categoryLabel}
        >
          <option value="">{t.filterCategoryAll}</option>
          <option value="strategy">🧠 {t.categoryStrategy}</option>
          <option value="speed">⚡ {t.categorySpeed}</option>
          <option value="luck">🎲 {t.categoryLuck}</option>
          <option value="memory">🧩 {t.categoryMemory}</option>
        </select>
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
