import { useState } from 'react';
import { ChevronDown, ChevronUp, Loader2, Save, X } from 'lucide-react';
import { UI_STRINGS } from '../i18n';
import type { Game, GameCategory, Language, WinMode } from '../types';
import { translateHeToEn } from '../utils/translate';

interface GameFormModalProps {
  lang: Language;
  initialGame?: Game | null;
  onClose: () => void;
  onSave: (game: Game) => void;
}

export function GameFormModal({
  lang,
  initialGame,
  onClose,
  onSave,
}: GameFormModalProps) {
  const t = UI_STRINGS[lang];
  const isEditing = Boolean(initialGame);

  const [nameHe, setNameHe] = useState(initialGame?.nameHe ?? '');
  const [nameEn, setNameEn] = useState(initialGame?.nameEn ?? '');
  const [minPlayers, setMinPlayers] = useState(initialGame?.minPlayers ?? 2);
  const [maxPlayers, setMaxPlayers] = useState(initialGame?.maxPlayers ?? 6);
  const [durationHe, setDurationHe] = useState(
    initialGame?.durationHe ?? '~10 דקות'
  );
  const [durationEn, setDurationEn] = useState(
    initialGame?.durationEn ?? ''
  );
  const [winMode, setWinMode] = useState<WinMode>(
    initialGame?.winMode ?? 'single_winner'
  );
  const [category, setCategory] = useState<GameCategory>(
    initialGame?.category ?? 'strategy'
  );
  const [isShort, setIsShort] = useState<boolean>(
    Boolean(initialGame?.isShort)
  );
  const [nogaRecommended, setNogaRecommended] = useState(
    Boolean(initialGame?.nogaRecommended)
  );
  const [shortSummaryHe, setShortSummaryHe] = useState(
    initialGame?.shortSummaryHe ?? ''
  );
  const [shortSummaryEn, setShortSummaryEn] = useState(
    initialGame?.shortSummaryEn ?? ''
  );
  const [playersNoteHe, setPlayersNoteHe] = useState(
    initialGame?.playersNoteHe ?? ''
  );
  const [playersNoteEn, setPlayersNoteEn] = useState(
    initialGame?.playersNoteEn ?? ''
  );
  const [objectiveHe, setObjectiveHe] = useState(
    initialGame?.objectiveHe ?? ''
  );
  const [objectiveEn, setObjectiveEn] = useState(
    initialGame?.objectiveEn ?? ''
  );
  const [setupHe, setSetupHe] = useState(initialGame?.setupHe ?? '');
  const [setupEn, setSetupEn] = useState(initialGame?.setupEn ?? '');
  const [gameplayHe, setGameplayHe] = useState(initialGame?.gameplayHe ?? '');
  const [gameplayEn, setGameplayEn] = useState(initialGame?.gameplayEn ?? '');
  const [showEnglish, setShowEnglish] = useState(lang === 'en');
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;
    setIsSaving(true);

    const min = Math.max(1, Math.min(minPlayers, maxPlayers));
    const max = Math.max(min, maxPlayers);

    const cleanNameHe = nameHe.trim();
    const cleanSummaryHe = shortSummaryHe.trim();
    const cleanPlayersNoteHe = playersNoteHe.trim() || `${min}–${max} שחקנים`;
    const cleanObjectiveHe = objectiveHe.trim();
    const cleanSetupHe = setupHe.trim();
    const cleanGameplayHe = gameplayHe.trim();

    let resolvedNameEn = nameEn.trim();
    let resolvedSummaryEn = shortSummaryEn.trim();
    let resolvedPlayersNoteEn = playersNoteEn.trim();
    let resolvedObjectiveEn = objectiveEn.trim();
    let resolvedSetupEn = setupEn.trim();
    let resolvedGameplayEn = gameplayEn.trim();

    // Auto-translate blank English fields from Hebrew when online (silent fallback if offline/error)
    if (typeof navigator !== 'undefined' && navigator.onLine) {
      const [trName, trSummary, trObjective, trSetup, trGameplay] =
        await Promise.all([
          !resolvedNameEn && cleanNameHe
            ? translateHeToEn(cleanNameHe)
            : Promise.resolve(null),
          !resolvedSummaryEn && cleanSummaryHe
            ? translateHeToEn(cleanSummaryHe)
            : Promise.resolve(null),
          !resolvedObjectiveEn && cleanObjectiveHe
            ? translateHeToEn(cleanObjectiveHe)
            : Promise.resolve(null),
          !resolvedSetupEn && cleanSetupHe
            ? translateHeToEn(cleanSetupHe)
            : Promise.resolve(null),
          !resolvedGameplayEn && cleanGameplayHe
            ? translateHeToEn(cleanGameplayHe)
            : Promise.resolve(null),
        ]);

      if (trName) resolvedNameEn = trName;
      if (trSummary) resolvedSummaryEn = trSummary;
      if (trObjective) resolvedObjectiveEn = trObjective;
      if (trSetup) resolvedSetupEn = trSetup;
      if (trGameplay) resolvedGameplayEn = trGameplay;
    }

    if (!resolvedPlayersNoteEn) {
      resolvedPlayersNoteEn = `${min}–${max} players`;
    }

    const game: Game = {
      id:
        initialGame?.id ??
        `custom-${Date.now().toString(36)}-${Math.random()
          .toString(36)
          .slice(2, 6)}`,
      nogaRecommended,
      category,
      isShort,
      scorekeeperType: initialGame?.scorekeeperType,
      powerCards: initialGame?.powerCards,
      minPlayers: min,
      maxPlayers: max,
      durationHe: durationHe.trim() || '~10 דקות',
      durationEn: durationEn.trim() || durationHe.trim() || '~10 mins',
      winMode,
      nameHe: cleanNameHe || resolvedNameEn,
      nameEn: resolvedNameEn || cleanNameHe,
      shortSummaryHe: cleanSummaryHe || resolvedSummaryEn,
      shortSummaryEn: resolvedSummaryEn || cleanSummaryHe,
      playersNoteHe: cleanPlayersNoteHe,
      playersNoteEn: resolvedPlayersNoteEn,
      objectiveHe: cleanObjectiveHe || resolvedObjectiveEn,
      objectiveEn: resolvedObjectiveEn || cleanObjectiveHe,
      setupHe: cleanSetupHe || resolvedSetupEn,
      setupEn: resolvedSetupEn || cleanSetupHe,
      gameplayHe: cleanGameplayHe || resolvedGameplayEn,
      gameplayEn: resolvedGameplayEn || cleanGameplayHe,
    };

    setIsSaving(false);
    onSave(game);
  };

  return (
    <div
      id="game-form-backdrop"
      className="modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={isEditing ? t.editGameTitle : t.newGameTitle}
    >
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">
            <span>🃏</span>
            <span>{isEditing ? t.editGameTitle : t.newGameTitle}</span>
          </h2>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label={t.close}
          >
            <X size={18} />
          </button>
        </div>

        <form id="game-form" className="modal-body" onSubmit={handleSubmit}>
          <div className="modal-inner-box">
            <div className="field-group">
              <label className="field-label" htmlFor="input-name-he">
                {t.nameHeLabel}
              </label>
              <input
                id="input-name-he"
                type="text"
                className="text-input"
                required
                value={nameHe}
                onChange={(e) => setNameHe(e.target.value)}
                placeholder="למשל: רמי, טאקי קלפים..."
              />
            </div>

            <div className="two-col">
              <div className="field-group">
                <label className="field-label" htmlFor="input-min-players">
                  {t.minPlayersLabel}
                </label>
                <input
                  id="input-min-players"
                  type="number"
                  min={1}
                  max={20}
                  className="text-input"
                  value={minPlayers}
                  onChange={(e) => setMinPlayers(Number(e.target.value))}
                />
              </div>
              <div className="field-group">
                <label className="field-label" htmlFor="input-max-players">
                  {t.maxPlayersLabel}
                </label>
                <input
                  id="input-max-players"
                  type="number"
                  min={1}
                  max={20}
                  className="text-input"
                  value={maxPlayers}
                  onChange={(e) => setMaxPlayers(Number(e.target.value))}
                />
              </div>
            </div>

            <div className="two-col">
              <div className="field-group">
                <label className="field-label" htmlFor="input-duration-he">
                  {t.durationHeLabel}
                </label>
                <input
                  id="input-duration-he"
                  type="text"
                  className="text-input"
                  value={durationHe}
                  onChange={(e) => setDurationHe(e.target.value)}
                  placeholder="~15 דקות"
                />
              </div>
              <div className="field-group">
                <label className="field-label" htmlFor="input-win-mode">
                  {t.winModeLabel}
                </label>
                <select
                  id="input-win-mode"
                  className="select-input"
                  value={winMode}
                  onChange={(e) => setWinMode(e.target.value as WinMode)}
                >
                  <option value="single_winner">{t.winModeSingleWinner}</option>
                  <option value="multiple_winners">
                    {t.winModeMultipleWinners}
                  </option>
                  <option value="single_loser">{t.winModeSingleLoser}</option>
                </select>
              </div>
            </div>

            <div className="two-col">
              <div className="field-group">
                <label className="field-label" htmlFor="input-category">
                  {t.categoryLabel}
                </label>
                <select
                  id="input-category"
                  className="select-input"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as GameCategory)}
                >
                  <option value="strategy">🧠 {t.categoryStrategy}</option>
                  <option value="speed">⚡ {t.categorySpeed}</option>
                </select>
              </div>
              <div className="field-group" style={{ justifyContent: 'flex-end' }}>
                <div
                  className="toggle-row"
                  style={{ height: 42 }}
                  onClick={() => setIsShort((v) => !v)}
                  role="switch"
                  aria-checked={isShort}
                  tabIndex={0}
                >
                  <span
                    className="field-label"
                    style={{ color: 'var(--text-primary)', fontSize: '0.78rem' }}
                  >
                    {t.shortGameToggle}
                  </span>
                  <span className={`toggle-switch ${isShort ? 'on' : ''}`}>
                    <span className="toggle-knob" />
                  </span>
                </div>
              </div>
            </div>

            <div
              className="toggle-row"
              onClick={() => setNogaRecommended((v) => !v)}
              role="switch"
              aria-checked={nogaRecommended}
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setNogaRecommended((v) => !v);
                }
              }}
            >
              <span className="field-label" style={{ color: 'var(--text-primary)' }}>
                {t.nogaRecToggle}
              </span>
              <span className={`toggle-switch ${nogaRecommended ? 'on' : ''}`}>
                <span className="toggle-knob" />
              </span>
            </div>
          </div>

          <div className="modal-inner-box">
            <div className="field-group">
              <label className="field-label" htmlFor="input-summary-he">
                {t.summaryHeLabel}
              </label>
              <input
                id="input-summary-he"
                type="text"
                className="text-input"
                required
                value={shortSummaryHe}
                onChange={(e) => setShortSummaryHe(e.target.value)}
              />
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="input-players-note-he">
                {t.playersNoteHeLabel}
              </label>
              <input
                id="input-players-note-he"
                type="text"
                className="text-input"
                value={playersNoteHe}
                onChange={(e) => setPlayersNoteHe(e.target.value)}
                placeholder={`${minPlayers}–${maxPlayers} שחקנים`}
              />
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="input-objective-he">
                {t.objectiveHeLabel}
              </label>
              <textarea
                id="input-objective-he"
                className="text-area"
                required
                rows={2}
                value={objectiveHe}
                onChange={(e) => setObjectiveHe(e.target.value)}
              />
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="input-setup-he">
                {t.setupHeLabel}
              </label>
              <textarea
                id="input-setup-he"
                className="text-area"
                required
                rows={3}
                value={setupHe}
                onChange={(e) => setSetupHe(e.target.value)}
              />
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="input-gameplay-he">
                {t.gameplayHeLabel}
              </label>
              <textarea
                id="input-gameplay-he"
                className="text-area"
                required
                rows={4}
                value={gameplayHe}
                onChange={(e) => setGameplayHe(e.target.value)}
              />
            </div>
          </div>

          {/* Optional English Translation Fields */}
          <button
            type="button"
            className="secondary-btn"
            onClick={() => setShowEnglish((v) => !v)}
          >
            {showEnglish ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            <span>{t.englishSectionToggle}</span>
          </button>

          {showEnglish && (
            <div className="modal-inner-box" dir="ltr">
              <div className="field-group">
                <label className="field-label">Game Name (English)</label>
                <input
                  type="text"
                  className="text-input"
                  value={nameEn}
                  onChange={(e) => setNameEn(e.target.value)}
                />
              </div>
              <div className="two-col">
                <div className="field-group">
                  <label className="field-label">Duration (English)</label>
                  <input
                    type="text"
                    className="text-input"
                    value={durationEn}
                    onChange={(e) => setDurationEn(e.target.value)}
                  />
                </div>
                <div className="field-group">
                  <label className="field-label">Players Note (English)</label>
                  <input
                    type="text"
                    className="text-input"
                    value={playersNoteEn}
                    onChange={(e) => setPlayersNoteEn(e.target.value)}
                  />
                </div>
              </div>
              <div className="field-group">
                <label className="field-label">Short Teaser (English)</label>
                <input
                  type="text"
                  className="text-input"
                  value={shortSummaryEn}
                  onChange={(e) => setShortSummaryEn(e.target.value)}
                />
              </div>
              <div className="field-group">
                <label className="field-label">Objective (English)</label>
                <textarea
                  className="text-area"
                  rows={2}
                  value={objectiveEn}
                  onChange={(e) => setObjectiveEn(e.target.value)}
                />
              </div>
              <div className="field-group">
                <label className="field-label">Setup (English)</label>
                <textarea
                  className="text-area"
                  rows={2}
                  value={setupEn}
                  onChange={(e) => setSetupEn(e.target.value)}
                />
              </div>
              <div className="field-group">
                <label className="field-label">Gameplay (English)</label>
                <textarea
                  className="text-area"
                  rows={3}
                  value={gameplayEn}
                  onChange={(e) => setGameplayEn(e.target.value)}
                />
              </div>
            </div>
          )}
        </form>

        <button
          id="btn-save-game"
          type="submit"
          form="game-form"
          className="primary-btn"
          disabled={isSaving}
        >
          {isSaving ? (
            <Loader2 size={17} strokeWidth={2.3} className="spin-icon" />
          ) : (
            <Save size={17} strokeWidth={2.3} />
          )}
          <span>{isSaving ? t.translatingAndSaving : t.saveGame}</span>
        </button>
      </div>
    </div>
  );
}
