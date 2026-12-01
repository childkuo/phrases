// LocalStorage persistence for Leitner SRS mastery, XP, streaks, badges, and wrong-answer queue

const STORAGE_KEY = 'phrasequest_123_progress_v1';

// Leitner box intervals in hours: Box 0 (immediate), Box 1 (4h), Box 2 (24h), Box 3 (72h), Box 4 (168h / mastered)
const BOX_INTERVAL_HOURS = [0, 4, 24, 72, 168];

export const LEVEL_TITLES = [
  '片語萌新',
  '單字見習生',
  '會考探索者',
  '記憶快手',
  '片語小達人',
  '句型狙擊手',
  '高頻破關王',
  '黃金記憶師',
  '會考神隊友',
  '123 片語戰神',
];

export function getLevelInfo(xp) {
  const xpPerLevel = 150;
  const level = Math.min(LEVEL_TITLES.length, Math.floor(xp / xpPerLevel) + 1);
  const currentLevelXp = xp % xpPerLevel;
  const progressPct = level >= LEVEL_TITLES.length ? 100 : Math.round((currentLevelXp / xpPerLevel) * 100);
  return {
    level,
    title: LEVEL_TITLES[level - 1],
    currentLevelXp,
    xpPerLevel,
    progressPct,
  };
}

function getTodayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function getDefaultProgress() {
  return {
    xp: 0,
    streakDays: 1,
    lastActiveDate: getTodayStr(),
    totalReviews: 0,
    quizzesCompleted: 0,
    bestCombo: 0,
    bestMatchTimeSec: null,
    soundEnabled: true,
    // mastery: { [phraseId]: { box: 0..4, nextReview: timestamp, correct: n, wrong: n, inWrongBank: bool } }
    mastery: {},
  };
}

export function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultProgress();
    const parsed = JSON.parse(raw);
    const merged = { ...getDefaultProgress(), ...parsed };

    // Update streak if new day
    const today = getTodayStr();
    if (merged.lastActiveDate !== today) {
      const last = new Date(merged.lastActiveDate);
      const curr = new Date(today);
      const diffDays = Math.round((curr - last) / (1000 * 60 * 60 * 24));
      if (diffDays === 1) {
        merged.streakDays = (merged.streakDays || 0) + 1;
      } else if (diffDays > 1) {
        merged.streakDays = 1;
      }
      merged.lastActiveDate = today;
    }
    return merged;
  } catch {
    return getDefaultProgress();
  }
}

export function saveProgress(progress) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors
  }
}

export function recordPhraseResult(progress, phraseId, outcome) {
  // outcome: 'again' (wrong/unfamiliar) | 'hard' (so-so) | 'good' (mastered/correct)
  const prev = progress.mastery[phraseId] || {
    box: 0,
    nextReview: 0,
    correct: 0,
    wrong: 0,
    inWrongBank: false,
  };

  let nextBox = prev.box;
  let xpGain = 0;
  let inWrongBank = prev.inWrongBank;
  let correct = prev.correct;
  let wrong = prev.wrong;

  if (outcome === 'good') {
    nextBox = Math.min(4, prev.box + 1);
    xpGain = 15;
    correct += 1;
    inWrongBank = false;
  } else if (outcome === 'hard') {
    nextBox = Math.max(1, prev.box);
    xpGain = 8;
    correct += 1;
  } else {
    nextBox = 0;
    xpGain = 3;
    wrong += 1;
    inWrongBank = true;
  }

  const nextReview = Date.now() + BOX_INTERVAL_HOURS[nextBox] * 3600 * 1000;

  return {
    ...progress,
    xp: progress.xp + xpGain,
    totalReviews: progress.totalReviews + 1,
    lastActiveDate: getTodayStr(),
    mastery: {
      ...progress.mastery,
      [phraseId]: {
        box: nextBox,
        nextReview,
        correct,
        wrong,
        inWrongBank,
      },
    },
  };
}

export function getMasteryStats(progress, allPhrases) {
  let mastered = 0;
  let learning = 0;
  let wrongBankCount = 0;
  let dueForReview = 0;
  const now = Date.now();

  for (const p of allPhrases) {
    const m = progress.mastery[p.id];
    if (!m) {
      dueForReview += 1;
    } else {
      if (m.box >= 2) mastered += 1;
      else learning += 1;
      if (m.inWrongBank) wrongBankCount += 1;
      if (m.nextReview <= now) dueForReview += 1;
    }
  }

  return {
    total: allPhrases.length,
    mastered,
    learning,
    unseen: allPhrases.length - mastered - learning,
    wrongBankCount,
    dueForReview,
    masteryPct: Math.round((mastered / allPhrases.length) * 100),
  };
}

export function getUnlockedBadges(progress, allPhrases) {
  const stats = getMasteryStats(progress, allPhrases);
  const superTierIds = allPhrases.filter((p) => p.tier === 'super').map((p) => p.id);
  const superMastered = superTierIds.filter((id) => (progress.mastery[id]?.box || 0) >= 2).length;

  return [
    {
      id: 'first_step',
      icon: '🌱',
      title: '初試啼聲',
      desc: '完成 10 次片語學習或測驗',
      unlocked: progress.totalReviews >= 10,
    },
    {
      id: 'super_king',
      icon: '👑',
      title: '超級必考王',
      desc: '掌握全部 10 個超高頻片語（5–8次）',
      unlocked: superMastered >= superTierIds.length,
    },
    {
      id: 'combo_master',
      icon: '🔥',
      title: '連擊達人',
      desc: '測驗達成 8 連擊以上',
      unlocked: progress.bestCombo >= 8,
    },
    {
      id: 'speed_demon',
      icon: '⚡',
      title: '閃電配對王',
      desc: '30 秒內完成極速配對',
      unlocked: progress.bestMatchTimeSec !== null && progress.bestMatchTimeSec <= 30,
    },
    {
      id: 'halfway',
      icon: '🚀',
      title: '半壁江山',
      desc: '熟練掌握 60 個以上會考片語',
      unlocked: stats.mastered >= 60,
    },
    {
      id: 'all_123',
      icon: '🏆',
      title: '123 全制霸',
      desc: '熟練掌握全部 123 個會考片語',
      unlocked: stats.mastered >= 123,
    },
  ];
}
