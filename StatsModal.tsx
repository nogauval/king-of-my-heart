import { useMemo, useState } from 'react';
import { BarChart3, Flame, Trash2, Trophy, X } from 'lucide-react';
import { getLocalizedField, UI_STRINGS } from '../i18n';
import type { Game, Language, MatchRecord } from '../types';

interface StatsModalProps {
  lang: Language;
  games: Game[];
  matches: MatchRecord[];
  onDeleteMatch: (matchId: string) => void;
  onClose: () => void;
}

const CHART_COLORS = [
  '#D4AF37',
  '#D6001C',
  '#3B82F6',
  '#10B981',
  '#F59E0B',
  '#EC4899',
  '#06B6D4',
  '#8B5CF6',
  '#84CC16',
];

export function StatsModal({
  lang,
  games,
  matches,
  onDeleteMatch,
  onClose,
}: StatsModalProps) {
  const t = UI_STRINGS[lang];
  const [selectedGameFilter, setSelectedGameFilter] = useState<string>('all');

  const gameMap = useMemo(() => {
    const map = new Map<string, Game>();
    games.forEach((g) => map.set(g.id, g));
    return map;
  }, [games]);

  const getGameName = (gameId: string) => {
    const g = gameMap.get(gameId);
    if (!g) return gameId;
    return getLocalizedField(g.nameHe, g.nameEn, lang);
  };

  // 1. Most Played Games (for Donut Chart)
  const gamePlayCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const m of matches) {
      counts.set(m.gameId, (counts.get(m.gameId) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .map(([gameId, count]) => ({
        gameId,
        name: getGameName(gameId),
        count,
      }))
      .sort((a, b) => b.count - a.count);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [matches, games, lang]);

  // 2. Top Winners (filtered by dropdown)
  const winnerStats = useMemo(() => {
    const filtered =
      selectedGameFilter === 'all'
        ? matches
        : matches.filter((m) => m.gameId === selectedGameFilter);
    const wins = new Map<string, number>();
    for (const m of filtered) {
      for (const w of m.winners) {
        wins.set(w, (wins.get(w) ?? 0) + 1);
      }
    }
    return Array.from(wins.entries())
      .map(([player, count]) => ({ player, count }))
      .sort((a, b) => b.count - a.count);
  }, [matches, selectedGameFilter]);

  // 3. Win Rate % & Most Active Player
  const playerPerformance = useMemo(() => {
    const played = new Map<string, number>();
    const won = new Map<string, number>();

    for (const m of matches) {
      for (const p of m.participants) {
        played.set(p, (played.get(p) ?? 0) + 1);
      }
      for (const w of m.winners) {
        won.set(w, (won.get(w) ?? 0) + 1);
      }
    }

    return Array.from(played.entries())
      .map(([player, totalPlayed]) => {
        const totalWins = won.get(player) ?? 0;
        const rate =
          totalPlayed > 0 ? Math.round((totalWins / totalPlayed) * 100) : 0;
        return { player, totalPlayed, totalWins, rate };
      })
      .sort((a, b) => b.rate - a.rate || b.totalWins - a.totalWins);
  }, [matches]);

  const mostActivePlayer = useMemo(() => {
    if (playerPerformance.length === 0) return null;
    return [...playerPerformance].sort(
      (a, b) => b.totalPlayed - a.totalPlayed
    )[0];
  }, [playerPerformance]);

  // 4. Longest Win Streak across chronological matches
  const longestStreak = useMemo(() => {
    const sorted = [...matches].sort(
      (a, b) => a.date.localeCompare(b.date) || a.createdAt - b.createdAt
    );
    const current = new Map<string, number>();
    let bestPlayer = '';
    let bestCount = 0;

    for (const m of sorted) {
      for (const p of m.participants) {
        if (m.winners.includes(p)) {
          const next = (current.get(p) ?? 0) + 1;
          current.set(p, next);
          if (next > bestCount) {
            bestCount = next;
            bestPlayer = p;
          }
        } else {
          current.set(p, 0);
        }
      }
    }
    return bestCount > 0 ? { player: bestPlayer, count: bestCount } : null;
  }, [matches]);

  // 5. Neglected Game (never played, or oldest last-played date)
  const neglectedGame = useMemo(() => {
    if (games.length === 0) return null;
    const lastPlayedMap = new Map<string, string>();
    for (const m of matches) {
      const prev = lastPlayedMap.get(m.gameId);
      if (!prev || m.date > prev) {
        lastPlayedMap.set(m.gameId, m.date);
      }
    }

    const neverPlayed = games.find((g) => !lastPlayedMap.has(g.id));
    if (neverPlayed) {
      return {
        name: getLocalizedField(neverPlayed.nameHe, neverPlayed.nameEn, lang),
        sub: t.neverPlayed,
      };
    }

    let oldestGame = games[0];
    let oldestDate = lastPlayedMap.get(games[0].id) ?? '';
    for (const g of games) {
      const d = lastPlayedMap.get(g.id) ?? '';
      if (d < oldestDate) {
        oldestDate = d;
        oldestGame = g;
      }
    }
    const diffDays = Math.max(
      0,
      Math.floor(
        (Date.now() - new Date(oldestDate).getTime()) / (1000 * 60 * 60 * 24)
      )
    );
    return {
      name: getLocalizedField(oldestGame.nameHe, oldestGame.nameEn, lang),
      sub: t.daysAgo(diffDays),
    };
  }, [games, matches, lang, t]);

  // Donut Chart geometry
  const totalPlays = matches.length;
  const donutSegments = useMemo(() => {
    if (totalPlays === 0) return [];
    const radius = 48;
    const circumference = 2 * Math.PI * radius;
    let accumulated = 0;

    return gamePlayCounts.map((item, idx) => {
      const fraction = item.count / totalPlays;
      const dash = fraction * circumference;
      const offset = -accumulated;
      accumulated += dash;
      return {
        ...item,
        color: CHART_COLORS[idx % CHART_COLORS.length],
        dash,
        circumference,
        offset,
      };
    });
  }, [gamePlayCounts, totalPlays]);

  const maxWins = winnerStats[0]?.count ?? 1;

  const recentMatches = useMemo(
    () =>
      [...matches]
        .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt)
        .slice(0, 12),
    [matches]
  );

  // Hidden Head-to-Head Noga vs Roy card (only appears once they've played together)
  const nogaVsRoy = useMemo(() => {
    const shared = matches.filter(
      (m) => m.participants.includes('נגה') && m.participants.includes('רוי')
    );
    if (shared.length === 0) return null;

    let nogaWins = 0;
    let royWins = 0;
    for (const m of shared) {
      if (m.winners.includes('נגה')) nogaWins += 1;
      if (m.winners.includes('רוי')) royWins += 1;
    }

    const crownHolder =
      nogaWins > royWins
        ? lang === 'he'
          ? 'נגה'
          : 'Noga'
        : royWins > nogaWins
        ? lang === 'he'
          ? 'רוי'
          : 'Roy'
        : null;

    return {
      total: shared.length,
      nogaWins,
      royWins,
      crownHolder,
    };
  }, [matches, lang]);

  return (
    <div
      id="stats-modal-backdrop"
      className="modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={t.statsTitle}
    >
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">
            <BarChart3
              size={20}
              strokeWidth={2.2}
              style={{ color: 'var(--gold)' }}
            />
            <span>{t.statsTitle}</span>
          </h2>
          <button
            id="btn-close-stats"
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label={t.close}
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          {matches.length === 0 ? (
            <div className="modal-inner-box" style={{ textAlign: 'center', padding: '28px 16px' }}>
              <Trophy
                size={34}
                style={{ color: 'var(--gold)', margin: '0 auto 6px' }}
              />
              <div className="empty-state-title">{t.noMatchesYet}</div>
              <p className="hint-text">{t.noMatchesSub}</p>
            </div>
          ) : (
            <>
              {/* Hidden Head-to-Head Rivalry Card — only appears once Noga & Roy play together */}
              {nogaVsRoy && (
                <div id="rivalry-noga-roy-card" className="rivalry-card">
                  <div className="rivalry-top">
                    <span className="rivalry-title">{t.rivalryTitle}</span>
                    <span className="rivalry-sub">
                      {t.rivalryShared(nogaVsRoy.total)}
                    </span>
                  </div>
                  <div className="rivalry-scores">
                    <div className="rivalry-side">
                      <span className="rivalry-name">
                        {lang === 'he' ? 'נגה' : 'Noga'}
                      </span>
                      <span className="rivalry-num">{nogaVsRoy.nogaWins}</span>
                    </div>
                    <span className="rivalry-vs">VS</span>
                    <div className="rivalry-side">
                      <span className="rivalry-name">
                        {lang === 'he' ? 'רוי' : 'Roy'}
                      </span>
                      <span className="rivalry-num">{nogaVsRoy.royWins}</span>
                    </div>
                  </div>
                  <div className="rivalry-footer">
                    {nogaVsRoy.crownHolder
                      ? t.rivalryCrown(nogaVsRoy.crownHolder)
                      : t.rivalryTie}
                  </div>
                </div>
              )}

              {/* Bonus KPI Grid */}
              <div className="stats-kpi-grid">
                <div className="kpi-card">
                  <span className="kpi-label">{t.totalMatches}</span>
                  <span className="kpi-value">{matches.length}</span>
                  <span className="kpi-sub">🃏</span>
                </div>

                <div className="kpi-card">
                  <span className="kpi-label">{t.mostActive}</span>
                  <span className="kpi-value">
                    {mostActivePlayer?.player ?? '—'}
                  </span>
                  <span className="kpi-sub">
                    {mostActivePlayer
                      ? t.playsCount(mostActivePlayer.totalPlayed)
                      : ''}
                  </span>
                </div>

                <div className="kpi-card">
                  <span className="kpi-label">{t.longestStreak}</span>
                  <span className="kpi-value">
                    {longestStreak ? longestStreak.player : '—'}
                  </span>
                  <span className="kpi-sub">
                    {longestStreak ? (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                        <Flame size={12} /> {longestStreak.count}
                      </span>
                    ) : (
                      ''
                    )}
                  </span>
                </div>

                <div className="kpi-card">
                  <span className="kpi-label">{t.neglectedGame}</span>
                  <span className="kpi-value">
                    {neglectedGame?.name ?? '—'}
                  </span>
                  <span className="kpi-sub">{neglectedGame?.sub ?? ''}</span>
                </div>
              </div>

              {/* Donut Chart: Favorite / Most Played Games */}
              <div className="modal-inner-box">
                <span className="field-label">{t.favoriteGamesChart}</span>
                <div className="donut-wrap">
                  <svg
                    className="donut-svg"
                    viewBox="0 0 120 120"
                    aria-label={t.favoriteGamesChart}
                  >
                    <circle
                      cx="60"
                      cy="60"
                      r="48"
                      fill="none"
                      stroke="var(--border-subtle)"
                      strokeWidth="14"
                    />
                    {donutSegments.map((seg) => (
                      <circle
                        key={seg.gameId}
                        cx="60"
                        cy="60"
                        r="48"
                        fill="none"
                        stroke={seg.color}
                        strokeWidth="14"
                        strokeDasharray={`${seg.dash} ${seg.circumference}`}
                        strokeDashoffset={seg.offset}
                        transform="rotate(-90 60 60)"
                      />
                    ))}
                    <text
                      x="60"
                      y="57"
                      textAnchor="middle"
                      fill="var(--text-primary)"
                      fontSize="20"
                      fontWeight="800"
                    >
                      {totalPlays}
                    </text>
                    <text
                      x="60"
                      y="73"
                      textAnchor="middle"
                      fill="var(--text-muted)"
                      fontSize="9.5"
                      fontWeight="600"
                    >
                      {t.totalMatches}
                    </text>
                  </svg>

                  <div className="donut-legend">
                    {donutSegments.slice(0, 6).map((seg) => (
                      <div key={seg.gameId} className="legend-row">
                        <div className="legend-left">
                          <span
                            className="legend-dot"
                            style={{ backgroundColor: seg.color }}
                          />
                          <span className="legend-name">{seg.name}</span>
                        </div>
                        <span className="legend-val">{seg.count}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Top Winners Bar Chart with Game Dropdown Filter */}
              <div className="modal-inner-box">
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8,
                  }}
                >
                  <span className="field-label">{t.topWinnersChart}</span>
                  <select
                    id="stats-game-filter"
                    className="select-input"
                    style={{ width: 'auto', padding: '5px 10px', fontSize: '0.8rem' }}
                    value={selectedGameFilter}
                    onChange={(e) => setSelectedGameFilter(e.target.value)}
                  >
                    <option value="all">{t.allGamesFilter}</option>
                    {games.map((g) => (
                      <option key={g.id} value={g.id}>
                        {getLocalizedField(g.nameHe, g.nameEn, lang)}
                      </option>
                    ))}
                  </select>
                </div>

                {winnerStats.length === 0 ? (
                  <p className="hint-text">{t.noMatchesYet}</p>
                ) : (
                  <div className="bar-list">
                    {winnerStats.map((item) => (
                      <div key={item.player} className="bar-row">
                        <div className="bar-row-top">
                          <span>{item.player}</span>
                          <span style={{ color: 'var(--gold)' }}>
                            {t.winsCount(item.count)}
                          </span>
                        </div>
                        <div className="bar-track">
                          <div
                            className="bar-fill"
                            style={{
                              width: `${Math.max(8, (item.count / maxWins) * 100)}%`,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Win Rate % */}
              <div className="modal-inner-box">
                <span className="field-label">{t.winRateTitle}</span>
                <div className="bar-list">
                  {playerPerformance.map((item) => (
                    <div key={item.player} className="bar-row">
                      <div className="bar-row-top">
                        <span>
                          {item.player}{' '}
                          <span className="hint-text">
                            ({item.totalWins}/{item.totalPlayed})
                          </span>
                        </span>
                        <span style={{ color: 'var(--red)' }}>{item.rate}%</span>
                      </div>
                      <div className="bar-track">
                        <div
                          className="bar-fill red"
                          style={{ width: `${Math.max(4, item.rate)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recent Matches */}
              <div className="modal-inner-box">
                <span className="field-label">{t.recentMatches}</span>
                {recentMatches.map((m) => (
                  <div key={m.id} className="match-history-row">
                    <div className="match-history-info">
                      <span className="match-history-game">
                        {getGameName(m.gameId)} · {m.date}
                      </span>
                      <span className="match-history-meta">
                        {m.loser
                          ? `${t.loserLabel}: ${m.loser} | ${t.winnerLabel}: ${m.winners.join(', ')}`
                          : `${t.winnerLabel}: ${m.winners.join(', ')}`}
                      </span>
                      {m.note && (
                        <span className="match-history-note">“{m.note}”</span>
                      )}
                    </div>
                    <button
                      type="button"
                      className="card-action-btn"
                      onClick={() => onDeleteMatch(m.id)}
                      aria-label={t.deleteMatch}
                      title={t.deleteMatch}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
