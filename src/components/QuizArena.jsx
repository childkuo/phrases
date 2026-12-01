import { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Flame, RotateCcw, Volume2, XCircle } from 'lucide-react';
import { PHRASES, splitSentenceByPhrase } from '../data/phrases';
import { playSfx, speakEnglish } from '../utils/audio';

const QUIZ_MODES = [
  { id: 'mixed', icon: '🎲', title: '綜合大亂鬥', desc: '4 種題型隨機出題，記憶最全面！' },
  { id: 'cloze', icon: '📝', title: '會考原句克漏字', desc: '真實歷屆考句挖空，實戰感 100%！' },
  { id: 'en2zh', icon: '🔤', title: '看英選中', desc: '聽發音＋看片語，快速選出中文意思' },
  { id: 'zh2en', icon: '🎯', title: '看中選英', desc: '看中文意思，秒速反推正確英文片語' },
  { id: 'tiles', icon: '🧩', title: '字塊拼組挑戰', desc: '點擊英文單字積木，拼出完整片語！' },
];

const SCOPES = [
  { id: 'super', label: '🔥 超級必考 (10)' },
  { id: 'high', label: '⭐ 高頻常考 (25)' },
  { id: 'mid', label: '📘 中頻實戰 (43)' },
  { id: 'essential', label: '🎯 完勝補遺 (45)' },
  { id: 'wrong', label: '🚑 錯題急救箱' },
  { id: 'all', label: '📚 全部 123 題' },
];

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildQuestion(item, mode) {
  const actualType =
    mode === 'mixed'
      ? ['en2zh', 'zh2en', 'cloze', 'tiles'][Math.floor(Math.random() * 4)]
      : mode;

  // Pick 3 distractors from all 123 phrases (preferring different meaning & phrase)
  const others = shuffleArray(PHRASES.filter((p) => p.id !== item.id && p.meaning !== item.meaning)).slice(0, 3);
  const options = shuffleArray([item, ...others]);

  let tiles = [];
  if (actualType === 'tiles') {
    const cleanWords = item.phrase.replace(/\.\.\./g, ' ... ').trim().split(/\s+/);
    // Add 1-2 decoy words to make it engaging
    const decoyPool = ['to', 'for', 'of', 'in', 'on', 'at', 'up', 'out', 'with', 'from', 'about'].filter(
      (w) => !cleanWords.includes(w)
    );
    const decoys = shuffleArray(decoyPool).slice(0, Math.min(2, 5 - cleanWords.length > 0 ? 2 : 1));
    tiles = shuffleArray([...cleanWords, ...decoys]).map((word, idx) => ({
      uid: `${item.id}-${idx}-${word}`,
      word,
    }));
  }

  return {
    item,
    type: actualType,
    options,
    tiles,
    expectedWords: item.phrase.replace(/\.\.\./g, ' ... ').trim().split(/\s+/),
  };
}

