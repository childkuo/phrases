import { useMemo, useState } from 'react';
import { Search, Trash2, Volume2 } from 'lucide-react';
import { PHRASES, TIER_META, splitSentenceByPhrase } from '../data/phrases';
import { speakEnglish } from '../utils/audio';
import { getLevelInfo, getMasteryStats, getUnlockedBadges } from '../utils/storage';

export default function StatsAndBook({ progress, onResetProgress }) {
  const [query, setQuery] = useState('');
  const [tierFilter, setTierFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const stats = useMemo(() => getMasteryStats(progress, PHRASES), [progress]);
  const levelInfo = useMemo(() => getLevelInfo(progress.xp), [progress.xp]);
  const badges = useMemo(() => getUnlockedBadges(progress, PHRASES), [progress]);

  const tierBreakdown = useMemo(() => {
    return ['super', 'high', 'mid', 'essential'].map((tierKey) => {
      const items = PHRASES.filter((p) => p.tier === tierKey);
      const mastered = items.filter((p) => (progress.mastery[p.id]?.box || 0) >= 2).length;
      return {
        key: tierKey,
        meta: TIER_META[tierKey],
        total: items.length,
        mastered,
        pct: Math.round((mastered / items.length) * 100),
      };
    });
  }, [progress.mastery]);

  const filteredPhrases = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PHRASES.filter((p) => {
      if (tierFilter !== 'all' && p.tier !== tierFilter) return false;
      const m = progress.mastery[p.id];
      if (statusFilter === 'mastered' && (!m || m.box < 2)) return false;
      if (statusFilter === 'wrong' && !m?.inWrongBank) return false;
      if (statusFilter === 'unseen' && m) return false;
      if (!q) return true;
      return (
        p.phrase.toLowerCase().includes(q) ||
        p.meaning.toLowerCase().includes(q) ||
        p.example.toLowerCase().includes(q)
      );
    });
  }, [query, tierFilter, statusFilter, progress.mastery]);

  const getStatusBadge = (phraseId) => {
    const m = progress.mastery[phraseId];
    if (!m) return { cls: 'unseen', label: '尚未學習' };
    if (m.inWrongBank) return { cls: 'wrong', label: '錯題待加強' };
    if (m.box >= 2) return { cls: 'mastered', label: `已掌握 Lv.${m.box}` };
    return { cls: 'learning', label: '學習中' };
  };

  return (
    <section aria-label="學習戰績與 123 片語圖鑑">
      <div className="page-header">
        <div>
          <h1 className="page-title">戰績與 123 片語圖鑑</h1>
          <p className="page-subtitle">
            Lv.{levelInfo.level} {levelInfo.title} · 距離下一級還差 {levelInfo.xpPerLevel - levelInfo.currentLevelXp} XP
          </p>
        </div>
        <button
          type="button"
          className="btn btn-white btn-sm"
          onClick={() => {
            if (window.confirm('確定要重置所有學習紀錄與 XP 嗎？')) {
              onResetProgress();
            }
          }}
        >
          <Trash2 size={14} />
          重置紀錄
        </button>
      </div>

      {/* Top KPI Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">已熟練掌握</div>
          <div className="stat-value tabular" style={{ color: 'var(--emerald-dark)' }}>
            {stats.mastered} <span style={{ fontSize: 15, color: 'var(--ink-muted)' }}>/ 123</span>
          </div>
          <div className="stat-label">{stats.masteryPct}% 制霸進度</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">累積練習次數</div>
          <div className="stat-value tabular" style={{ color: 'var(--sky-dark)' }}>{progress.totalReviews}</div>
          <div className="stat-label">完成 {progress.quizzesCompleted} 場測驗</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">最高測驗連擊</div>
          <div className="stat-value tabular" style={{ color: 'var(--coral)' }}>{progress.bestCombo}x</div>
          <div className="stat-label">連續學習 {progress.streakDays} 天</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">錯題急救箱</div>
          <div className="stat-value tabular" style={{ color: 'var(--berry)' }}>{stats.wrongBankCount}</div>
          <div className="stat-label">答對即可移出</div>
        </div>
      </div>

      {/* Tier Progress */}
      <div className="card" style={{ marginBottom: 20 }}>
        <h2 style={{ margin: '0 0 14px', fontSize: 17, fontWeight: 900 }}>📊 會考出現頻率分級掌握度</h2>
        <div style={{ display: 'grid', gap: 12 }}>
          {tierBreakdown.map((t) => (
            <div key={t.key}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 800, marginBottom: 5 }}>
                <span>
                  {t.meta.emoji} {t.meta.label}
                </span>
                <span className="tabular" style={{ color: 'var(--ink-secondary)' }}>
                  {t.mastered} / {t.total} ({t.pct}%)
                </span>
              </div>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${t.pct}%`, background: t.meta.color }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Achievement Badges */}
      <div className="card" style={{ marginBottom: 24 }}>
        <h2 style={{ margin: '0 0 14px', fontSize: 17, fontWeight: 900 }}>🏅 成就徽章</h2>
        <div className="badges-grid">
          {badges.map((b) => (
            <div key={b.id} className={`badge-item ${b.unlocked ? 'unlocked' : ''}`}>
              <div style={{ fontSize: 28 }}>{b.icon}</div>
              <div>
                <div style={{ fontWeight: 900, fontSize: 14, color: 'var(--ink)' }}>{b.title}</div>
                <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--ink-secondary)' }}>{b.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Searchable 123 Phrasebook */}
      <div className="card">
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 14 }}>
          <h2 style={{ margin: 0, fontSize: 18, fontWeight: 900 }}>📖 108–115 年會考 123 片語總表</h2>
          <span className="tabular" style={{ fontSize: 13, fontWeight: 800, color: 'var(--ink-muted)' }}>
            顯示 {filteredPhrases.length} / 123 個片語
          </span>
        </div>

        <div className="search-bar">
          <Search size={18} color="var(--ink-muted)" />
          <input
            id="phrasebook-search"
            type="text"
            placeholder="搜尋英文片語、中文意思或例句關鍵字..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <div className="chip-row" style={{ marginBottom: 12 }}>
          {['all', 'super', 'high', 'mid', 'essential'].map((tk) => (
            <button
              key={tk}
              type="button"
              className={`filter-chip ${tierFilter === tk ? 'active' : ''}`}
              onClick={() => setTierFilter(tk)}
            >
              {TIER_META[tk].emoji} {TIER_META[tk].short}
            </button>
          ))}
          <button
            type="button"
            className={`filter-chip ${statusFilter === 'wrong' ? 'active' : ''}`}
            onClick={() => setStatusFilter((s) => (s === 'wrong' ? 'all' : 'wrong'))}
          >
            🚑 只看錯題
          </button>
          <button
            type="button"
            className={`filter-chip ${statusFilter === 'mastered' ? 'active' : ''}`}
            onClick={() => setStatusFilter((s) => (s === 'mastered' ? 'all' : 'mastered'))}
          >
            ✅ 只看已掌握
          </button>
        </div>

        <div className="phrase-list">
          {filteredPhrases.map((p) => {
            const st = getStatusBadge(p.id);
            return (
              <div key={p.id} className="phrase-row">
                <div className="phrase-row-top">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                    <span className="tabular" style={{ fontSize: 12, fontWeight: 900, color: 'var(--ink-muted)' }}>
                      #{String(p.id).padStart(3, '0')}
                    </span>
                    <strong style={{ fontFamily: 'var(--font-display)', fontSize: 19, color: 'var(--ink)' }}>
                      {p.phrase}
                    </strong>
                    <span style={{ fontWeight: 800, color: 'var(--coral-dark)', fontSize: 15 }}>{p.meaning}</span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span className={`badge-pill badge-${p.tier} tabular`}>{p.count}次</span>
                    <span className={`mastery-dot ${st.cls}`}>{st.label}</span>
                    <button
                      type="button"
                      className="btn btn-white btn-sm"
                      style={{ padding: '6px 10px' }}
                      onClick={() => speakEnglish(p.phrase)}
                      aria-label={`朗讀 ${p.phrase}`}
                    >
                      <Volume2 size={15} />
                    </button>
                  </div>
                </div>

                <p style={{ margin: 0, fontSize: 14, color: 'var(--ink-secondary)', fontWeight: 600 }}>
                  <span className="tabular" style={{ fontWeight: 800, color: 'var(--ink-muted)', marginRight: 6 }}>
                    [{p.exampleYear}年會考]
                  </span>
                  {splitSentenceByPhrase(p.example, p.phrase).map((part, idx) =>
                    part.isHighlight ? (
                      <span key={idx} className="phrase-highlight">
                        {part.text}
                      </span>
                    ) : (
                      <span key={idx}>{part.text}</span>
                    )
                  )}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
