import { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Lightbulb,
  RotateCw,
  Shuffle,
  Turtle,
  Volume2,
} from 'lucide-react';
import { PHRASES, TIER_META, splitSentenceByPhrase } from '../data/phrases';
import { playSfx, speakEnglish } from '../utils/audio';

const FILTERS = [
  { id: 'super', label: '🔥 超級必考 (5–8次)' },
  { id: 'high', label: '⭐ 高頻常考 (3–4次)' },
  { id: 'mid', label: '📘 中頻實戰 (2次)' },
  { id: 'essential', label: '🎯 完勝補遺 (1次)' },
  { id: 'due', label: '⏰ 今日待複習' },
  { id: 'wrong', label: '🚑 錯題急救箱' },
  { id: 'all', label: '📚 全部 123 題' },
];

export default function FlashcardDeck({ progress, onRatePhrase, onStartQuizWithFilter }) {
  const [filter, setFilter] = useState('super');
  const [shuffled, setShuffled] = useState(false);
  const [deckIds, setDeckIds] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [sessionDone, setSessionDone] = useState(false);
  const [sessionCount, setSessionCount] = useState(0);

  const filteredList = useMemo(() => {
    const now = Date.now();
    if (filter === 'all') return PHRASES;
    if (filter === 'wrong') {
      return PHRASES.filter((p) => progress.mastery[p.id]?.inWrongBank);
    }
    if (filter === 'due') {
      return PHRASES.filter((p) => {
        const m = progress.mastery[p.id];
        return !m || m.nextReview <= now;
      });
    }
    return PHRASES.filter((p) => p.tier === filter);
  }, [filter, progress.mastery]);

  // Rebuild deck when filter or shuffle mode changes
  useEffect(() => {
    const ids = filteredList.map((p) => p.id);
    if (shuffled) {
      for (let i = ids.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [ids[i], ids[j]] = [ids[j], ids[i]];
      }
    }
    setDeckIds(ids);
    setCurrentIndex(0);
    setFlipped(false);
    setSessionDone(false);
    setSessionCount(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter, shuffled]);

  const currentPhrase = useMemo(() => {
    if (!deckIds.length) return null;
    const id = deckIds[Math.min(currentIndex, deckIds.length - 1)];
    return PHRASES.find((p) => p.id === id) || null;
  }, [deckIds, currentIndex]);

  const handleFlip = () => {
    playSfx('flip', progress.soundEnabled);
    setFlipped((f) => !f);
  };

  const handleRate = (outcome) => {
    if (!currentPhrase) return;
    onRatePhrase(currentPhrase.id, outcome);

    if (outcome === 'good') {
      playSfx('correct', progress.soundEnabled);
    } else if (outcome === 'again') {
      playSfx('wrong', progress.soundEnabled);
    } else {
      playSfx('flip', progress.soundEnabled);
    }

    // If "again", push this card 2 slots later in the current session so student retries it!
    let nextDeck = [...deckIds];
    if (outcome === 'again' && nextDeck.length > 1) {
      const insertAt = Math.min(currentIndex + 3, nextDeck.length);
      nextDeck.splice(insertAt, 0, currentPhrase.id);
      setDeckIds(nextDeck);
    }

    setSessionCount((c) => c + 1);
    setFlipped(false);

    if (currentIndex + 1 >= nextDeck.length) {
      playSfx('fanfare', progress.soundEnabled);
      setSessionDone(true);
    } else {
      setCurrentIndex((idx) => idx + 1);
    }
  };

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (!currentPhrase || sessionDone) return;
      if (e.code === 'Space') {
        e.preventDefault();
        handleFlip();
      } else if (e.key === 's' || e.key === 'S') {
        speakEnglish(currentPhrase.phrase, 0.95);
      } else if (flipped && e.key === '1') {
        handleRate('again');
      } else if (flipped && e.key === '2') {
        handleRate('hard');
      } else if (flipped && e.key === '3') {
        handleRate('good');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const getFilterCount = (id) => {
    const now = Date.now();
    if (id === 'all') return PHRASES.length;
    if (id === 'wrong') return PHRASES.filter((p) => progress.mastery[p.id]?.inWrongBank).length;
    if (id === 'due') return PHRASES.filter((p) => !progress.mastery[p.id] || progress.mastery[p.id].nextReview <= now).length;
    return PHRASES.filter((p) => p.tier === id).length;
  };

  const progressPct = deckIds.length ? Math.round(((currentIndex + (sessionDone ? 1 : 0)) / deckIds.length) * 100) : 0;

  return (
    <section aria-label="記憶卡片學習區">
      <div className="page-header">
        <div>
          <h1 className="page-title">記憶閃卡教室</h1>
          <p className="page-subtitle">點擊卡片翻面看「歷屆會考原題例句」與記憶口訣，標記熟練度自動排程複習！</p>
        </div>
        <button
          id="shuffle-deck-btn"
          type="button"
          className={`btn btn-sm ${shuffled ? 'btn-sky' : 'btn-white'}`}
          onClick={() => setShuffled((s) => !s)}
        >
          <Shuffle size={15} />
          <span>{shuffled ? '已隨機打亂' : '依高頻排序'}</span>
        </button>
      </div>

      <div className="chip-row">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            id={`filter-chip-${f.id}`}
            type="button"
            className={`filter-chip ${filter === f.id ? 'active' : ''}`}
            onClick={() => setFilter(f.id)}
          >
            <span>{f.label}</span>
            <span className="chip-count tabular">{getFilterCount(f.id)}</span>
          </button>
        ))}
      </div>

      {!deckIds.length ? (
        <div className="card" style={{ textAlign: 'center', padding: '44px 24px' }}>
          <div style={{ fontSize: 44, marginBottom: 8 }}>🎉</div>
          <h2 style={{ margin: '0 0 8px', fontSize: 22 }}>太棒了！這個分類目前清空囉！</h2>
          <p style={{ margin: '0 0 20px', color: 'var(--ink-secondary)', fontWeight: 600 }}>
            {filter === 'wrong'
              ? '錯題急救箱是空的，代表你把錯題都清光光了！'
              : '今日待複習的片語都完成了，去闖關測驗拿更多 XP 吧！'}
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-coral" onClick={() => onStartQuizWithFilter('super')}>
              前往闖關測驗
            </button>
            <button type="button" className="btn btn-white" onClick={() => setFilter('all')}>
              瀏覽全部 123 題
            </button>
          </div>
        </div>
      ) : sessionDone ? (
        <div className="card" style={{ textAlign: 'center', padding: '44px 24px', maxWidth: 640, margin: '0 auto' }}>
          <div style={{ fontSize: 52, marginBottom: 8 }}>🏆</div>
          <h2 style={{ margin: '0 0 8px', fontSize: 24 }}>本輪閃卡特訓完成！</h2>
          <p style={{ margin: '0 0 22px', color: 'var(--ink-secondary)', fontWeight: 700 }}>
            你剛剛複習了 <strong style={{ color: 'var(--coral)' }}>{sessionCount}</strong> 張卡片！趁記憶最新鮮，馬上來測驗檢驗成果吧！
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-coral"
              onClick={() => onStartQuizWithFilter(filter === 'due' ? 'all' : filter)}
            >
              🎮 馬上測驗這組片語
            </button>
            <button
              type="button"
              className="btn btn-white"
              onClick={() => {
                setCurrentIndex(0);
                setFlipped(false);
                setSessionDone(false);
                setSessionCount(0);
              }}
            >
              <RotateCw size={16} />
              再複習一次
            </button>
          </div>
        </div>
      ) : (
        currentPhrase && (
          <>
            <div style={{ maxWidth: 640, margin: '0 auto 14px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 800, color: 'var(--ink-secondary)', marginBottom: 6 }}>
                <span>進度</span>
                <span className="tabular">
                  {currentIndex + 1} / {deckIds.length}
                </span>
              </div>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${progressPct}%` }} />
              </div>
            </div>

            <div className="flashcard-stage">
              <div
                id="active-flashcard"
                className={`flashcard-inner ${flipped ? 'flipped' : ''}`}
                onClick={handleFlip}
                role="button"
                tabIndex={0}
                aria-label="點擊翻轉片語卡片"
              >
                {/* FRONT FACE */}
                <div className="flashcard-face">
                  <div className="card-meta-row">
                    <span className={`badge-pill badge-${currentPhrase.tier}`}>
                      {TIER_META[currentPhrase.tier].emoji} 會考出現 {currentPhrase.count} 次
                    </span>
                    <span style={{ fontSize: 13, fontWeight: 800, color: 'var(--ink-muted)' }} className="tabular">
                      #{String(currentPhrase.id).padStart(3, '0')} / 123
                    </span>
                  </div>

                  <div className="phrase-hero">
                    <h2 className="phrase-text">{currentPhrase.phrase}</h2>
                    <div className="years-row">
                      {currentPhrase.years.map((y) => (
                        <span key={y} className="year-tag tabular">
                          {y}年
                        </span>
                      ))}
                    </div>

                    <div className="audio-controls" onClick={(e) => e.stopPropagation()}>
                      <button
                        id="speak-phrase-btn"
                        type="button"
                        className="btn btn-sky btn-sm"
                        onClick={() => speakEnglish(currentPhrase.phrase, 0.95)}
                      >
                        <Volume2 size={16} />
                        朗讀發音
                      </button>
                      <button
                        id="speak-slow-btn"
                        type="button"
                        className="btn btn-white btn-sm"
                        onClick={() => speakEnglish(currentPhrase.phrase, 0.7)}
                      >
                        <Turtle size={16} />
                        慢速
                      </button>
                    </div>
                  </div>

                  <div style={{ textAlign: 'center', fontSize: 13, fontWeight: 800, color: 'var(--ink-muted)' }}>
                    👆 點擊卡片或按空白鍵翻面看中文與會考原句
                  </div>
                </div>

                {/* BACK FACE */}
                <div className="flashcard-face flashcard-back">
                  <div className="card-meta-row">
                    <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 18, color: 'var(--ink)' }}>
                      {currentPhrase.phrase}
                    </span>
                    <button
                      type="button"
                      className="btn btn-white btn-sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        speakEnglish(currentPhrase.phrase, 0.95);
                      }}
                    >
                      <Volume2 size={15} />
                      聽片語
                    </button>
                  </div>

                  <div className="meaning-display">{currentPhrase.meaning}</div>

                  <div className="example-box" onClick={(e) => e.stopPropagation()}>
                    <div className="example-header">
                      <span>📝 歷屆會考原題例句 · {currentPhrase.exampleYear} 年</span>
                      <button
                        type="button"
                        className="btn btn-white btn-sm"
                        style={{ padding: '4px 10px', fontSize: 12 }}
                        onClick={() => speakEnglish(currentPhrase.example, 0.92)}
                      >
                        <Volume2 size={14} />
                        念整句
                      </button>
                    </div>
                    <p className="example-sentence">
                      {splitSentenceByPhrase(currentPhrase.example, currentPhrase.phrase).map((part, idx) =>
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

                  <div className="tip-box">
                    <Lightbulb size={18} style={{ flexShrink: 0, marginTop: 1 }} />
                    <span>{currentPhrase.tip}</span>
                  </div>
                </div>
              </div>
            </div>

            {flipped ? (
              <div className="srs-actions">
                <button
                  id="rate-again-btn"
                  type="button"
                  className="btn btn-berry"
                  style={{ flexDirection: 'column', gap: 2, padding: '12px 10px' }}
                  onClick={() => handleRate('again')}
                >
                  <span>😵 還不熟</span>
                  <span className="srs-btn-sub">稍後再考 + 收錯題</span>
                </button>
                <button
                  id="rate-hard-btn"
                  type="button"
                  className="btn btn-honey"
                  style={{ flexDirection: 'column', gap: 2, padding: '12px 10px' }}
                  onClick={() => handleRate('hard')}
                >
                  <span>🤔 有印象</span>
                  <span className="srs-btn-sub">+8 XP · 近期複習</span>
                </button>
                <button
                  id="rate-good-btn"
                  type="button"
                  className="btn btn-emerald"
                  style={{ flexDirection: 'column', gap: 2, padding: '12px 10px' }}
                  onClick={() => handleRate('good')}
                >
                  <span>🤩 秒記住了</span>
                  <span className="srs-btn-sub">+15 XP · 熟練度上升</span>
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', justifyContent: 'center', gap: 10, maxWidth: 640, margin: '0 auto 14px' }}>
                <button
                  type="button"
                  className="btn btn-white"
                  disabled={currentIndex === 0}
                  onClick={() => {
                    setCurrentIndex((i) => Math.max(0, i - 1));
                    setFlipped(false);
                  }}
                >
                  <ChevronLeft size={18} />
                  上一張
                </button>
                <button id="flip-card-btn" type="button" className="btn btn-coral" style={{ flex: 1 }} onClick={handleFlip}>
                  翻開看答案與會考例句
                </button>
                <button
                  type="button"
                  className="btn btn-white"
                  disabled={currentIndex >= deckIds.length - 1}
                  onClick={() => {
                    setCurrentIndex((i) => Math.min(deckIds.length - 1, i + 1));
                    setFlipped(false);
                  }}
                >
                  下一張
                  <ChevronRight size={18} />
                </button>
              </div>
            )}

            <div className="deck-footer">
              <span>快捷鍵：Space 翻面 · S 朗讀 · 1/2/3 評分</span>
              <span>熟練度：Lv.{progress.mastery[currentPhrase.id]?.box || 0} / 4</span>
            </div>
          </>
        )
      )}
    </section>
  );
}
