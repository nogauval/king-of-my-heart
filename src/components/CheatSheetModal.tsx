import { useState } from 'react';
import { Sparkles, X } from 'lucide-react';
import { getLocalizedField, UI_STRINGS } from '../i18n';
import type { Game, Language } from '../types';
import { useWakeLock } from '../utils/useWakeLock';

interface CheatSheetModalProps {
  game: Game;
  initialLang: Language;
  onClose: () => void;
}

export function CheatSheetModal({
  game,
  initialLang,
  onClose,
}: CheatSheetModalProps) {
  useWakeLock(true);
  const [sheetLang, setSheetLang] = useState<Language>(initialLang);
  const t = UI_STRINGS[sheetLang];
  const gameName = getLocalizedField(game.nameHe, game.nameEn, sheetLang);
  const cards = game.powerCards ?? [];

  return (
    <div
      id="fullscreen-cheatsheet"
      className="fullscreen-cheatsheet"
      dir={sheetLang === 'he' ? 'rtl' : 'ltr'}
      role="dialog"
      aria-modal="true"
      aria-label={`${t.powerCardsTitle} — ${gameName}`}
    >
      <header className="cheatsheet-header">
        <div className="cheatsheet-title-group">
          <Sparkles
            size={20}
            strokeWidth={2.3}
            style={{ color: 'var(--gold)', flexShrink: 0 }}
          />
          <div>
            <h2 className="cheatsheet-title">{gameName}</h2>
            <span className="cheatsheet-subtitle">{t.powerCardsTitle}</span>
          </div>
        </div>

        <div className="cheatsheet-header-actions" dir="ltr">
          <div className="card-lang-pill" role="group" aria-label="Language">
            <button
              type="button"
              className={`card-lang-option ${sheetLang === 'he' ? 'active' : ''}`}
              onClick={() => setSheetLang('he')}
            >
              HE
            </button>
            <button
              type="button"
              className={`card-lang-option ${sheetLang === 'en' ? 'active' : ''}`}
              onClick={() => setSheetLang('en')}
            >
              EN
            </button>
          </div>
          <button
            id="btn-close-cheatsheet"
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label={t.close}
          >
            <X size={20} />
          </button>
        </div>
      </header>

      <div className="cheatsheet-body sleek-scroll">
        <div className="cheatsheet-grid">
          {cards.map((pc, idx) => (
            <div key={idx} className="big-playing-card">
              <span
                className={`big-card-rank suit-${pc.suit ?? 'black'}`}
                dir="ltr"
              >
                {pc.rank}
              </span>
              <span className="big-card-desc">
                {sheetLang === 'he' ? pc.descHe : pc.descEn}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
