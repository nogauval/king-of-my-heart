import { BarChart3, Plus, Settings } from 'lucide-react';
import logoImg from '../assets/logo.png';
import { UI_STRINGS } from '../i18n';
import type { Language } from '../types';

interface HeaderProps {
  lang: Language;
  onOpenSettings: () => void;
  onOpenAddGame: () => void;
  onOpenStats: () => void;
  onScrollTop: () => void;
}

export function Header({
  lang,
  onOpenSettings,
  onOpenAddGame,
  onOpenStats,
  onScrollTop,
}: HeaderProps) {
  const t = UI_STRINGS[lang];

  return (
    <header className="app-header">
      <div className="header-inner">
        <div className="header-brand">
          <button
            id="header-logo-btn"
            type="button"
            className="header-logo-btn"
            onClick={onScrollTop}
            aria-label={t.appTitle}
          >
            <img src={logoImg} alt="King of My Heart" />
          </button>
          <div className="header-brand-text">
            <h1 className="header-title">{t.appTitle}</h1>
            <span className="header-subtitle">{t.appSubtitle}</span>
          </div>
        </div>

        {/* In RTL, flex flows right->left, so [Stats, Add, Settings] renders
            visually from left to right as: Settings (leftmost), Add (+), Stats */}
        <nav className="header-actions" aria-label="Main actions">
          <button
            id="btn-open-stats"
            type="button"
            className="icon-btn"
            onClick={onOpenStats}
            aria-label={t.statistics}
            title={t.statistics}
          >
            <BarChart3 size={19} strokeWidth={2.1} />
          </button>

          <button
            id="btn-open-add-game"
            type="button"
            className="icon-btn accent-gold"
            onClick={onOpenAddGame}
            aria-label={t.addGame}
            title={t.addGame}
          >
            <Plus size={20} strokeWidth={2.4} />
          </button>

          <button
            id="btn-open-settings"
            type="button"
            className="icon-btn"
            onClick={onOpenSettings}
            aria-label={t.settings}
            title={t.settings}
          >
            <Settings size={19} strokeWidth={2.1} />
          </button>
        </nav>
      </div>
    </header>
  );
}
