import { useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  ClipboardPaste,
  Clock,
  Edit3,
  Eye,
  Layers,
  Loader2,
  Save,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { UI_STRINGS } from '../i18n';
import type { Game, GameCategory, Language, WinMode } from '../types';
import { parsePastedRules } from '../utils/gameSharing';
import { translateHeToEn } from '../utils/translate';
import { DualWheelPicker, type WheelOption } from './DualWheelPicker';

interface GameFormModalProps {
  lang: Language;
  initialGame?: Game | null;
  onClose: () => void;
  onSave: (game: Game) => void;
}

const PLAYER_OPTIONS: WheelOption[] = [
  1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12,
].map((n) => ({
  value: n,
  label: n === 12 ? '12+' : String(n),
}));

const DURATION_STEPS = [5, 10, 15, 20, 30, 45, 60, 90] as const;

const PARTIAL_DECK_PRESETS_HE = ['בלי מלוכה', 'ללא 2–6', 'רק תמונות'] as const;
const PARTIAL_DECK_PRESETS_EN = [
  'No face cards',
  'No 2–6',
  'Face cards only',
] as const;

type CardVisibility = 'private' | 'face_up' | 'face_down';

function snapToDurationStep(val: number): number {
  let closest: number = DURATION_STEPS[0];
  let bestDiff = Math.abs(val - closest);
  for (const step of DURATION_STEPS) {
    const diff = Math.abs(val - step);
    if (diff < bestDiff) {
      bestDiff = diff;
      closest = step;
    }
  }
  return closest;
}

function parseInitialDurationRange(text?: string): [number, number] {
  if (!text) return [10, 15];
  const nums = text.match(/\d+/g)?.map(Number) ?? [];
  if (nums.length === 0) return [10, 15];
  const first = snapToDurationStep(nums[0]);
  const second = nums.length > 1 ? snapToDurationStep(nums[1]) : first;
  return first <= second ? [first, second] : [second, first];
}

function formatPlayersDisplay(min: number, max: number): string {
  const minStr = min >= 12 ? '12+' : String(min);
  const maxStr = max >= 12 ? '12+' : String(max);
  return min === max ? minStr : `${minStr} – ${maxStr}`;
}

function formatDurationValue(
  min: number,
  max: number,
  lang: Language
): string {
  const minStr = min >= 90 ? '90+' : String(min);
  const maxStr = max >= 90 ? '90+' : String(max);
  if (lang === 'he') {
    return min === max ? `~${minStr} דק'` : `${minStr} – ${maxStr} דק'`;
  }
  return min === max ? `~${minStr} mins` : `${minStr}–${maxStr} mins`;
}

function buildAutoSummary(objective: string): string {
  const clean = objective.replace(/\s+/g, ' ').trim();
  if (!clean) return '';
  // Take first sentence if it's concise, else trim cleanly to ~110 chars
  const firstSentenceMatch = clean.match(/^(.+?[.!?])(?:\s|$)/);
  const candidate =
    firstSentenceMatch && firstSentenceMatch[1].length >= 16
      ? firstSentenceMatch[1]
      : clean;
  if (candidate.length <= 110) return candidate;
  return `${candidate.slice(0, 107).trimEnd()}...`;
}

function composeSetupSentenceHe(opts: {
  withJokers: boolean;
  partialDeck: boolean;
  partialDetail: string;
  dealCount: number; // 0 = all
  visibility: CardVisibility;
}): string {
  const deckPart = opts.partialDeck
    ? opts.partialDetail.trim()
      ? `חלק מהחפיסה (${opts.partialDetail.trim()})`
      : 'חלק מהחפיסה'
    : 'חפיסה שלמה';
  const jokerPart = opts.withJokers ? 'עם ג׳וקרים' : 'בלי ג׳וקרים';

  const dealPart =
    opts.dealCount === 0
      ? 'מחלקים את כל הקלפים שווה בשווה בין השחקנים'
      : opts.dealCount === 1
      ? 'מחלקים קלף אחד לכל שחקן ואת שאר הקלפים מניחים כקופה'
      : `מחלקים ${opts.dealCount} קלפים לכל שחקן ואת שאר הקלפים מניחים כקופה`;

  const visPart =
    opts.visibility === 'private'
      ? 'כל שחקן מחזיק את הקלפים אצלו ביד (מוסתר מהאחרים).'
      : opts.visibility === 'face_up'
      ? 'הקלפים מונחים פתוחים על השולחן.'
      : 'הקלפים מונחים הפוכים (חבויים) על השולחן בלי להסתכל.';

  return `משחקים עם ${deckPart}, ${jokerPart}. ${dealPart}. ${visPart}`;
}

export function GameFormModal({
  lang,
  initialGame,
  onClose,
  onSave,
}: GameFormModalProps) {
  const t = UI_STRINGS[lang];
  const isEditing = Boolean(initialGame);

  // Smart Paste state
  const [smartPasteOpen, setSmartPasteOpen] = useState(false);
  const [smartPasteText, setSmartPasteText] = useState('');
  const [smartPasteStatus, setSmartPasteStatus] = useState<
    'idle' | 'success' | 'empty'
  >('idle');

  // Core game state
  const [nameHe, setNameHe] = useState(initialGame?.nameHe ?? '');
  const [nameEn, setNameEn] = useState(initialGame?.nameEn ?? '');

  const [minPlayers, setMinPlayers] = useState(
    Math.min(12, Math.max(1, initialGame?.minPlayers ?? 2))
  );
  const [maxPlayers, setMaxPlayers] = useState(
    Math.min(12, Math.max(initialGame?.minPlayers ?? 2, initialGame?.maxPlayers ?? 6))
  );

  const [initDurMin, initDurMax] = parseInitialDurationRange(
    initialGame?.durationHe
  );
  const [minDuration, setMinDuration] = useState(initDurMin);
  const [maxDuration, setMaxDuration] = useState(initDurMax);
  const [durationEn, setDurationEn] = useState(initialGame?.durationEn ?? '');

  const [activePicker, setActivePicker] = useState<'players' | 'duration' | null>(
    null
  );

  const [winMode, setWinMode] = useState<WinMode>(
    initialGame?.winMode ?? 'single_winner'
  );
  const [category, setCategory] = useState<GameCategory | ''>(
    initialGame?.category ?? ''
  );
  const [nogaRecommended, setNogaRecommended] = useState(
    Boolean(initialGame?.nogaRecommended)
  );

  // Rules & optional summary override
  const [objectiveHe, setObjectiveHe] = useState(
    initialGame?.objectiveHe ?? ''
  );
  const [objectiveEn, setObjectiveEn] = useState(
    initialGame?.objectiveEn ?? ''
  );
  const [shortSummaryHe, setShortSummaryHe] = useState(
    initialGame?.shortSummaryHe ?? ''
  );
  const [shortSummaryEn, setShortSummaryEn] = useState(
    initialGame?.shortSummaryEn ?? ''
  );
  const [showSummaryEditor, setShowSummaryEditor] = useState(false);

  // Setup quick-builder state
  const [withJokers, setWithJokers] = useState(false);
  const [partialDeck, setPartialDeck] = useState(false);
  const [partialDetail, setPartialDetail] = useState('');
  const [dealCount, setDealCount] = useState(0); // 0 = all
  const [cardVisibility, setCardVisibility] = useState<CardVisibility>('private');
  const [setupManuallyEdited, setSetupManuallyEdited] = useState(
    Boolean(initialGame?.setupHe)
  );

  const [setupHe, setSetupHe] = useState(initialGame?.setupHe ?? '');
  const [setupEn, setSetupEn] = useState(initialGame?.setupEn ?? '');
  const [gameplayHe, setGameplayHe] = useState(initialGame?.gameplayHe ?? '');
  const [gameplayEn, setGameplayEn] = useState(initialGame?.gameplayEn ?? '');
  const [showEnglish, setShowEnglish] = useState(lang === 'en');
  const [isSaving, setIsSaving] = useState(false);

  const durationOptions: WheelOption[] = DURATION_STEPS.map((m) => ({
    value: m,
    label:
      lang === 'he'
        ? m === 90
          ? "90+ דק'"
          : `${m} דק'`
        : m === 90
        ? '90+m'
        : `${m}m`,
  }));

  const syncSetupFromBuilder = (next: {
    withJokers?: boolean;
    partialDeck?: boolean;
    partialDetail?: string;
    dealCount?: number;
    visibility?: CardVisibility;
  }) => {
    const merged = {
      withJokers: next.withJokers ?? withJokers,
      partialDeck: next.partialDeck ?? partialDeck,
      partialDetail: next.partialDetail ?? partialDetail,
      dealCount: next.dealCount ?? dealCount,
      visibility: next.visibility ?? cardVisibility,
    };
    if (!setupManuallyEdited || !setupHe.trim()) {
      setSetupHe(composeSetupSentenceHe(merged));
    }
  };

  const handleApplySmartPaste = () => {
    const parsed = parsePastedRules(smartPasteText);
    const hasAny = Boolean(
      parsed.name ||
        parsed.playersNote ||
        parsed.objective ||
        parsed.setup ||
        parsed.gameplay
    );
    if (!hasAny) {
      setSmartPasteStatus('empty');
      return;
    }

    if (parsed.name) setNameHe(parsed.name);
    if (parsed.minPlayers !== undefined) {
      setMinPlayers(Math.min(12, Math.max(1, parsed.minPlayers)));
    }
    if (parsed.maxPlayers !== undefined) {
      setMaxPlayers(
        Math.min(
          12,
          Math.max(parsed.minPlayers ?? minPlayers, parsed.maxPlayers)
        )
      );
    }
    if (parsed.duration) {
      const [dMin, dMax] = parseInitialDurationRange(parsed.duration);
      setMinDuration(dMin);
      setMaxDuration(dMax);
    }
    if (parsed.objective) {
      setObjectiveHe(parsed.objective);
    }
    if (parsed.setup) {
      setSetupHe(parsed.setup);
      setSetupManuallyEdited(true);
    }
    if (parsed.gameplay) setGameplayHe(parsed.gameplay);

    setSmartPasteStatus('success');
    window.setTimeout(() => {
      setSmartPasteOpen(false);
      setSmartPasteStatus('idle');
    }, 850);
  };

  const cycleVisibility = () => {
    const order: CardVisibility[] = ['private', 'face_up', 'face_down'];
    const next = order[(order.indexOf(cardVisibility) + 1) % order.length];
    setCardVisibility(next);
    syncSetupFromBuilder({ visibility: next });
  };

  const visibilityLabel =
    cardVisibility === 'private'
      ? t.setupVisPrivate
      : cardVisibility === 'face_up'
      ? t.setupVisFaceUp
      : t.setupVisFaceDown;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;
    setIsSaving(true);

    const min = Math.max(1, Math.min(minPlayers, maxPlayers));
    const max = Math.max(min, maxPlayers);
    const minLabel = min >= 12 ? '12+' : String(min);
    const maxLabel = max >= 12 ? '12+' : String(max);

    const autoPlayersNoteHe =
      min === max ? `${minLabel} שחקנים` : `${minLabel}–${maxLabel} שחקנים`;
    const autoPlayersNoteEn =
      min === max ? `${minLabel} players` : `${minLabel}–${maxLabel} players`;

    const formattedDurationHe = formatDurationValue(minDuration, maxDuration, 'he');
    const formattedDurationEn =
      durationEn.trim() || formatDurationValue(minDuration, maxDuration, 'en');

    // Auto-compute isShort: true when minDuration <= 10 mins
    const autoIsShort = minDuration <= 10;

    const cleanNameHe = nameHe.trim();
    const cleanObjectiveHe = objectiveHe.trim();
    const cleanSummaryHe =
      shortSummaryHe.trim() || buildAutoSummary(cleanObjectiveHe);
    const cleanSetupHe = setupHe.trim();
    const cleanGameplayHe = gameplayHe.trim();

    let resolvedNameEn = nameEn.trim();
    let resolvedSummaryEn = shortSummaryEn.trim();
    let resolvedObjectiveEn = objectiveEn.trim();
    let resolvedSetupEn = setupEn.trim();
    let resolvedGameplayEn = gameplayEn.trim();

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

    const game: Game = {
      id:
        initialGame?.id ??
        `custom-${Date.now().toString(36)}-${Math.random()
          .toString(36)
          .slice(2, 6)}`,
      nogaRecommended,
      category: category || undefined,
      isShort: autoIsShort,
      scorekeeperType: initialGame?.scorekeeperType,
      powerCards: initialGame?.powerCards,
      minPlayers: min,
      maxPlayers: max,
      durationHe: formattedDurationHe,
      durationEn: formattedDurationEn,
      winMode,
      nameHe: cleanNameHe || resolvedNameEn,
      nameEn: resolvedNameEn || cleanNameHe,
      shortSummaryHe: cleanSummaryHe || resolvedSummaryEn,
      shortSummaryEn:
        resolvedSummaryEn || buildAutoSummary(resolvedObjectiveEn || cleanSummaryHe),
      playersNoteHe: autoPlayersNoteHe,
      playersNoteEn: autoPlayersNoteEn,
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

  const partialPresets =
    lang === 'he' ? PARTIAL_DECK_PRESETS_HE : PARTIAL_DECK_PRESETS_EN;

  return (
    <div
      id="game-form-backdrop"
      className="modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={isEditing ? t.editGameTitle : t.newGameTitle}
    >
      <div
        className="modal-card game-form-modal"
        onClick={(e) => e.stopPropagation()}
      >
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

        <form
          id="game-form"
          className="modal-body sleek-scroll game-form-body"
          onSubmit={handleSubmit}
        >
          {/* Smart Paste / Auto-Fill */}
          <div className="smart-paste-section">
            <button
              id="btn-toggle-smart-paste"
              type="button"
              className={`smart-paste-trigger ${smartPasteOpen ? 'open' : ''}`}
              onClick={() => {
                setSmartPasteOpen((v) => !v);
                setSmartPasteStatus('idle');
              }}
              aria-expanded={smartPasteOpen}
            >
              <span className="smart-paste-trigger-left">
                <ClipboardPaste size={16} strokeWidth={2.2} />
                <span>{t.smartPasteBtn}</span>
              </span>
              {smartPasteOpen ? (
                <ChevronUp size={16} />
              ) : (
                <ChevronDown size={16} />
              )}
            </button>

            {smartPasteOpen && (
              <div className="smart-paste-drawer">
                <textarea
                  id="input-smart-paste"
                  className="text-area"
                  rows={5}
                  value={smartPasteText}
                  onChange={(e) => {
                    setSmartPasteText(e.target.value);
                    setSmartPasteStatus('idle');
                  }}
                  placeholder={t.smartPastePlaceholder}
                />
                <div className="smart-paste-actions">
                  <button
                    id="btn-apply-smart-paste"
                    type="button"
                    className="smart-paste-apply-btn"
                    onClick={handleApplySmartPaste}
                    disabled={!smartPasteText.trim()}
                  >
                    {smartPasteStatus === 'success' ? (
                      <>
                        <Check size={15} strokeWidth={2.6} />
                        <span>{t.smartPasteSuccess}</span>
                      </>
                    ) : (
                      <>
                        <Sparkles size={15} strokeWidth={2.3} />
                        <span>{t.smartPasteApply}</span>
                      </>
                    )}
                  </button>
                  {smartPasteStatus === 'empty' && (
                    <span className="error-text">{t.smartPasteEmpty}</span>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Compact Native-iOS Metadata Grid */}
          <div className="form-section">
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

            {/* Row 1: Players range picker | Duration range picker */}
            <div className="two-col align-end">
              <div className="field-group">
                <span className="field-label">{t.playersRangeLabel}</span>
                <button
                  id="btn-open-players-picker"
                  type="button"
                  className="range-picker-btn"
                  onClick={() => setActivePicker('players')}
                >
                  <Users size={15} strokeWidth={2.2} />
                  <span dir="ltr">{formatPlayersDisplay(minPlayers, maxPlayers)}</span>
                </button>
              </div>

              <div className="field-group">
                <span className="field-label">{t.durationHeLabel}</span>
                <button
                  id="btn-open-duration-picker"
                  type="button"
                  className="range-picker-btn"
                  onClick={() => setActivePicker('duration')}
                >
                  <Clock size={15} strokeWidth={2.2} />
                  <span>{formatDurationValue(minDuration, maxDuration, lang)}</span>
                </button>
              </div>
            </div>

            {/* Row 2: Category dropdown | Win Mode dropdown */}
            <div className="two-col align-end">
              <div className="field-group">
                <label className="field-label" htmlFor="input-category">
                  {t.categoryLabel}
                </label>
                <select
                  id="input-category"
                  className="select-input"
                  value={category}
                  onChange={(e) =>
                    setCategory(e.target.value as GameCategory | '')
                  }
                >
                  <option value="">{t.categoryNone}</option>
                  <option value="strategy">🧠 {t.categoryStrategy}</option>
                  <option value="speed">⚡ {t.categorySpeed}</option>
                  <option value="luck">🎲 {t.categoryLuck}</option>
                  <option value="party">🎉 {t.categoryParty}</option>
                  <option value="memory">🧩 {t.categoryMemory}</option>
                </select>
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

            {/* Row 3: Compact Noga recommendation toggle */}
            <div
              className="toggle-row subtle"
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
              <span
                className="field-label"
                style={{ color: 'var(--text-primary)', fontSize: '0.86rem' }}
              >
                {t.nogaRecToggle}
              </span>
              <span className={`toggle-switch ${nogaRecommended ? 'on' : ''}`}>
                <span className="toggle-knob" />
              </span>
            </div>
          </div>

          <div className="form-divider" />

          {/* Simplified Rules & Setup Section */}
          <div className="form-section">
            {/* Objective + optional Edit Summary accordion */}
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
              <button
                id="btn-toggle-edit-summary"
                type="button"
                className="edit-summary-link"
                onClick={() => setShowSummaryEditor((v) => !v)}
              >
                <Edit3 size={12} strokeWidth={2.2} />
                <span>{t.editSummaryLink}</span>
              </button>

              {showSummaryEditor && (
                <input
                  id="input-summary-he"
                  type="text"
                  className="text-input"
                  value={shortSummaryHe}
                  onChange={(e) => setShortSummaryHe(e.target.value)}
                  placeholder={buildAutoSummary(objectiveHe) || t.summaryHeLabel}
                />
              )}
            </div>

            {/* Setup Quick-Builder (2x2 compact pills) + Free-Text Textarea */}
            <div className="field-group">
              <label className="field-label" htmlFor="input-setup-he">
                {t.setupHeLabel}
              </label>

              <div className="setup-builder-grid">
                {/* 1. Jokers toggle */}
                <button
                  id="btn-setup-jokers"
                  type="button"
                  className={`setup-pill-btn ${withJokers ? 'active' : ''}`}
                  onClick={() => {
                    const next = !withJokers;
                    setWithJokers(next);
                    syncSetupFromBuilder({ withJokers: next });
                  }}
                >
                  <span>🃏</span>
                  <span>{withJokers ? t.setupWithJokers : t.setupNoJokers}</span>
                </button>

                {/* 2. Deck toggle */}
                <button
                  id="btn-setup-deck"
                  type="button"
                  className={`setup-pill-btn ${partialDeck ? 'active' : ''}`}
                  onClick={() => {
                    const next = !partialDeck;
                    setPartialDeck(next);
                    syncSetupFromBuilder({ partialDeck: next });
                  }}
                >
                  <Layers size={14} strokeWidth={2.2} />
                  <span>{partialDeck ? t.setupPartialDeck : t.setupFullDeck}</span>
                </button>

                {/* 3. Deal per player dropdown */}
                <select
                  id="select-setup-deal"
                  className="setup-select-pill"
                  value={dealCount}
                  onChange={(e) => {
                    const next = Number(e.target.value);
                    setDealCount(next);
                    syncSetupFromBuilder({ dealCount: next });
                  }}
                  aria-label="Deal count"
                >
                  <option value={0}>{t.setupDealAll}</option>
                  {Array.from({ length: 15 }, (_, i) => i + 1).map((n) => (
                    <option key={n} value={n}>
                      {t.setupDealCards(n)}
                    </option>
                  ))}
                </select>

                {/* 4. Card visibility cycler */}
                <button
                  id="btn-setup-visibility"
                  type="button"
                  className="setup-pill-btn"
                  onClick={cycleVisibility}
                >
                  <Eye size={14} strokeWidth={2.2} />
                  <span>{visibilityLabel}</span>
                </button>
              </div>

              {/* Smoothly revealed Partial Deck presets + custom input */}
              {partialDeck && (
                <div className="partial-deck-drawer">
                  <div className="partial-presets-row">
                    {partialPresets.map((preset) => {
                      const active = partialDetail === preset;
                      return (
                        <button
                          key={preset}
                          type="button"
                          className={`partial-preset-chip ${
                            active ? 'active' : ''
                          }`}
                          onClick={() => {
                            const next = active ? '' : preset;
                            setPartialDetail(next);
                            syncSetupFromBuilder({ partialDetail: next });
                          }}
                        >
                          {preset}
                        </button>
                      );
                    })}
                  </div>
                  <input
                    id="input-partial-deck-custom"
                    type="text"
                    className="text-input compact-input"
                    value={partialDetail}
                    onChange={(e) => {
                      const next = e.target.value;
                      setPartialDetail(next);
                      syncSetupFromBuilder({ partialDetail: next });
                    }}
                    placeholder={t.setupPartialCustomPlaceholder}
                  />
                </div>
              )}

              <textarea
                id="input-setup-he"
                className="text-area"
                required
                rows={3}
                value={setupHe}
                onChange={(e) => {
                  setSetupHe(e.target.value);
                  setSetupManuallyEdited(e.target.value.trim().length > 0);
                }}
              />
            </div>

            {/* Gameplay */}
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
            <div className="form-section" dir="ltr">
              <div className="field-group">
                <label className="field-label">Game Name (English)</label>
                <input
                  type="text"
                  className="text-input"
                  value={nameEn}
                  onChange={(e) => setNameEn(e.target.value)}
                />
              </div>
              <div className="field-group">
                <label className="field-label">Duration (English)</label>
                <input
                  type="text"
                  className="text-input"
                  value={durationEn}
                  onChange={(e) => setDurationEn(e.target.value)}
                  placeholder={formatDurationValue(minDuration, maxDuration, 'en')}
                />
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

        <div className="sticky-form-footer">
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

      {/* Dual Scroll-Wheel Range Picker for Players or Duration */}
      {activePicker === 'players' && (
        <DualWheelPicker
          title={t.playersRangeLabel}
          minLabel={t.minPlayersLabel}
          maxLabel={t.maxPlayersLabel}
          doneLabel={t.pickerDone}
          options={PLAYER_OPTIONS}
          minValue={minPlayers}
          maxValue={maxPlayers}
          onChange={(min, max) => {
            setMinPlayers(min);
            setMaxPlayers(max);
          }}
          onClose={() => setActivePicker(null)}
        />
      )}

      {activePicker === 'duration' && (
        <DualWheelPicker
          title={t.durationHeLabel}
          minLabel={t.minPlayersLabel}
          maxLabel={t.maxPlayersLabel}
          doneLabel={t.pickerDone}
          options={durationOptions}
          minValue={minDuration}
          maxValue={maxDuration}
          onChange={(min, max) => {
            setMinDuration(min);
            setMaxDuration(max);
          }}
          onClose={() => setActivePicker(null)}
        />
      )}
    </div>
  );
}
