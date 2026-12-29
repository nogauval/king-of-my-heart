import { useMemo, useState } from 'react';
import {
  Calculator,
  Check,
  Crown,
  Minus,
  Plus,
  RotateCcw,
  Trophy,
  X,
} from 'lucide-react';
import { getLocalizedField, UI_STRINGS } from '../i18n';
import type { Game, Language, MatchRecord } from '../types';
import { useWakeLock } from '../utils/useWakeLock';

interface ScorekeeperModalProps {
  game: Game;
  lang: Language;
  knownPlayers: string[];
  onClose: () => void;
  onFinishAndLog: (match: MatchRecord, newPlayers: string[]) => void;
}

const BETTING_CARDS_SEQUENCE = [2, 3, 4, 5, 6, 7, 6, 5, 4, 3, 2, 1];

export function ScorekeeperModal({
  game,
  lang,
  knownPlayers,
  onClose,
  onFinishAndLog,
}: ScorekeeperModalProps) {
  useWakeLock(true);
  const t = UI_STRINGS[lang];
  const gameName = getLocalizedField(game.nameHe, game.nameEn, lang);
  const mode = game.scorekeeperType ?? 'yaniv';

  const defaultSelected = useMemo(() => {
    const defaults = ['רוי', 'נגה'].filter((p) => knownPlayers.includes(p));
    return defaults.length > 0 ? defaults : knownPlayers.slice(0, 2);
  }, [knownPlayers]);

  const [started, setStarted] = useState(false);
  const [participants, setParticipants] = useState<string[]>(defaultSelected);
  const [playerInput, setPlayerInput] = useState('');
  const [error, setError] = useState('');

  // History of per-round score deltas: Record<playerName, number>[]
  const [rounds, setRounds] = useState<Record<string, number>[]>([]);

  // Yaniv round draft
  const [yanivInputs, setYanivInputs] = useState<Record<string, string>>({});
  const [assafPlayer, setAssafPlayer] = useState<string | null>(null);

  // Betting round draft
  const [bids, setBids] = useState<Record<string, number>>({});
  const [hits, setHits] = useState<Record<string, boolean>>({});

  const suggestions = useMemo(() => {
    const q = playerInput.trim().toLowerCase();
    return knownPlayers.filter(
      (p) => !participants.includes(p) && (!q || p.toLowerCase().includes(q))
    );
  }, [knownPlayers, participants, playerInput]);

  const addParticipant = (raw: string) => {
    const name = raw.trim();
    if (!name) return;
    if (!participants.includes(name)) {
      setParticipants((prev) => [...prev, name]);
    }
    setPlayerInput('');
    setError('');
  };

  const removeParticipant = (name: string) => {
    setParticipants((prev) => prev.filter((p) => p !== name));
  };

  const handleStart = () => {
    if (participants.length < 2) {
      setError(t.minParticipantsError);
      return;
    }
    const initBids: Record<string, number> = {};
    const initHits: Record<string, boolean> = {};
    const initYaniv: Record<string, string> = {};
    participants.forEach((p) => {
      initBids[p] = 0;
      initHits[p] = true;
      initYaniv[p] = '';
    });
    setBids(initBids);
    setHits(initHits);
    setYanivInputs(initYaniv);
    setStarted(true);
    setError('');
  };

  const totals = useMemo(() => {
    const map: Record<string, number> = {};
    participants.forEach((p) => {
      map[p] = 0;
    });
    for (const r of rounds) {
      for (const p of participants) {
        map[p] = (map[p] ?? 0) + (r[p] ?? 0);
      }
    }
    return map;
  }, [participants, rounds]);

  const leaderNames = useMemo(() => {
    if (participants.length === 0) return [];
    const vals = participants.map((p) => totals[p] ?? 0);
    const best = mode === 'yaniv' ? Math.min(...vals) : Math.max(...vals);
    return participants.filter((p) => (totals[p] ?? 0) === best);
  }, [participants, totals, mode]);

  const currentRoundNumber = rounds.length + 1;
  const currentCardsDealt =
    BETTING_CARDS_SEQUENCE[
      Math.min(rounds.length, BETTING_CARDS_SEQUENCE.length - 1)
    ];

  const totalBidsSum = useMemo(
    () => participants.reduce((acc, p) => acc + (bids[p] ?? 0), 0),
    [participants, bids]
  );
  const hasBidConflict = mode === 'betting' && totalBidsSum === currentCardsDealt;

  const handleSaveYanivRound = () => {
    const delta: Record<string, number> = {};
    participants.forEach((p) => {
      const base = Math.max(0, parseInt(yanivInputs[p] || '0', 10) || 0);
      delta[p] = base + (assafPlayer === p ? 30 : 0);
    });
    setRounds((prev) => [...prev, delta]);
    const resetInputs: Record<string, string> = {};
    participants.forEach((p) => {
      resetInputs[p] = '';
    });
    setYanivInputs(resetInputs);
    setAssafPlayer(null);
  };

  const handleSaveBettingRound = () => {
    const delta: Record<string, number> = {};
    participants.forEach((p) => {
      const bid = bids[p] ?? 0;
      const didHit = hits[p] ?? true;
      delta[p] = didHit ? 2 * bid + 10 : -2;
    });
    setRounds((prev) => [...prev, delta]);
    const resetBids: Record<string, number> = {};
    const resetHits: Record<string, boolean> = {};
    participants.forEach((p) => {
      resetBids[p] = 0;
      resetHits[p] = true;
    });
    setBids(resetBids);
    setHits(resetHits);
  };

  const handleUndoRound = () => {
    setRounds((prev) => prev.slice(0, -1));
  };

  const handleFinishAndLog = () => {
    const winners = leaderNames.length > 0 ? leaderNames : [participants[0]];
    const summaryNote = participants
      .map((p) => `${p}: ${totals[p] ?? 0}`)
      .join(' | ');

    const match: MatchRecord = {
      id: `match-${Date.now().toString(36)}-${Math.random()
        .toString(36)
        .slice(2, 6)}`,
      gameId: game.id,
      date: new Date().toISOString().slice(0, 10),
      participants,
      winners,
      note: summaryNote,
      createdAt: Date.now(),
    };
    const newPlayers = participants.filter((p) => !knownPlayers.includes(p));
    onFinishAndLog(match, newPlayers);
  };

  return (
    <div
      id="scorekeeper-backdrop"
      className="modal-backdrop"
      style={{ zIndex: 135 }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`${t.scorekeeperTitle} — ${gameName}`}
    >
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">
            <Calculator
              size={20}
              strokeWidth={2.2}
              style={{ color: 'var(--gold)' }}
            />
            <span>
              {t.scorekeeperTitle} · {gameName}
            </span>
          </h2>
          <button
            id="btn-close-scorekeeper"
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label={t.close}
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body sleek-scroll">
          {!started ? (
            <div className="modal-inner-box">
              <span className="field-label">{t.participantsLabel}</span>
              {participants.length > 0 && (
                <div className="chips-wrap">
                  {participants.map((p) => (
                    <button
                      key={p}
                      type="button"
                      className="player-chip"
                      onClick={() => removeParticipant(p)}
                    >
                      <span>{p}</span>
                      <X size={13} strokeWidth={2.4} style={{ opacity: 0.7 }} />
                    </button>
                  ))}
                </div>
              )}

              <div className="input-with-btn">
                <input
                  type="text"
                  className="text-input"
                  value={playerInput}
                  onChange={(e) => setPlayerInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addParticipant(playerInput);
                    }
                  }}
                  placeholder={t.addPlayerPlaceholder}
                />
                <button
                  type="button"
                  className="add-inline-btn"
                  onClick={() => addParticipant(playerInput)}
                >
                  <Plus size={16} strokeWidth={2.4} />
                </button>
              </div>

              {suggestions.length > 0 && (
                <div className="chips-wrap">
                  {suggestions.map((p) => (
                    <button
                      key={p}
                      type="button"
                      className="player-chip suggestion"
                      onClick={() => addParticipant(p)}
                    >
                      <Plus size={12} strokeWidth={2.4} />
                      <span>{p}</span>
                    </button>
                  ))}
                </div>
              )}

              {error && <p className="error-text">{error}</p>}

              <button
                id="btn-start-scorekeeper"
                type="button"
                className="primary-btn"
                onClick={handleStart}
              >
                <span>{t.startGameBtn}</span>
              </button>
            </div>
          ) : (
            <>
              {/* Live Running Totals Leaderboard */}
              <div className="modal-inner-box">
                <div className="scorekeeper-round-header">
                  <span className="field-label">
                    {t.roundLabel(currentRoundNumber)}
                  </span>
                  {mode === 'betting' && (
                    <span className="slider-value-pill">
                      {t.cardsDealtLabel(currentCardsDealt)}
                    </span>
                  )}
                </div>

                <div className="scoreboard-grid">
                  {participants.map((p) => {
                    const score = totals[p] ?? 0;
                    const isLeader = rounds.length > 0 && leaderNames.includes(p);
                    const isOut = mode === 'yaniv' && score >= 100;
                    return (
                      <div
                        key={p}
                        className={`score-tile ${isLeader ? 'leader' : ''} ${
                          isOut ? 'eliminated' : ''
                        }`}
                      >
                        <span className="score-tile-name">
                          {isLeader && <Crown size={13} />}
                          <span>{p}</span>
                        </span>
                        <span className="score-tile-val">{score}</span>
                        {isOut && (
                          <span className="score-tile-tag">
                            {t.eliminatedLabel}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Round Entry Section */}
              <div className="modal-inner-box">
                {mode === 'yaniv' ? (
                  <div className="score-inputs-list">
                    {participants.map((p) => {
                      const isAssaf = assafPlayer === p;
                      return (
                        <div key={p} className="score-input-row">
                          <span className="score-row-name">{p}</span>
                          <input
                            type="number"
                            inputMode="numeric"
                            min={0}
                            className="text-input score-num-input"
                            placeholder="0"
                            value={yanivInputs[p] ?? ''}
                            onChange={(e) =>
                              setYanivInputs((prev) => ({
                                ...prev,
                                [p]: e.target.value,
                              }))
                            }
                          />
                          <button
                            type="button"
                            className={`assaf-chip ${isAssaf ? 'active' : ''}`}
                            onClick={() =>
                              setAssafPlayer(isAssaf ? null : p)
                            }
                          >
                            {t.assafBtn}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="score-inputs-list">
                    {hasBidConflict && (
                      <p className="error-text">{t.bidConflictWarning}</p>
                    )}
                    {participants.map((p) => {
                      const bid = bids[p] ?? 0;
                      const didHit = hits[p] ?? true;
                      const hitPts = `+${2 * bid + 10}`;
                      return (
                        <div key={p} className="betting-card-row">
                          <div className="betting-row-top">
                            <span className="score-row-name">{p}</span>
                            <div className="bid-stepper">
                              <button
                                type="button"
                                className="stepper-btn"
                                onClick={() =>
                                  setBids((prev) => ({
                                    ...prev,
                                    [p]: Math.max(0, (prev[p] ?? 0) - 1),
                                  }))
                                }
                                aria-label="-"
                              >
                                <Minus size={13} />
                              </button>
                              <span className="bid-val">
                                {t.bidLabel} {bid}
                              </span>
                              <button
                                type="button"
                                className="stepper-btn"
                                onClick={() =>
                                  setBids((prev) => ({
                                    ...prev,
                                    [p]: Math.min(
                                      currentCardsDealt,
                                      (prev[p] ?? 0) + 1
                                    ),
                                  }))
                                }
                                aria-label="+"
                              >
                                <Plus size={13} />
                              </button>
                            </div>
                          </div>

                          <div className="betting-result-pair">
                            <button
                              type="button"
                              className={`betting-choice-btn hit ${
                                didHit ? 'selected' : ''
                              }`}
                              aria-pressed={didHit}
                              onClick={() =>
                                setHits((prev) => ({ ...prev, [p]: true }))
                              }
                            >
                              <Check size={14} strokeWidth={2.6} />
                              <span>
                                {t.hitLabel} ({hitPts})
                              </span>
                            </button>

                            <button
                              type="button"
                              className={`betting-choice-btn miss ${
                                !didHit ? 'selected' : ''
                              }`}
                              aria-pressed={!didHit}
                              onClick={() =>
                                setHits((prev) => ({ ...prev, [p]: false }))
                              }
                            >
                              <X size={14} strokeWidth={2.6} />
                              <span>{t.missLabel} (-2)</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="two-col" style={{ marginTop: 4 }}>
                  <button
                    id="btn-save-round"
                    type="button"
                    className="primary-btn"
                    onClick={
                      mode === 'yaniv'
                        ? handleSaveYanivRound
                        : handleSaveBettingRound
                    }
                  >
                    <Plus size={16} strokeWidth={2.5} />
                    <span>{t.addRoundBtn}</span>
                  </button>

                  <button
                    type="button"
                    className="secondary-btn"
                    disabled={rounds.length === 0}
                    onClick={handleUndoRound}
                    style={{ opacity: rounds.length === 0 ? 0.45 : 1 }}
                  >
                    <RotateCcw size={15} />
                    <span>{t.undoRoundBtn}</span>
                  </button>
                </div>
              </div>

              {/* Finish & Log Straight to Statistics */}
              {rounds.length > 0 && (
                <button
                  id="btn-finish-scorekeeper"
                  type="button"
                  className="primary-btn"
                  onClick={handleFinishAndLog}
                >
                  <Trophy size={17} strokeWidth={2.3} />
                  <span>{t.finishAndLogBtn}</span>
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
