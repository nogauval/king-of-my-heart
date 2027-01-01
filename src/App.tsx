import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Calculator, Trophy, X } from 'lucide-react';
import logoImg from './assets/logo.png';
import { CheatSheetModal } from './components/CheatSheetModal';
import { ExpandedGameCard } from './components/ExpandedGameCard';
import { GameCard } from './components/GameCard';
import { GameFormModal } from './components/GameFormModal';
import { Header } from './components/Header';
import { MatchLogModal } from './components/MatchLogModal';
import { PlayerControls } from './components/PlayerControls';
import { ScorekeeperModal } from './components/ScorekeeperModal';
import { SettingsModal } from './components/SettingsModal';
import { SplashScreen } from './components/SplashScreen';
import { SpotlightTour } from './components/SpotlightTour';
import { StatsModal } from './components/StatsModal';
import { DEFAULT_PLAYERS, STARTER_GAMES } from './data/games';
import { getLocalizedField, UI_STRINGS } from './i18n';
import {
  applyPaletteToDocument,
  DEFAULT_DARK_PALETTE_ID,
  DEFAULT_LIGHT_PALETTE_ID,
  getPaletteById,
} from './themes';
import type {
  BackupPayload,
  FilterTag,
  Game,
  GameCategory,
  Language,
  MatchRecord,
  ThemeMode,
} from './types';
import { decodeGameFromHash } from './utils/gameSharing';

const STORAGE_KEYS = {
  games: 'komh_games_v6',
  gamesLegacyV5: 'komh_games_v5',
  gamesLegacyV4: 'komh_games_v4',
  gamesLegacyV3: 'komh_games_v3',
  gamesLegacyV2: 'komh_games_v2',
  gamesLegacyV1: 'komh_games_v1',
  favorites: 'komh_favorites_v1',
  matches: 'komh_matches_v1',
  players: 'komh_players_v1',
  theme: 'komh_theme_v1',
  darkPalette: 'komh_dark_palette_v2',
  lightPalette: 'komh_light_palette_v2',
  lang: 'komh_lang_v1',
  hasSeenTutorial: 'hasSeenTutorial',
} as const;

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function loadInitialGames(): Game[] {
  const v6 = readStorage<Game[] | null>(STORAGE_KEYS.games, null);
  if (v6) return v6;

  // Migrate any custom games from previous versions while refreshing starter games & categories
  const legacy =
    readStorage<Game[] | null>(STORAGE_KEYS.gamesLegacyV5, null) ??
    readStorage<Game[] | null>(STORAGE_KEYS.gamesLegacyV4, null) ??
    readStorage<Game[] | null>(STORAGE_KEYS.gamesLegacyV3, null) ??
    readStorage<Game[] | null>(STORAGE_KEYS.gamesLegacyV2, null) ??
    readStorage<Game[] | null>(STORAGE_KEYS.gamesLegacyV1, null);
  if (legacy) {
    const starterIds = new Set(STARTER_GAMES.map((g) => g.id));
    const customGames = legacy
      .filter((g) => !starterIds.has(g.id))
      .map((g) => {
        const cleanedCategory =
          (g.category as string) === 'party' ? undefined : g.category;
        // Auto-tag custom game "10" as luck if present
        if (
          !cleanedCategory &&
          (g.nameHe.trim() === '10' || g.nameEn.trim() === '10')
        ) {
          return { ...g, category: 'luck' as GameCategory };
        }
        return { ...g, category: cleanedCategory };
      });
    return [...customGames, ...STARTER_GAMES];
  }
  return STARTER_GAMES;
}

