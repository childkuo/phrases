import { useEffect, useMemo, useState } from 'react';
import Navbar from './components/Navbar';
import FlashcardDeck from './components/FlashcardDeck';
import QuizArena from './components/QuizArena';
import SpeedMatch from './components/SpeedMatch';
import StatsAndBook from './components/StatsAndBook';
import { PHRASES } from './data/phrases';
import {
  getDefaultProgress,
  loadProgress,
  recordPhraseResult,
  saveProgress,
} from './utils/storage';

export default function App() {
  const [activeTab, setActiveTab] = useState('cards');
  const [quizScope, setQuizScope] = useState('super');
  const [progress, setProgress] = useState(() => loadProgress());

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const wrongCount = useMemo(
    () => PHRASES.filter((p) => progress.mastery[p.id]?.inWrongBank).length,
    [progress.mastery]
  );

  const handleRatePhrase = (phraseId, outcome) => {
    setProgress((prev) => recordPhraseResult(prev, phraseId, outcome));
  };

  const handleQuizFinish = (maxCombo) => {
    setProgress((prev) => ({
      ...prev,
      quizzesCompleted: prev.quizzesCompleted + 1,
      bestCombo: Math.max(prev.bestCombo, maxCombo),
    }));
  };

  const handleMatchComplete = (seconds, matchedIds) => {
    setProgress((prev) => {
      let next = {
        ...prev,
        xp: prev.xp + 45,
        bestMatchTimeSec:
          prev.bestMatchTimeSec === null ? seconds : Math.min(prev.bestMatchTimeSec, seconds),
      };
      matchedIds.forEach((id) => {
        next = recordPhraseResult(next, id, 'hard');
      });
      return next;
    });
  };

  const handleToggleSound = () => {
    setProgress((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }));
  };

  const handleStartQuizWithFilter = (scope) => {
    setQuizScope(scope);
    setActiveTab('quiz');
  };

  const handleResetProgress = () => {
    const fresh = getDefaultProgress();
    setProgress(fresh);
    saveProgress(fresh);
  };

  return (
    <div className="app-shell">
      <Navbar
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        progress={progress}
        onToggleSound={handleToggleSound}
        wrongCount={wrongCount}
      />

      <main className="main-container">
        {activeTab === 'cards' && (
          <FlashcardDeck
            progress={progress}
            onRatePhrase={handleRatePhrase}
            onStartQuizWithFilter={handleStartQuizWithFilter}
          />
        )}

        {activeTab === 'quiz' && (
          <QuizArena
            progress={progress}
            initialScope={quizScope}
            onRecordAnswer={handleRatePhrase}
            onQuizFinish={handleQuizFinish}
          />
        )}

        {activeTab === 'match' && (
          <SpeedMatch progress={progress} onMatchComplete={handleMatchComplete} />
        )}

        {activeTab === 'stats' && (
          <StatsAndBook progress={progress} onResetProgress={handleResetProgress} />
        )}
      </main>
    </div>
  );
}
