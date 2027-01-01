import { Clock, Heart, Plus, Users } from 'lucide-react';
import { getLocalizedField, UI_STRINGS } from '../i18n';
import type { Game, Language } from '../types';

interface GameCardProps {
  game: Game;
  lang: Language;
  isFavorite: boolean;
  isHighlighted: boolean;
  isRollingFocus: boolean;
  onExpand: (game: Game, rect: DOMRect) => void;
  onToggleFavorite: (gameId: string) => void;
  onLogMatch: (game: Game) => void;
}

export function GameCard({
  game,
  lang,
  isFavorite,
  isHighlighted,
  isRollingFocus,
  onExpand,
  onToggleFavorite,
  onLogMatch,
}: GameCardProps) {
  const t = UI_STRINGS[lang];
  const name = getLocalizedField(game.nameHe, game.nameEn, lang);
  const summary = getLocalizedField(
    game.shortSummaryHe,
    game.shortSummaryEn,
    lang
  );
  const duration = getLocalizedField(game.durationHe, game.durationEn, lang);
  const playerRange =
    game.minPlayers === game.maxPlayers
      ? `${game.minPlayers} ${t.playersUnit}`
      : `${game.minPlayers}–${game.maxPlayers} ${t.playersUnit}`;

  const categoryMeta =
    game.category === 'speed'
      ? { icon: '⚡', title: t.categorySpeed }
      : game.category === 'strategy'
      ? { icon: '🧠', title: t.categoryStrategy }
      : game.category === 'luck'
      ? { icon: '🎲', title: t.categoryLuck }
      : game.category === 'party'
      ? { icon: '🎉', title: t.categoryParty }
      : game.category === 'memory'
      ? { icon: '🧩', title: t.categoryMemory }
      : null;
  const categoryIcon = categoryMeta?.icon ?? null;
  const categoryTitle = categoryMeta?.title ?? '';

  return (
    <article
      id={`game-card-${game.id}`}
      className={`game-card ${isHighlighted ? 'highlighted' : ''} ${
        isRollingFocus ? 'rolling-focus' : ''
      }`}
      onClick={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        onExpand(game, rect);
      }}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          const rect = e.currentTarget.getBoundingClientRect();
          onExpand(game, rect);
        }
      }}
    >
      {game.nogaRecommended && (
        <div className="noga-badge">{t.nogaRecommends}</div>
      )}

      <div className="card-top-row">
        <div className="card-title-group">
          <span className="card-emoji-btn" aria-hidden="true">
            🃏
          </span>
          <h2 className="card-title">{name}</h2>
        </div>

        <div className="card-actions">
          <button
            id={`btn-log-match-${game.id}`}
            type="button"
            className="card-action-btn"
            aria-label={`${t.logMatch} — ${name}`}
            title={t.logMatch}
            onClick={(e) => {
              e.stopPropagation();
              onLogMatch(game);
            }}
          >
            <Plus size={18} strokeWidth={2.4} />
          </button>

          <button
            id={`btn-fav-${game.id}`}
            type="button"
            className={`card-action-btn ${isFavorite ? 'heart-active' : ''}`}
            aria-label={`${t.favorite} — ${name}`}
            aria-pressed={isFavorite}
            title={t.favorite}
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(game.id);
            }}
          >
            <Heart size={17} strokeWidth={2.2} />
          </button>
        </div>
      </div>

      {/* Concentric Inner Box: outer 24px - padding 12px = 12px */}
      <div className="card-inner-box">
        <div className="card-meta-row">
          <span className="meta-pill">
            <Users size={13} strokeWidth={2.2} />
            <span>{playerRange}</span>
          </span>
          <span className="meta-pill">
            <Clock size={13} strokeWidth={2.2} />
            <span>{duration}</span>
          </span>
          {categoryIcon && (
            <span
              className="meta-pill category-icon-pill"
              title={categoryTitle}
              aria-label={categoryTitle}
            >
              {categoryIcon}
            </span>
          )}
        </div>
        <p className="card-summary">{summary}</p>
      </div>
    </article>
  );
}