export function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [showTour, setShowTour] = useState(false);

  const [games, setGames] = useState<Game[]>(loadInitialGames);
  const [favorites, setFavorites] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.favorites, [])
  );
  const [matches, setMatches] = useState<MatchRecord[]>(() =>
    readStorage<MatchRecord[]>(STORAGE_KEYS.matches, [])
  );
  const [players, setPlayers] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.players, DEFAULT_PLAYERS)
  );
  const [theme, setTheme] = useState<ThemeMode>(() =>
    readStorage<ThemeMode>(STORAGE_KEYS.theme, 'dark')
  );
  const [darkPaletteId, setDarkPaletteId] = useState<string>(() =>
    readStorage<string>(STORAGE_KEYS.darkPalette, DEFAULT_DARK_PALETTE_ID)
  );
  const [lightPaletteId, setLightPaletteId] = useState<string>(() =>
    readStorage<string>(STORAGE_KEYS.lightPalette, DEFAULT_LIGHT_PALETTE_ID)
  );
  const [lang, setLang] = useState<Language>(() =>
    readStorage<Language>(STORAGE_KEYS.lang, 'he')
  );

  // Filter & Randomizer state
  const [playerCount, setPlayerCount] = useState<number>(0);
  const [activeFilters, setActiveFilters] = useState<FilterTag[]>([]);
  const [categoryFilter, setCategoryFilter] = useState<GameCategory | ''>('');
  const [isRolling, setIsRolling] = useState(false);
  const [rollingGameId, setRollingGameId] = useState<string | null>(null);
  const [highlightedGameId, setHighlightedGameId] = useState<string | null>(
    null
  );

  // Tour demo favorite override (does not mutate real favorites)
  const [demoFavoriteOverride, setDemoFavoriteOverride] = useState<{
    gameId: string;
    active: boolean;
  } | null>(null);

  // Active modals & expanded card
  const [expandedState, setExpandedState] = useState<{
    gameId: string;
    rect: DOMRect | null;
  } | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [statsOpen, setStatsOpen] = useState(false);
  const [gameFormState, setGameFormState] = useState<{
    open: boolean;
    editingGame: Game | null;
  }>({ open: false, editingGame: null });
  const [matchLogGame, setMatchLogGame] = useState<Game | null>(null);
  const [scorekeeperGame, setScorekeeperGame] = useState<Game | null>(null);
  const [plusChooserGame, setPlusChooserGame] = useState<Game | null>(null);
  const [cheatSheetState, setCheatSheetState] = useState<{
    game: Game;
    lang: Language;
  } | null>(null);
  const [pendingImportGame, setPendingImportGame] = useState<Game | null>(null);

  // Detect shared game link (#import=...) on app load and hash changes
  useEffect(() => {
    const checkHash = () => {
      const decoded = decodeGameFromHash(window.location.hash);
      if (decoded) {
        setPendingImportGame(decoded);
      }
    };
    checkHash();
    window.addEventListener('hashchange', checkHash);
    return () => window.removeEventListener('hashchange', checkHash);
  }, []);

  const clearImportHash = () => {
    if (window.location.hash.includes('import=')) {
      window.history.replaceState(
        null,
        '',
        window.location.pathname + window.location.search
      );
    }
  };

  const handleConfirmImportGame = () => {
    if (!pendingImportGame) return;
    setGames((prev) => {
      const idTaken = prev.some((g) => g.id === pendingImportGame.id);
      const gameToAdd: Game = idTaken
        ? {
            ...pendingImportGame,
            id: `shared-${Date.now().toString(36)}-${Math.random()
              .toString(36)
              .slice(2, 5)}`,
          }
        : pendingImportGame;
      return [gameToAdd, ...prev];
    });
    setPendingImportGame(null);
    clearImportHash();
    showToast(t.importGameSuccess);
  };

  const handleCancelImportGame = () => {
    setPendingImportGame(null);
    clearImportHash();
  };

  // Easter Egg: Expanding Logo Love Overlay ("אני אוהבת אותך❤️")
  const [logoLoveOpen, setLogoLoveOpen] = useState(false);

  // Toast feedback
  const [toast, setToast] = useState<{ msg: string; celebratory?: boolean } | null>(
    null
  );
  const toastTimerRef = useRef<number | null>(null);

  const t = UI_STRINGS[lang];
  const activePaletteId = theme === 'dark' ? darkPaletteId : lightPaletteId;

  const showToast = (msg: string, celebratory = false) => {
    setToast({ msg, celebratory });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(
      () => setToast(null),
      celebratory ? 3200 : 2400
    );
  };

  // Persist to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.games, JSON.stringify(games));
  }, [games]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.matches, JSON.stringify(matches));
  }, [matches]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.players, JSON.stringify(players));
  }, [players]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.theme, JSON.stringify(theme));
    localStorage.setItem(STORAGE_KEYS.darkPalette, JSON.stringify(darkPaletteId));
    localStorage.setItem(
      STORAGE_KEYS.lightPalette,
      JSON.stringify(lightPaletteId)
    );
    const palette = getPaletteById(activePaletteId, theme);
    applyPaletteToDocument(palette);
  }, [theme, darkPaletteId, lightPaletteId, activePaletteId]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.lang, JSON.stringify(lang));
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'he' ? 'rtl' : 'ltr';
    document.title =
      lang === 'he'
        ? 'King of My Heart — משחקי קלפים'
        : 'King of My Heart — Card Games';
  }, [lang]);

  const anyModalOpen =
    showSplash ||
    Boolean(expandedState) ||
    settingsOpen ||
    statsOpen ||
    gameFormState.open ||
    Boolean(matchLogGame) ||
    Boolean(scorekeeperGame) ||
    Boolean(plusChooserGame) ||
    Boolean(cheatSheetState) ||
    Boolean(pendingImportGame) ||
    logoLoveOpen;

  const handlePlusAction = (game: Game) => {
    if (game.scorekeeperType) {
      setPlusChooserGame(game);
    } else {
      setMatchLogGame(game);
    }
  };

  useEffect(() => {
    document.body.classList.toggle('modal-open', anyModalOpen);
    return () => document.body.classList.remove('modal-open');
  }, [anyModalOpen]);

  const handleToggleFilter = (tag: FilterTag) => {
    setActiveFilters((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag]
    );
  };

  // Filtered & favorite-pinned game list
  const visibleGames = useMemo(() => {
    const filtered = games.filter((g) => {
      if (playerCount > 0) {
        if (playerCount >= 10) {
          if (g.maxPlayers < 10) return false;
        } else if (g.minPlayers > playerCount || g.maxPlayers < playerCount) {
          return false;
        }
      }

      if (activeFilters.includes('favorites') && !favorites.includes(g.id)) {
        return false;
      }
      if (activeFilters.includes('short') && !g.isShort) {
        return false;
      }
      if (categoryFilter && g.category !== categoryFilter) {
        return false;
      }

      return true;
    });

    return [...filtered].sort((a, b) => {
      const aFav = favorites.includes(a.id) ? 1 : 0;
      const bFav = favorites.includes(b.id) ? 1 : 0;
      return bFav - aFav;
    });
  }, [games, favorites, playerCount, activeFilters, categoryFilter]);

  const expandedGame = useMemo(
    () =>
      expandedState
        ? games.find((g) => g.id === expandedState.gameId) ?? null
        : null,
    [expandedState, games]
  );

  const handleSplashComplete = useCallback(() => {
    setShowSplash(false);
    try {
      const seen = localStorage.getItem(STORAGE_KEYS.hasSeenTutorial);
      if (seen !== 'true') {
        window.setTimeout(() => setShowTour(true), 220);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const handleTourComplete = useCallback(() => {
    setShowTour(false);
    setDemoFavoriteOverride(null);
    try {
      localStorage.setItem(STORAGE_KEYS.hasSeenTutorial, 'true');
    } catch {
      // ignore storage errors
    }
  }, []);

  const handlePulseDemoFavorite = useCallback(
    (gameId: string, active: boolean | null) => {
      if (active === null) {
        setDemoFavoriteOverride(null);
      } else {
        setDemoFavoriteOverride({ gameId, active });
      }
    },
    []
  );

  const handleChangePalette = (paletteId: string) => {
    if (theme === 'dark') {
      setDarkPaletteId(paletteId);
    } else {
      setLightPaletteId(paletteId);
    }
  };

  const handleToggleFavorite = (gameId: string) => {
    setFavorites((prev) =>
      prev.includes(gameId)
        ? prev.filter((id) => id !== gameId)
        : [...prev, gameId]
    );
  };

  const handleSurpriseMe = () => {
    if (visibleGames.length === 0 || isRolling) return;
    setIsRolling(true);
    setHighlightedGameId(null);

    const steps = Math.min(10, Math.max(5, visibleGames.length * 2));
    let step = 0;

    const interval = window.setInterval(() => {
      const candidate =
        visibleGames[Math.floor(Math.random() * visibleGames.length)];
      setRollingGameId(candidate.id);
      step += 1;

      if (step >= steps) {
        window.clearInterval(interval);
        const picked =
          visibleGames[Math.floor(Math.random() * visibleGames.length)];
        setRollingGameId(null);
        setIsRolling(false);
        setHighlightedGameId(picked.id);

        const el = document.getElementById(`game-card-${picked.id}`);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }

        window.setTimeout(() => {
          setHighlightedGameId((cur) => (cur === picked.id ? null : cur));
        }, 3200);
      }
    }, 85);
  };

  const handleSaveGame = (saved: Game) => {
    setGames((prev) => {
      const exists = prev.some((g) => g.id === saved.id);
      if (exists) {
        return prev.map((g) => (g.id === saved.id ? saved : g));
      }
      return [saved, ...prev];
    });
    setGameFormState({ open: false, editingGame: null });
    showToast(t.gameSaved);
  };

  const handleDeleteGame = (gameId: string) => {
    setGames((prev) => prev.filter((g) => g.id !== gameId));
    setFavorites((prev) => prev.filter((id) => id !== gameId));
    setExpandedState(null);
  };

  const handleSaveMatch = (match: MatchRecord, newPlayers: string[]) => {
    setMatches((prev) => [match, ...prev]);
    if (newPlayers.length > 0) {
      setPlayers((prev) => Array.from(new Set([...prev, ...newPlayers])));
    }
    setMatchLogGame(null);
    setScorekeeperGame(null);

    // Personal Easter Egg: when Roy plays and wins -> "אלוף שליייי ❤️"
    const royWon = match.winners.some(
      (w) => w.trim() === 'רוי' || w.trim().toLowerCase() === 'roy'
    );
    if (royWon) {
      showToast(t.royWinsToast, true);
    } else {
      showToast(t.matchSaved);
    }
  };

  const handleDeleteMatch = (matchId: string) => {
    setMatches((prev) => prev.filter((m) => m.id !== matchId));
  };

  const handleExportJson = () => {
    const payload: BackupPayload = {
      version: 1,
      exportedAt: new Date().toISOString(),
      games,
      favorites,
      matches,
      players,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `king-of-my-heart-backup-${new Date()
      .toISOString()
      .slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = async (file: File) => {
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as Partial<BackupPayload>;
      if (!Array.isArray(parsed.games)) {
        showToast(t.importError);
        return;
      }
      setGames(parsed.games);
      if (Array.isArray(parsed.favorites)) setFavorites(parsed.favorites);
      if (Array.isArray(parsed.matches)) setMatches(parsed.matches);
      if (Array.isArray(parsed.players)) {
        setPlayers(
          Array.from(new Set([...DEFAULT_PLAYERS, ...parsed.players]))
        );
      }
      showToast(t.importSuccess);
      setSettingsOpen(false);
    } catch {
      showToast(t.importError);
    }
  };

  return (
    <>
      {showSplash && (
        <SplashScreen lang={lang} onComplete={handleSplashComplete} />
      )}

      {showTour && !showSplash && (
        <SpotlightTour
          lang={lang}
          firstGameId={visibleGames[0]?.id ?? games[0]?.id ?? null}
          onSetDemoPlayerCount={setPlayerCount}
          onPulseDemoFavorite={handlePulseDemoFavorite}
          onComplete={handleTourComplete}
        />
      )}

      <Header
        lang={lang}
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenAddGame={() =>
          setGameFormState({ open: true, editingGame: null })
        }
        onOpenStats={() => setStatsOpen(true)}
        onScrollTop={() => setLogoLoveOpen(true)}
      />

      <main className="app-main">
        <PlayerControls
          lang={lang}
          playerCount={playerCount}
          onPlayerCountChange={setPlayerCount}
          activeFilters={activeFilters}
          onToggleFilter={handleToggleFilter}
          categoryFilter={categoryFilter}
          onCategoryFilterChange={setCategoryFilter}
          filteredCount={visibleGames.length}
          isRolling={isRolling}
          onSurpriseMe={handleSurpriseMe}
        />

        <section className="games-list" aria-label={t.appSubtitle}>
          {visibleGames.length === 0 ? (
            <div className="empty-state">
              <div style={{ fontSize: '2rem' }}>🃏</div>
              <p className="empty-state-title">{t.noGamesFound}</p>
              <button
                type="button"
                className="empty-state-btn"
                onClick={() => {
                  setPlayerCount(0);
                  setActiveFilters([]);
                  setCategoryFilter('');
                }}
              >
                {t.showAll}
              </button>
            </div>
          ) : (
            visibleGames.map((game) => {
              const isFav =
                demoFavoriteOverride && demoFavoriteOverride.gameId === game.id
                  ? demoFavoriteOverride.active
                  : favorites.includes(game.id);

              return (
                <GameCard
                  key={game.id}
                  game={game}
                  lang={lang}
                  isFavorite={isFav}
                  isHighlighted={highlightedGameId === game.id}
                  isRollingFocus={rollingGameId === game.id}
                  onExpand={(g, rect) =>
                    setExpandedState({ gameId: g.id, rect })
                  }
                  onToggleFavorite={handleToggleFavorite}
                  onLogMatch={handlePlusAction}
                />
              );
            })
          )}
        </section>
      </main>

      {expandedGame && (
        <ExpandedGameCard
          game={expandedGame}
          sourceRect={expandedState?.rect ?? null}
          lang={lang}
          isFavorite={favorites.includes(expandedGame.id)}
          onClose={() => setExpandedState(null)}
          onToggleFavorite={handleToggleFavorite}
          onLogMatch={handlePlusAction}
          onOpenScorekeeper={(g) => setScorekeeperGame(g)}
          onOpenCheatSheet={(g, activeLang) =>
            setCheatSheetState({ game: g, lang: activeLang })
          }
          onEdit={(g) => setGameFormState({ open: true, editingGame: g })}
          onDelete={handleDeleteGame}
          onNotify={(msg) => showToast(msg)}
        />
      )}

      {cheatSheetState && (
        <CheatSheetModal
          game={cheatSheetState.game}
          initialLang={cheatSheetState.lang}
          onClose={() => setCheatSheetState(null)}
        />
      )}

      {pendingImportGame && (
        <div
          id="import-game-backdrop"
          className="modal-backdrop"
          style={{ zIndex: 170 }}
          onClick={handleCancelImportGame}
          role="dialog"
          aria-modal="true"
          aria-label={t.importGameTitle}
        >
          <div
            id="import-game-modal"
            className="modal-card compact"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h2 className="modal-title">
                <span>🃏</span>
                <span>{t.importGameTitle}</span>
              </h2>
              <button
                id="btn-close-import-modal"
                type="button"
                className="icon-btn"
                onClick={handleCancelImportGame}
                aria-label={t.close}
              >
                <X size={18} />
              </button>
            </div>

            <div className="modal-inner-box">
              <p className="rule-section-body" style={{ fontWeight: 700 }}>
                {t.importGameQuestion(
                  getLocalizedField(
                    pendingImportGame.nameHe,
                    pendingImportGame.nameEn,
                    lang
                  )
                )}
              </p>
              <p className="hint-text">
                {getLocalizedField(
                  pendingImportGame.playersNoteHe,
                  pendingImportGame.playersNoteEn,
                  lang
                )}{' '}
                ·{' '}
                {getLocalizedField(
                  pendingImportGame.durationHe,
                  pendingImportGame.durationEn,
                  lang
                )}
              </p>
              {(pendingImportGame.shortSummaryHe ||
                pendingImportGame.shortSummaryEn) && (
                <p className="hint-text">
                  {getLocalizedField(
                    pendingImportGame.shortSummaryHe,
                    pendingImportGame.shortSummaryEn,
                    lang
                  )}
                </p>
              )}
            </div>

            <div className="two-col">
              <button
                id="btn-cancel-import-game"
                type="button"
                className="secondary-btn"
                onClick={handleCancelImportGame}
              >
                {t.cancel}
              </button>
              <button
                id="btn-confirm-import-game"
                type="button"
                className="primary-btn"
                onClick={handleConfirmImportGame}
              >
                {t.importGameConfirm}
              </button>
            </div>
          </div>
        </div>
      )}

      {plusChooserGame && (
        <div
          id="plus-chooser-backdrop"
          className="modal-backdrop"
          style={{ zIndex: 130 }}
          onClick={() => setPlusChooserGame(null)}
          role="dialog"
          aria-modal="true"
          aria-label={t.chooserTitle}
        >
          <div
            className="modal-card compact"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h2 className="modal-title">
                <span>🃏</span>
                <span>
                  {getLocalizedField(
                    plusChooserGame.nameHe,
                    plusChooserGame.nameEn,
                    lang
                  )}
                </span>
              </h2>
              <button
                id="btn-close-plus-chooser"
                type="button"
                className="icon-btn"
                onClick={() => setPlusChooserGame(null)}
                aria-label={t.close}
              >
                <X size={18} />
              </button>
            </div>

            <div className="modal-inner-box">
              <span className="field-label">{t.chooserTitle}</span>

              <button
                id="btn-choose-scorekeeper"
                type="button"
                className="chooser-option-btn accent"
                onClick={() => {
                  const target = plusChooserGame;
                  setPlusChooserGame(null);
                  setScorekeeperGame(target);
                }}
              >
                <Calculator size={20} strokeWidth={2.2} />
                <div className="chooser-option-text">
                  <span className="chooser-option-title">
                    {t.openScorekeeper}
                  </span>
                  <span className="chooser-option-sub">
                    {t.chooserScorekeeperSub}
                  </span>
                </div>
              </button>

              <button
                id="btn-choose-log-match"
                type="button"
                className="chooser-option-btn"
                onClick={() => {
                  const target = plusChooserGame;
                  setPlusChooserGame(null);
                  setMatchLogGame(target);
                }}
              >
                <Trophy size={20} strokeWidth={2.2} />
                <div className="chooser-option-text">
                  <span className="chooser-option-title">{t.logMatchTitle}</span>
                  <span className="chooser-option-sub">
                    {t.chooserLogMatchSub}
                  </span>
                </div>
              </button>
            </div>
          </div>
        </div>
      )}

      {scorekeeperGame && (
        <ScorekeeperModal
          game={scorekeeperGame}
          lang={lang}
          knownPlayers={players}
          onClose={() => setScorekeeperGame(null)}
          onFinishAndLog={handleSaveMatch}
        />
      )}

      {settingsOpen && (
        <SettingsModal
          lang={lang}
          theme={theme}
          activePaletteId={activePaletteId}
          onChangeLang={setLang}
          onChangeTheme={setTheme}
          onChangePalette={handleChangePalette}
          onReplayTutorial={() => {
            setSettingsOpen(false);
            setPlayerCount(0);
            setActiveFilters([]);
            setCategoryFilter('');
            window.scrollTo({ top: 0, behavior: 'smooth' });
            window.setTimeout(() => setShowTour(true), 220);
          }}
          onExportJson={handleExportJson}
          onImportJson={handleImportJson}
          onClose={() => setSettingsOpen(false)}
        />
      )}

      {gameFormState.open && (
        <GameFormModal
          lang={lang}
          initialGame={gameFormState.editingGame}
          onClose={() =>
            setGameFormState({ open: false, editingGame: null })
          }
          onSave={handleSaveGame}
        />
      )}

      {matchLogGame && (
        <MatchLogModal
          game={matchLogGame}
          lang={lang}
          knownPlayers={players}
          onClose={() => setMatchLogGame(null)}
          onSaveMatch={handleSaveMatch}
        />
      )}

      {statsOpen && (
        <StatsModal
          lang={lang}
          games={games}
          matches={matches}
          onDeleteMatch={handleDeleteMatch}
          onClose={() => setStatsOpen(false)}
        />
      )}

      {/* Personal Easter Egg: Tap logo -> expands cleanly with "אני אוהבת אותך❤️" */}
      {logoLoveOpen && (
        <div
          id="logo-love-overlay"
          className="logo-love-backdrop"
          onClick={() => setLogoLoveOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label={t.logoLoveMessage}
        >
          <div className="logo-love-content">
            <div className="logo-love-frame">
              <img src={logoImg} alt="King of My Heart" />
            </div>
            <p className="logo-love-text">{t.logoLoveMessage}</p>
          </div>
        </div>
      )}

      {toast && (
        <div
          id="app-toast"
          className={`toast ${toast.celebratory ? 'celebratory' : ''}`}
          role="status"
          aria-live="polite"
        >
          {toast.msg}
        </div>
      )}
    </>
  );
}

export default App;
