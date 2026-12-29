import { useMemo, useState } from 'react';
import { Calendar, Check, Crown, Plus, Skull, Trophy, X } from 'lucide-react';
import { getLocalizedField, UI_STRINGS } from '../i18n';
import type { Game, Language, MatchRecord } from '../types';

interface MatchLogModalProps {
  game: Game;
  lang: Language;
  knownPlayers: string[];
  onClose: () => void;
  onSaveMatch: (match: MatchRecord, newPlayers: string[]) => void;
}

export function MatchLogModal({
  game,
  lang,
  knownPlayers,
  onClose,
  onSaveMatch,
}: MatchLogModalProps) {
  const t = UI_STRINGS[lang];
  const gameName = getLocalizedField(game.nameHe, game.nameEn, lang);

  const today = new Date().toISOString().slice(0, 10);
  const [date, setDate] = useState(today);

  // Pre-populate Roy & Noga if available so 2-player logging is 1 tap away
  const defaultSelected = useMemo(() => {
    const defaults = ['רוי', 'נגה'].filter((p) => knownPlayers.includes(p));
    return defaults.length > 0 ? defaults : knownPlayers.slice(0, 2);
  }, [knownPlayers]);

  const [participants, setParticipants] = useState<string[]>(defaultSelected);
  const [playerInput, setPlayerInput] = useState('');
  const [selectedWinners, setSelectedWinners] = useState<string[]>([]);
  const [selectedLoser, setSelectedLoser] = useState<string>('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  const suggestions = useMemo(() => {
    const q = playerInput.trim().toLowerCase();
    return knownPlayers.filter(
      (p) => !participants.includes(p) && (!q || p.toLowerCase().includes(q))
    );
  }, [knownPlayers, participants, playerInput]);

  const addParticipant = (rawName: string) => {
    const name = rawName.trim();
    if (!name) return;
    if (!participants.includes(name)) {
      setParticipants((prev) => [...prev, name]);
    }
    setPlayerInput('');
    setError('');
  };

  const removeParticipant = (name: string) => {
    setParticipants((prev) => prev.filter((p) => p !== name));
    setSelectedWinners((prev) => prev.filter((w) => w !== name));
    if (selectedLoser === name) setSelectedLoser('');
  };

  const toggleWinner = (name: string) => {
    setError('');
    if (game.winMode === 'single_winner') {
      setSelectedWinners([name]);
    } else if (game.winMode === 'multiple_winners') {
      setSelectedWinners((prev) =>
        prev.includes(name) ? prev.filter((w) => w !== name) : [...prev, name]
      );
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (participants.length < 2) {
      setError(t.minParticipantsError);
      return;
    }

    let finalWinners: string[] = [];
    let finalLoser: string | undefined;

    if (game.winMode === 'single_loser') {
      if (!selectedLoser || !participants.includes(selectedLoser)) {
        setError(t.selectResultError);
        return;
      }
      finalLoser = selectedLoser;
      // Automatically count all other participants as winners in statistics
      finalWinners = participants.filter((p) => p !== selectedLoser);
    } else {
      finalWinners = selectedWinners.filter((w) => participants.includes(w));
      if (finalWinners.length === 0) {
        setError(t.selectResultError);
        return;
      }
    }

    const trimmedNote = note.trim();
    const match: MatchRecord = {
      id: `match-${Date.now().toString(36)}-${Math.random()
        .toString(36)
        .slice(2, 6)}`,
      gameId: game.id,
      date,
      participants,
      winners: finalWinners,
      loser: finalLoser,
      note: trimmedNote || undefined,
      createdAt: Date.now(),
    };

    const newPlayers = participants.filter((p) => !knownPlayers.includes(p));
    onSaveMatch(match, newPlayers);
  };

  return (
    <div
      id="match-log-backdrop"
      className="modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={t.logMatchTitle}
    >
      <div className="modal-card compact" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">
            <Trophy size={20} strokeWidth={2.2} style={{ color: 'var(--gold)' }} />
            <span>{gameName}</span>
          </h2>
          <button
            id="btn-close-match-modal"
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label={t.close}
          >
            <X size={18} />
          </button>
        </div>

        <form id="match-log-form" className="modal-body" onSubmit={handleSave}>
          {/* Date */}
          <div className="modal-inner-box">
            <label className="field-label" htmlFor="input-match-date">
              <Calendar
                size={14}
                style={{ verticalAlign: 'middle', marginInlineEnd: 5 }}
              />
              {t.dateLabel}
            </label>
            <input
              id="input-match-date"
              type="date"
              className="text-input"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>

          {/* Participants with Smart Autocomplete */}
          <div className="modal-inner-box">
            <span className="field-label">{t.participantsLabel}</span>

            {participants.length > 0 && (
              <div className="chips-wrap">
                {participants.map((player) => (
                  <button
                    key={player}
                    type="button"
                    className="player-chip"
                    onClick={() => removeParticipant(player)}
                    title={t.delete}
                  >
                    <span>{player}</span>
                    <X size={13} strokeWidth={2.4} style={{ opacity: 0.7 }} />
                  </button>
                ))}
              </div>
            )}

            <div className="input-with-btn">
              <input
                id="input-add-player"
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
                autoComplete="off"
              />
              <button
                id="btn-add-player-chip"
                type="button"
                className="add-inline-btn"
                onClick={() => addParticipant(playerInput)}
              >
                <Plus size={16} strokeWidth={2.4} />
              </button>
            </div>

            {suggestions.length > 0 && (
              <div className="chips-wrap">
                {suggestions.map((player) => (
                  <button
                    key={player}
                    type="button"
                    className="player-chip suggestion"
                    onClick={() => addParticipant(player)}
                  >
                    <Plus size={12} strokeWidth={2.4} />
                    <span>{player}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Result Selection (Single Winner / Multiple Winners / Single Loser) */}
          <div className="modal-inner-box">
            <span className="field-label">
              {game.winMode === 'single_loser'
                ? t.selectLoser
                : game.winMode === 'multiple_winners'
                ? t.selectWinners
                : t.selectWinner}
            </span>

            {game.winMode === 'single_loser' && (
              <p className="hint-text">{t.singleLoserHint}</p>
            )}

            <div className="chips-wrap">
              {participants.map((player) => {
                if (game.winMode === 'single_loser') {
                  const isLoser = selectedLoser === player;
                  return (
                    <button
                      key={player}
                      type="button"
                      className={`player-chip ${isLoser ? 'selected-red' : ''}`}
                      onClick={() => {
                        setError('');
                        setSelectedLoser(player);
                      }}
                    >
                      {isLoser && <Skull size={14} strokeWidth={2.3} />}
                      <span>{player}</span>
                    </button>
                  );
                }

                const isWinner = selectedWinners.includes(player);
                return (
                  <button
                    key={player}
                    type="button"
                    className={`player-chip ${isWinner ? 'selected-gold' : ''}`}
                    onClick={() => toggleWinner(player)}
                  >
                    {isWinner && <Crown size={14} strokeWidth={2.3} />}
                    <span>{player}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Optional 1-line Note / Funny Moment */}
          <div className="modal-inner-box">
            <label className="field-label" htmlFor="input-match-note">
              {t.matchNoteLabel}
            </label>
            <input
              id="input-match-note"
              type="text"
              className="text-input"
              maxLength={140}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={t.matchNotePlaceholder}
            />
          </div>

          {error && <p className="error-text">{error}</p>}
        </form>

        <button
          id="btn-save-match"
          type="submit"
          form="match-log-form"
          className="primary-btn"
        >
          <Check size={18} strokeWidth={2.5} />
          <span>{t.saveMatch}</span>
        </button>
      </div>
    </div>
  );
}