export default function QuizArena({
  progress,
  initialScope = 'super',
  onRecordAnswer,
  onQuizFinish,
}) {
  const [phase, setPhase] = useState('setup'); // setup | playing | result
  const [scope, setScope] = useState(initialScope);
  const [mode, setMode] = useState('mixed');
  const [questionCount, setQuestionCount] = useState(10);

  const [questions, setQuestions] = useState([]);
  const [qIndex, setQIndex] = useState(0);
  const [answered, setAnswered] = useState(null); // { isCorrect, selectedId }
  const [selectedTiles, setSelectedTiles] = useState([]);

  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongItems, setWrongItems] = useState([]);

  const pool = useMemo(() => {
    if (scope === 'all') return PHRASES;
    if (scope === 'wrong') return PHRASES.filter((p) => progress.mastery[p.id]?.inWrongBank);
    return PHRASES.filter((p) => p.tier === scope);
  }, [scope, progress.mastery]);

  const startQuiz = (customPool = null) => {
    const source = customPool || pool;
    if (!source.length) return;
    const picked = shuffleArray(source).slice(0, Math.min(questionCount, source.length));
    const built = picked.map((item) => buildQuestion(item, mode));
    setQuestions(built);
    setQIndex(0);
    setAnswered(null);
    setSelectedTiles([]);
    setCombo(0);
    setMaxCombo(0);
    setCorrectCount(0);
    setWrongItems([]);
    setPhase('playing');
  };

  const currentQ = questions[qIndex] || null;

  const submitChoice = (choiceId) => {
    if (answered || !currentQ) return;
    const isCorrect = choiceId === currentQ.item.id;
    finalizeAnswer(isCorrect, choiceId);
  };

  const submitTiles = () => {
    if (answered || !currentQ) return;
    const assembled = selectedTiles.map((t) => t.word).join(' ');
    const expected = currentQ.expectedWords.join(' ');
    const isCorrect = assembled.toLowerCase() === expected.toLowerCase();
    finalizeAnswer(isCorrect, assembled);
  };

  const finalizeAnswer = (isCorrect, selectedId) => {
    setAnswered({ isCorrect, selectedId });
    onRecordAnswer(currentQ.item.id, isCorrect ? 'good' : 'again');

    if (isCorrect) {
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      setMaxCombo((m) => Math.max(m, nextCombo));
      setCorrectCount((c) => c + 1);
      playSfx(nextCombo >= 3 ? 'combo' : 'correct', progress.soundEnabled);
    } else {
      setCombo(0);
      setWrongItems((prev) => [...prev, currentQ.item]);
      playSfx('wrong', progress.soundEnabled);
    }
  };

  const handleNext = () => {
    if (qIndex + 1 >= questions.length) {
      playSfx('fanfare', progress.soundEnabled);
      onQuizFinish(maxCombo);
      setPhase('result');
    } else {
      setQIndex((i) => i + 1);
      setAnswered(null);
      setSelectedTiles([]);
    }
  };

  const toggleTile = (tile) => {
    if (answered) return;
    const exists = selectedTiles.some((t) => t.uid === tile.uid);
    if (exists) {
      setSelectedTiles((prev) => prev.filter((t) => t.uid !== tile.uid));
    } else {
      setSelectedTiles((prev) => [...prev, tile]);
    }
  };

  // ===== SETUP SCREEN =====
  if (phase === 'setup') {
    const wrongTotal = PHRASES.filter((p) => progress.mastery[p.id]?.inWrongBank).length;

    return (
      <section aria-label="闖關測驗設定">
        <div className="page-header">
          <div>
            <h1 className="page-title">闖關測驗競技場</h1>
            <p className="page-subtitle">選擇範圍與題型，答對累積連擊拿 XP，答錯自動收進錯題本！</p>
          </div>
        </div>

        <div className="setup-grid">
          <div className="card">
            <h2 style={{ margin: '0 0 12px', fontSize: 17, fontWeight: 900 }}>1. 選擇挑戰題型</h2>
            <div className="mode-grid">
              {QUIZ_MODES.map((m) => (
                <button
                  key={m.id}
                  id={`quiz-mode-${m.id}`}
                  type="button"
                  className={`mode-card ${mode === m.id ? 'selected' : ''}`}
                  onClick={() => setMode(m.id)}
                >
                  <div style={{ fontSize: 24 }}>{m.icon}</div>
                  <div className="mode-card-title">{m.title}</div>
                  <div className="mode-card-desc">{m.desc}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 18 }}>
            <div>
              <h2 style={{ margin: '0 0 12px', fontSize: 17, fontWeight: 900 }}>2. 選擇出題範圍</h2>
              <div className="chip-row" style={{ marginBottom: 16 }}>
                {SCOPES.map((s) => (
                  <button
                    key={s.id}
                    id={`quiz-scope-${s.id}`}
                    type="button"
                    className={`filter-chip ${scope === s.id ? 'active' : ''}`}
                    onClick={() => setScope(s.id)}
                  >
                    <span>{s.label}</span>
                    {s.id === 'wrong' && <span className="chip-count tabular">{wrongTotal}</span>}
                  </button>
                ))}
              </div>

              <h2 style={{ margin: '0 0 10px', fontSize: 17, fontWeight: 900 }}>3. 題數</h2>
              <div className="chip-row" style={{ marginBottom: 0 }}>
                {[5, 10, 20].map((n) => (
                  <button
                    key={n}
                    type="button"
                    className={`filter-chip ${questionCount === n ? 'active' : ''}`}
                    onClick={() => setQuestionCount(n)}
                  >
                    {n} 題
                  </button>
                ))}
              </div>
            </div>

            <div>
              {pool.length === 0 ? (
                <div style={{ padding: 14, borderRadius: 14, background: 'var(--emerald-soft)', color: 'var(--emerald-dark)', fontWeight: 800, fontSize: 14, textAlign: 'center' }}>
                  🎉 錯題急救箱目前是空的！請先選擇其他範圍開始挑戰。
                </div>
              ) : (
                <button
                  id="start-quiz-btn"
                  type="button"
                  className="btn btn-coral"
                  style={{ width: '100%', padding: '15px 20px', fontSize: 17 }}
                  onClick={() => startQuiz()}
                >
                  🚀 開始挑戰（共 {Math.min(questionCount, pool.length)} 題）
                </button>
              )}
            </div>
          </div>
        </div>
      </section>
    );
  }

  // ===== RESULT SCREEN =====
  if (phase === 'result') {
    const accuracy = Math.round((correctCount / questions.length) * 100);
    return (
      <section className="card quiz-question-card" style={{ textAlign: 'center', padding: '32px 24px' }}>
        <div style={{ fontSize: 54, marginBottom: 6 }}>
          {accuracy >= 90 ? '🏆' : accuracy >= 70 ? '🎉' : '💪'}
        </div>
        <h1 className="page-title" style={{ marginBottom: 6 }}>
          {accuracy === 100 ? '完美通關！滿分太強啦！' : accuracy >= 70 ? '表現很棒！繼續保持！' : '完成挑戰！錯題多練一次就記住了！'}
        </h1>
        <p className="page-subtitle" style={{ marginBottom: 22 }}>
          答對 {correctCount} / {questions.length} 題 · 正確率 {accuracy}% · 最高連擊 {maxCombo} 🔥
        </p>

        <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: 22 }}>
          <div className="stat-card">
            <div className="stat-label">正確率</div>
            <div className="stat-value tabular" style={{ color: 'var(--emerald-dark)' }}>{accuracy}%</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">最高連擊</div>
            <div className="stat-value tabular" style={{ color: 'var(--coral)' }}>{maxCombo}x</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">獲得 XP</div>
            <div className="stat-value tabular" style={{ color: '#9A6700' }}>+{correctCount * 15 + wrongItems.length * 3}</div>
          </div>
        </div>

        {wrongItems.length > 0 && (
          <div style={{ textAlign: 'left', marginBottom: 22 }}>
            <h3 style={{ margin: '0 0 10px', fontSize: 15, fontWeight: 900, color: 'var(--berry-dark)' }}>
              🚑 本次錯題（已自動收入錯題急救箱）
            </h3>
            <div className="phrase-list">
              {wrongItems.map((item) => (
                <div key={item.id} className="phrase-row" style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div>
                    <strong style={{ fontFamily: 'var(--font-display)', fontSize: 17 }}>{item.phrase}</strong>
                    <span style={{ marginLeft: 10, color: 'var(--ink-secondary)', fontWeight: 700 }}>{item.meaning}</span>
                  </div>
                  <button
                    type="button"
                    className="btn btn-white btn-sm"
                    onClick={() => speakEnglish(item.phrase)}
                  >
                    <Volume2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
          {wrongItems.length > 0 && (
            <button
              id="retry-wrong-btn"
              type="button"
              className="btn btn-berry"
              onClick={() => startQuiz(wrongItems)}
            >
              <RotateCcw size={16} />
              一鍵重測這 {wrongItems.length} 題錯題
            </button>
          )}
          <button type="button" className="btn btn-coral" onClick={() => startQuiz()}>
            再來一局
          </button>
          <button type="button" className="btn btn-white" onClick={() => setPhase('setup')}>
            回設定頁
          </button>
        </div>
      </section>
    );
  }

  // ===== PLAYING SCREEN =====
  if (!currentQ) return null;
  const pct = Math.round(((qIndex + (answered ? 1 : 0)) / questions.length) * 100);
  const typeLabel =
    currentQ.type === 'cloze'
      ? '📝 會考原句克漏字'
      : currentQ.type === 'en2zh'
      ? '🔤 看英選中'
      : currentQ.type === 'zh2en'
      ? '🎯 看中選英'
      : '🧩 字塊拼組挑戰';

  return (
    <section className="quiz-question-card" aria-label="測驗作答中">
      <div className="quiz-hud">
        <button type="button" className="btn btn-white btn-sm" onClick={() => setPhase('setup')}>
          離開
        </button>
        <div style={{ flex: 1 }}>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${pct}%` }} />
          </div>
        </div>
        <span className="tabular" style={{ fontWeight: 900, fontSize: 14, color: 'var(--ink-secondary)' }}>
          {qIndex + 1} / {questions.length}
        </span>
        {combo >= 2 && (
          <span className="combo-badge tabular">
            <Flame size={14} fill="currentColor" />
            {combo} COMBO!
          </span>
        )}
      </div>

      <div className="card">
        <div className="card-meta-row" style={{ marginBottom: 14 }}>
          <span className="badge-pill badge-high">{typeLabel}</span>
          <span style={{ fontSize: 12, fontWeight: 800, color: 'var(--ink-muted)' }} className="tabular">
            會考出現 {currentQ.item.count} 次 · {currentQ.item.exampleYear}年原句
          </span>
        </div>

        {/* Question Prompt */}
        {currentQ.type === 'en2zh' && (
          <div style={{ textAlign: 'center', padding: '12px 0' }}>
            <h2 className="phrase-text" style={{ marginBottom: 10 }}>{currentQ.item.phrase}</h2>
            <button
              type="button"
              className="btn btn-sky btn-sm"
              onClick={() => speakEnglish(currentQ.item.phrase)}
            >
              <Volume2 size={15} />
              聽發音
            </button>
          </div>
        )}

        {currentQ.type === 'zh2en' && (
          <div style={{ textAlign: 'center', padding: '16px 0' }}>
            <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--ink-muted)', marginBottom: 6 }}>
              請選出對應的英文片語
            </div>
            <h2 style={{ margin: 0, fontSize: 'clamp(26px, 5vw, 34px)', fontWeight: 900, color: 'var(--ink)' }}>
              {currentQ.item.meaning}
            </h2>
          </div>
        )}

        {currentQ.type === 'cloze' && (
          <div className="example-box" style={{ marginBottom: 8 }}>
            <div className="example-header">
              <span>提示中文：{currentQ.item.meaning}</span>
              <button
                type="button"
                className="btn btn-white btn-sm"
                style={{ padding: '4px 10px', fontSize: 12 }}
                onClick={() => speakEnglish(currentQ.item.example, 0.9)}
              >
                <Volume2 size={14} />
                聽原句
              </button>
            </div>
            <p className="example-sentence" style={{ fontSize: 18 }}>
              {splitSentenceByPhrase(currentQ.item.example, currentQ.item.phrase).map((part, idx) =>
                part.isHighlight ? (
                  <span key={idx} className={`cloze-blank ${answered ? 'revealed' : ''}`}>
                    {answered ? part.text : '_______'}
                  </span>
                ) : (
                  <span key={idx}>{part.text}</span>
                )
              )}
            </p>
          </div>
        )}

        {currentQ.type === 'tiles' && (
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--ink-muted)', marginBottom: 4 }}>
              依序點擊下方單字積木，拼出這個片語！
            </div>
            <h2 style={{ margin: '4px 0 10px', fontSize: 28, fontWeight: 900, color: 'var(--coral-dark)' }}>
              {currentQ.item.meaning}
            </h2>
            <button
              type="button"
              className="btn btn-sky btn-sm"
              onClick={() => speakEnglish(currentQ.item.phrase, 0.85)}
            >
              <Volume2 size={15} />
              聽發音提示
            </button>

            <div className="tile-dropzone">
              {selectedTiles.length === 0 ? (
                <span style={{ color: 'var(--ink-muted)', fontWeight: 700, fontSize: 14 }}>
                  點選下方單字組裝片語...
                </span>
              ) : (
                selectedTiles.map((t) => (
                  <button
                    key={t.uid}
                    type="button"
                    className="word-tile selected-tile"
                    disabled={!!answered}
                    onClick={() => toggleTile(t)}
                  >
                    {t.word}
                  </button>
                ))
              )}
            </div>

            <div className="word-bank">
              {currentQ.tiles.map((t) => {
                const isPicked = selectedTiles.some((x) => x.uid === t.uid);
                return (
                  <button
                    key={t.uid}
                    type="button"
                    className="word-tile"
                    disabled={!!answered || isPicked}
                    style={{ opacity: isPicked ? 0.3 : 1 }}
                    onClick={() => toggleTile(t)}
                  >
                    {t.word}
                  </button>
                );
              })}
            </div>

            {!answered && (
              <div style={{ display: 'flex', justifyContent: 'center', gap: 10 }}>
                <button
                  type="button"
                  className="btn btn-white btn-sm"
                  disabled={selectedTiles.length === 0}
                  onClick={() => setSelectedTiles([])}
                >
                  清除重拼
                </button>
                <button
                  id="submit-tiles-btn"
                  type="button"
                  className="btn btn-coral"
                  disabled={selectedTiles.length === 0}
                  onClick={submitTiles}
                >
                  送出答案
                </button>
              </div>
            )}
          </div>
        )}

        {/* Multiple Choice Options */}
        {currentQ.type !== 'tiles' && (
          <div className="options-grid">
            {currentQ.options.map((opt, idx) => {
              const isCorrectOpt = opt.id === currentQ.item.id;
              const isSelected = answered?.selectedId === opt.id;
              let statusClass = '';
              if (answered) {
                if (isCorrectOpt) statusClass = 'correct';
                else if (isSelected) statusClass = 'wrong';
              }
              return (
                <button
                  key={opt.id}
                  id={`quiz-option-${idx}`}
                  type="button"
                  className={`option-btn ${statusClass}`}
                  disabled={!!answered}
                  onClick={() => submitChoice(opt.id)}
                >
                  <span className="option-key">{String.fromCharCode(65 + idx)}</span>
                  <span style={{ fontFamily: currentQ.type === 'en2zh' ? 'var(--font-sans)' : 'var(--font-display)' }}>
                    {currentQ.type === 'en2zh' ? opt.meaning : opt.phrase}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Feedback Banner */}
        {answered && (
          <div className={`feedback-banner ${answered.isCorrect ? 'correct' : 'wrong'}`}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, flex: 1 }}>
              {answered.isCorrect ? (
                <CheckCircle2 size={24} style={{ flexShrink: 0, marginTop: 2 }} />
              ) : (
                <XCircle size={24} style={{ flexShrink: 0, marginTop: 2 }} />
              )}
              <div>
                <div style={{ fontWeight: 900, fontSize: 16 }}>
                  {answered.isCorrect ? '答對了！+15 XP' : `正確答案：${currentQ.item.phrase}（${currentQ.item.meaning}）`}
                </div>
                <div style={{ fontSize: 13, fontWeight: 700, opacity: 0.9, marginTop: 2 }}>
                  💡 {currentQ.item.tip}
                </div>
              </div>
            </div>
            <button
              id="quiz-next-btn"
              type="button"
              className={`btn btn-sm ${answered.isCorrect ? 'btn-emerald' : 'btn-berry'}`}
              onClick={handleNext}
            >
              <span>{qIndex + 1 >= questions.length ? '看戰績結果' : '下一題'}</span>
              <ArrowRight size={16} />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
