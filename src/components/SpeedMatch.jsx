import { useEffect, useMemo, useState } from 'react';
import { Flame, RotateCw, Timer, Trophy } from 'lucide-react';
import { PHRASES } from '../data/phrases';
import { playSfx, speakEnglish } from '../utils/audio';

const MATCH_TIERS = [
  { id: 'super', label: '🔥 超級必考' },
  { id: 'high', label: '⭐ 高頻常考' },
  { id: 'mid', label: '📘 中頻實戰' },
  { id: 'essential', label: '🎯 完勝補遺' },
  { id: 'all', label: '🎲 全部隨機' },
];

function shuffle(arr) {
  const c = [...arr];
  for (let i = c.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [c[i], c[j]] = [c[j], c[i]];
  }
  return c;
}

export default function SpeedMatch({ progress, onMatchComplete }) {
  const [tier, setTier] = useState('super');
  const [tiles, setTiles] = useState([]);
  const [selected, setSelected] = useState(null);
  const [matchedIds, setMatchedIds] = useState([]);
  const [mismatchUids, setMismatchUids] = useState([]);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const [combo, setCombo] = useState(0);
  const [mistakes, setMistakes] = useState(0);

  const pool = useMemo(() => {
    if (tier === 'all') return PHRASES;
    return PHRASES.filter((p) => p.tier === tier);
  }, [tier]);

  const startNewBoard = (selectedTier = tier) => {
    const source = selectedTier === 'all' ? PHRASES : PHRASES.filter((p) => p.tier === selectedTier);
    const picked = shuffle(source).slice(0, 6);
    const cards = [];
    picked.forEach((p) => {
      cards.push({ uid: `en-${p.id}`, phraseId: p.id, kind: 'en', text: p.phrase });
      cards.push({ uid: `zh-${p.id}`, phraseId: p.id, kind: 'zh', text: p.meaning });
    });
    setTiles(shuffle(cards));
    setSelected(null);
    setMatchedIds([]);
    setMismatchUids([]);
    setElapsedMs(0);
    setRunning(false);
    setFinished(false);
    setCombo(0);
    setMistakes(0);
  };

  useEffect(() => {
    startNewBoard(tier);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tier]);

  useEffect(() => {
    if (!running || finished) return;
    const start = Date.now() - elapsedMs;
    const id = setInterval(() => {
      setElapsedMs(Date.now() - start);
    }, 100);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, finished]);

  const handleTileClick = (tile) => {
    if (finished || matchedIds.includes(tile.phraseId) || mismatchUids.length > 0) return;
    if (!running) setRunning(true);

    if (tile.kind === 'en') {
      speakEnglish(tile.text, 0.98);
    }

    if (!selected) {
      setSelected(tile);
      return;
    }

    if (selected.uid === tile.uid) {
      setSelected(null);
      return;
    }

    // Same kind -> switch selection
    if (selected.kind === tile.kind) {
      setSelected(tile);
      return;
    }

    // Check match!
    if (selected.phraseId === tile.phraseId) {
      const nextMatched = [...matchedIds, tile.phraseId];
      const nextCombo = combo + 1;
      setMatchedIds(nextMatched);
      setCombo(nextCombo);
      setSelected(null);
      playSfx(nextCombo >= 3 ? 'combo' : 'correct', progress.soundEnabled);

      if (nextMatched.length === 6) {
        setRunning(false);
        setFinished(true);
        const seconds = Number((elapsedMs / 1000).toFixed(1));
        playSfx('fanfare', progress.soundEnabled);
        onMatchComplete(seconds, nextMatched);
      }
    } else {
      setCombo(0);
      setMistakes((m) => m + 1);
      setMismatchUids([selected.uid, tile.uid]);
      playSfx('wrong', progress.soundEnabled);
      setTimeout(() => {
        setMismatchUids([]);
        setSelected(null);
      }, 420);
    }
  };

  const secDisplay = (elapsedMs / 1000).toFixed(1);

  return (
    <section aria-label="極速配對遊戲">
      <div className="page-header">
        <div>
          <h1 className="page-title">極速閃電配對</h1>
          <p className="page-subtitle">點擊英文片語與對應的中文意思進行消除！點英文卡會自動發音，挑戰最快紀錄！</p>
        </div>
        <button id="reset-match-btn" type="button" className="btn btn-white btn-sm" onClick={() => startNewBoard(tier)}>
          <RotateCw size={15} />
          換一組題目
        </button>
      </div>

      <div className="chip-row">
        {MATCH_TIERS.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`filter-chip ${tier === t.id ? 'active' : ''}`}
            onClick={() => setTier(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="card" style={{ marginBottom: 16, padding: '14px 18px', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 900, fontSize: 18 }} className="tabular">
            <Timer size={20} color="var(--sky)" />
            <span>{secDisplay} 秒</span>
          </div>
          <div style={{ fontWeight: 800, fontSize: 14, color: 'var(--ink-secondary)' }} className="tabular">
            已完成：{matchedIds.length} / 6 組
          </div>
          {combo >= 2 && (
            <span className="combo-badge tabular">
              <Flame size={14} fill="currentColor" />
              {combo} 連消！
            </span>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 800, fontSize: 13, color: '#9A6700' }} className="tabular">
          <Trophy size={16} />
          <span>
            個人最佳：{progress.bestMatchTimeSec !== null ? `${progress.bestMatchTimeSec} 秒` : '尚未創紀錄'}
          </span>
        </div>
      </div>

      {finished ? (
        <div className="card" style={{ textAlign: 'center', padding: '40px 24px' }}>
          <div style={{ fontSize: 52, marginBottom: 8 }}>⚡</div>
          <h2 style={{ margin: '0 0 8px', fontSize: 26, fontFamily: 'var(--font-display)' }}>
            全數消除！耗時 {secDisplay} 秒
          </h2>
          <p style={{ margin: '0 0 22px', color: 'var(--ink-secondary)', fontWeight: 700 }}>
            失誤 {mistakes} 次 · 獲得 <strong style={{ color: 'var(--emerald-dark)' }}>+45 XP</strong>！
            {Number(secDisplay) <= 30 && ' 恭喜達成 30 秒內閃電配對！'}
          </p>
          <button type="button" className="btn btn-coral" onClick={() => startNewBoard(tier)}>
            <RotateCw size={16} />
            再挑戰一局！
          </button>
        </div>
      ) : (
        <div className="match-grid">
          {tiles.map((tile) => {
            const isMatched = matchedIds.includes(tile.phraseId);
            const isSelected = selected?.uid === tile.uid;
            const isMismatch = mismatchUids.includes(tile.uid);
            return (
              <button
                key={tile.uid}
                type="button"
                className={`match-tile ${tile.kind} ${isSelected ? 'selected' : ''} ${isMatched ? 'matched' : ''} ${isMismatch ? 'mismatch' : ''}`}
                disabled={isMatched}
                onClick={() => handleTileClick(tile)}
              >
                {tile.text}
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
