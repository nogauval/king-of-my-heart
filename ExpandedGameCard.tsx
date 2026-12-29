import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  Calculator,
  Check,
  Copy,
  Edit3,
  Heart,
  Layers,
  Play,
  Plus,
  Sparkles,
  Target,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { getLocalizedField, UI_STRINGS } from '../i18n';
import type { Game, Language } from '../types';

interface ExpandedGameCardProps {
  game: Game;
  sourceRect: DOMRect | null;
  lang: Language;
  isFavorite: boolean;
  onClose: () => void;
  onToggleFavorite: (gameId: string) => void;
  onLogMatch: (game: Game) => void;
  onOpenScorekeeper?: (game: Game) => void;
  onOpenCheatSheet?: (game: Game, activeLang: Language) => void;
  onEdit: (game: Game) => void;
  onDelete: (gameId: string) => void;
  onCopied: () => void;
}

export function ExpandedGameCard({
  game,
  sourceRect,
  lang,
  isFavorite,
  onClose,
  onToggleFavorite,
  onLogMatch,
  onOpenScorekeeper,
  onOpenCheatSheet,
  onEdit,
  onDelete,
  onCopied,
}: ExpandedGameCardProps) {
  // Per-game language override (resets automatically when card closes or app language changes)
  const [cardLang, setCardLang] = useState<Language>(lang);
  const tApp = UI_STRINGS[lang];
  const tCard = UI_STRINGS[cardLang];

  const cardRef = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  useEffect(() => {
    setCardLang(lang);
  }, [lang, game.id]);

  const name = getLocalizedField(game.nameHe, game.nameEn, cardLang);
  const playersNote = getLocalizedField(
    game.playersNoteHe,
    game.playersNoteEn,
    cardLang
  );
  const duration = getLocalizedField(game.durationHe, game.durationEn, cardLang);
  const objective = getLocalizedField(
    game.objectiveHe,
    game.objectiveEn,
    cardLang
  );
  const setup = getLocalizedField(game.setupHe, game.setupEn, cardLang);
  const gameplay = getLocalizedField(game.gameplayHe, game.gameplayEn, cardLang);

  // FLIP morph animation on mount
  useLayoutEffect(() => {
    const el = cardRef.current;
    if (!el) return;

    if (sourceRect) {
      const targetRect = el.getBoundingClientRect();
      const dx =
        sourceRect.left +
        sourceRect.width / 2 -
        (targetRect.left + targetRect.width / 2);
      const dy =
        sourceRect.top +
        sourceRect.height / 2 -
        (targetRect.top + targetRect.height / 2);
      const sx = Math.max(0.7, sourceRect.width / targetRect.width);
      const sy = Math.max(0.28, sourceRect.height / targetRect.height);

      el.style.transition = 'none';
      el.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(${sx}, ${sy})`;
      el.style.opacity = '0.88';

      el.getBoundingClientRect();

      requestAnimationFrame(() => {
        el.style.transition =
          'transform 0.36s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.25s ease';
        el.style.transform = 'translate3d(0, 0, 0) scale(1, 1)';
        el.style.opacity = '1';
        setIsOpen(true);
      });
    } else {
      requestAnimationFrame(() => setIsOpen(true));
    }
  }, [sourceRect]);

  const handleClose = () => {
    if (isClosing) return;
    setIsClosing(true);
    setIsOpen(false);
    const el = cardRef.current;
    if (el && sourceRect) {
      const targetRect = el.getBoundingClientRect();
      const dx =
        sourceRect.left +
        sourceRect.width / 2 -
        (targetRect.left + targetRect.width / 2);
      const dy =
        sourceRect.top +
        sourceRect.height / 2 -
        (targetRect.top + targetRect.height / 2);
      const sx = Math.max(0.75, sourceRect.width / targetRect.width);
      const sy = Math.max(0.32, sourceRect.height / targetRect.height);

      el.style.transition =
        'transform 0.28s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.22s ease';
      el.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(${sx}, ${sy})`;
      el.style.opacity = '0';
    }
    window.setTimeout(onClose, 260);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (confirmDeleteOpen) {
          setConfirmDeleteOpen(false);
        } else {
          handleClose();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [confirmDeleteOpen, isClosing]);

  const stripBoldMarkers = (text: string) =>
    text.replace(/\*\*(.*?)\*\*/g, '$1');

  const renderFormattedText = (text: string) => {
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, idx) => {
      if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
        return (
          <strong key={idx} className="rule-bold">
            {part.slice(2, -2)}
          </strong>
        );
      }
      return <span key={idx}>{part}</span>;
    });
  };

  const handleCopyRules = async () => {
    const formatted = [
      `🃏 ${name}`,
      '',
      `${tCard.sectionPlayers}: ${playersNote} (${duration})`,
      '',
      `${tCard.sectionObjective}:`,
      stripBoldMarkers(objective),
      '',
      `${tCard.sectionSetup}:`,
      stripBoldMarkers(setup),
      '',
      `${tCard.sectionGameplay}:`,
      stripBoldMarkers(gameplay),
    ].join('\n');

    try {
      await navigator.clipboard.writeText(formatted);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = formatted;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopied(true);
    onCopied();
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      id="expanded-card-backdrop"
      className={`morph-backdrop ${isOpen ? 'open' : ''}`}
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-label={name}
    >
      <div
        ref={cardRef}
        id="expanded-game-card"
        className="expanded-card"
        dir={cardLang === 'he' ? 'rtl' : 'ltr'}
        onClick={(e) => e.stopPropagation()}
      >
        {game.nogaRecommended && (
          <div className="noga-badge">{tCard.nogaRecommends}</div>
        )}

        {/* Top bar anchored cleanly: Close (transformed from 🃏) + Title, and + / Heart on opposite side */}
        <div className="card-top-row">
          <div className="card-title-group">
            <button
              id="btn-close-expanded-card"
              type="button"
              className="expanded-close-btn"
              onClick={handleClose}
              aria-label={tCard.close}
            >
              <X size={18} strokeWidth={2.5} />
            </button>
            <h2 className="card-title">{name}</h2>
          </div>

          <div className="card-actions">
            <button
              id="expanded-btn-log-match"
              type="button"
              className="card-action-btn"
              aria-label={tCard.logMatch}
              title={tCard.logMatch}
              onClick={() => onLogMatch(game)}
            >
              <Plus size={18} strokeWidth={2.4} />
            </button>
            <button
              id="expanded-btn-fav"
              type="button"
              className={`card-action-btn ${isFavorite ? 'heart-active' : ''}`}
              aria-label={tCard.favorite}
              aria-pressed={isFavorite}
              title={tCard.favorite}
              onClick={() => onToggleFavorite(game.id)}
            >
              <Heart size={17} strokeWidth={2.2} />
            </button>
          </div>
        </div>

        {/* Exact 4-Section Rules Template inside Concentric Inner Box */}
        <div className="expanded-scroll-body sleek-scroll">
          {game.scorekeeperType && onOpenScorekeeper && (
            <button
              id={`btn-open-scorekeeper-${game.id}`}
              type="button"
              className="scorekeeper-launch-btn"
              onClick={() => onOpenScorekeeper(game)}
            >
              <Calculator size={16} strokeWidth={2.3} />
              <span>{tCard.openScorekeeper}</span>
            </button>
          )}

          {game.powerCards && game.powerCards.length > 0 && onOpenCheatSheet && (
            <button
              id={`btn-open-cheatsheet-${game.id}`}
              type="button"
              className="scorekeeper-launch-btn"
              onClick={() => onOpenCheatSheet(game, cardLang)}
            >
              <Sparkles size={16} strokeWidth={2.3} />
              <span>{tCard.powerCardsTitle}</span>
            </button>
          )}

          <section className="rule-section">
            <h3 className="rule-section-title">
              <Users size={15} strokeWidth={2.3} />
              <span>{tCard.sectionPlayers}</span>
            </h3>
            <p className="rule-section-body">
              {playersNote} · {duration}
            </p>
          </section>

          <section className="rule-section">
            <h3 className="rule-section-title">
              <Target size={15} strokeWidth={2.3} />
              <span>{tCard.sectionObjective}</span>
            </h3>
            <p className="rule-section-body">{objective}</p>
          </section>

          <section className="rule-section">
            <h3 className="rule-section-title">
              <Layers size={15} strokeWidth={2.3} />
              <span>{tCard.sectionSetup}</span>
            </h3>
            <p className="rule-section-body">{setup}</p>
          </section>

          <section className="rule-section">
            <h3 className="rule-section-title">
              <Play size={15} strokeWidth={2.3} />
              <span>{tCard.sectionGameplay}</span>
            </h3>
            <p className="rule-section-body">{renderFormattedText(gameplay)}</p>
          </section>
        </div>

        {/* Compact Action Bar: Icon-only Edit & Delete, compact Copy Rules, and per-card EN/HE toggle */}
        <div className="expanded-footer-bar" dir="ltr">
          <div className="expanded-footer-icons">
            <button
              id="btn-edit-game"
              type="button"
              className="footer-icon-btn"
              onClick={() => onEdit(game)}
              aria-label={tApp.edit}
              title={tApp.edit}
            >
              <Edit3 size={17} strokeWidth={2.2} />
            </button>

            <button
              id="btn-delete-game"
              type="button"
              className="footer-icon-btn danger"
              onClick={() => setConfirmDeleteOpen(true)}
              aria-label={tApp.delete}
              title={tApp.delete}
            >
              <Trash2 size={17} strokeWidth={2.2} />
            </button>
          </div>

          <button
            id="btn-copy-rules"
            type="button"
            className={`footer-action-btn compact-copy ${copied ? 'copied' : ''}`}
            onClick={handleCopyRules}
            aria-label={tCard.copyRules}
            title={tCard.copyRules}
          >
            {copied ? (
              <Check size={15} strokeWidth={2.4} />
            ) : (
              <Copy size={15} strokeWidth={2.2} />
            )}
            <span>{copied ? tCard.copied : tCard.copyRules}</span>
          </button>

          {/* Per-game EN / HE toggle (only translates this expanded card) */}
          <div
            id="card-lang-toggle"
            className="card-lang-pill"
            role="group"
            aria-label="Card language"
          >
            <button
              id="btn-card-lang-he"
              type="button"
              className={`card-lang-option ${cardLang === 'he' ? 'active' : ''}`}
              onClick={() => setCardLang('he')}
              aria-pressed={cardLang === 'he'}
            >
              HE
            </button>
            <button
              id="btn-card-lang-en"
              type="button"
              className={`card-lang-option ${cardLang === 'en' ? 'active' : ''}`}
              onClick={() => setCardLang('en')}
              aria-pressed={cardLang === 'en'}
            >
              EN
            </button>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {confirmDeleteOpen && (
        <div
          className="modal-backdrop"
          style={{ zIndex: 150 }}
          onClick={(e) => {
            e.stopPropagation();
            setConfirmDeleteOpen(false);
          }}
        >
          <div
            className="modal-card compact"
            dir={lang === 'he' ? 'rtl' : 'ltr'}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h3 className="modal-title">{tApp.deleteConfirmTitle}</h3>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setConfirmDeleteOpen(false)}
                aria-label={tApp.close}
              >
                <X size={18} />
              </button>
            </div>
            <div className="modal-inner-box">
              <p className="rule-section-body">{tApp.deleteConfirmBody}</p>
              <p className="hint-text">{name}</p>
            </div>
            <div className="two-col">
              <button
                type="button"
                className="secondary-btn"
                onClick={() => setConfirmDeleteOpen(false)}
              >
                {tApp.cancel}
              </button>
              <button
                id="btn-confirm-delete-game"
                type="button"
                className="danger-btn"
                onClick={() => {
                  setConfirmDeleteOpen(false);
                  onDelete(game.id);
                }}
              >
                {tApp.confirmDelete}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
