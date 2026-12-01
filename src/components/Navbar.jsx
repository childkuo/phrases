import { BookOpen, Flame, Gamepad2, Sparkles, Trophy, Volume2, VolumeX, Zap } from 'lucide-react';
import { getLevelInfo } from '../utils/storage';

const TABS = [
  { id: 'cards', label: '記憶卡片', icon: BookOpen },
  { id: 'quiz', label: '闖關測驗', icon: Gamepad2 },
  { id: 'match', label: '極速配對', icon: Zap },
  { id: 'stats', label: '戰績圖鑑', icon: Trophy },
];

export default function Navbar({ activeTab, onChangeTab, progress, onToggleSound, wrongCount }) {
  const levelInfo = getLevelInfo(progress.xp);

  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <button
            id="brand-home-btn"
            className="brand"
            onClick={() => onChangeTab('cards')}
            type="button"
          >
            <div className="brand-icon">123</div>
            <div style={{ textAlign: 'left' }}>
              <div className="brand-title">PhraseQuest 123</div>
              <div className="brand-sub">國中會考英文片語大作戰</div>
            </div>
          </button>

          <nav className="desktop-nav" aria-label="主要功能導覽">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  id={`nav-tab-${tab.id}`}
                  type="button"
                  className={`nav-pill ${activeTab === tab.id ? 'active' : ''}`}
                  onClick={() => onChangeTab(tab.id)}
                >
                  <Icon size={17} />
                  <span>{tab.label}</span>
                  {tab.id === 'quiz' && wrongCount > 0 && (
                    <span
                      style={{
                        background: 'var(--berry)',
                        color: '#fff',
                        fontSize: 11,
                        padding: '1px 6px',
                        borderRadius: 999,
                      }}
                    >
                      {wrongCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="hud-group">
            <div className="hud-chip streak tabular" title="連續學習天數">
              <Flame size={15} fill="currentColor" />
              <span>{progress.streakDays} 天</span>
            </div>
            <div className="hud-chip xp tabular" title={`Lv.${levelInfo.level} ${levelInfo.title}`}>
              <Sparkles size={15} />
              <span>Lv.{levelInfo.level} · {progress.xp} XP</span>
            </div>
            <button
              id="toggle-sound-btn"
              type="button"
              className="icon-btn"
              onClick={onToggleSound}
              aria-label={progress.soundEnabled ? '關閉音效' : '開啟音效'}
              title={progress.soundEnabled ? '音效已開啟' : '音效已靜音'}
            >
              {progress.soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
            </button>
          </div>
        </div>
      </header>

      <nav className="bottom-nav" aria-label="行動版底部導覽">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              id={`mobile-tab-${tab.id}`}
              type="button"
              className={`bottom-tab ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => onChangeTab(tab.id)}
            >
              <Icon size={20} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
