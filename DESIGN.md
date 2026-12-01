# DESIGN.md — PhraseQuest 123（國中會考英文 123 片語大作戰）

## 1. Product Vision & Target Audience
- **Target Users**: 台灣國中生（7–9 年級，準備國中教育會考英文科）
- **Data Source**: 地方爸爸《國中會考英文歷屆出現片語 123 個片語學習單（108–115 年）》，完整收錄 123 個高頻至必考片語、出現年數、歷屆年份與 123 句會考原題例句。
- **Core Learning Loop**:
  1. **生動記憶（Flashcards + TTS 朗讀）**：高頻分級閃卡 + 會考原題例句高亮 + 結構記憶提示 + 雙速語音朗讀。
  2. **重複測驗（Gamified Quiz + Speed Match）**：四種測驗模式（看英選中、看中選英、會考原句克漏字、字塊拼組）＋ 限時極速配對遊戲。
  3. **有效記住（Leitner SRS 間隔重複 + 錯題急救箱）**：每次作答自動更新熟練度（陌生 / 學習中 / 熟悉 / 精通），答錯自動收入錯題本並支援一鍵重測。

## 2. Visual Aesthetic Direction — Warm Tactile Arcade
Designed to feel like a bright, inviting, high-craft study game rather than a dry exam worksheet:
- **Canvas & Surfaces**:
  - Page background: Warm Notebook Cream `#FFFBF2`
  - Secondary warm tint: `#FFF3DB`
  - Elevated cards: Pure White `#FFFFFF` with crisp 2px borders (`#EAE2D3`) and tactile bottom lip (`box-shadow: 0 4px 0 #EAE2D3`)
- **Color Palette (Semantic & Energetic)**:
  - **Primary Coral (`#FF6B35` / pressed `#D94E1F`)**: Primary actions, streak flames, combo highlights, highlighted phrases in exam sentences.
  - **Mastery Emerald (`#16B877` / pressed `#0E8F5B`)**: Correct answers, mastery progress, XP awards.
  - **Study Sky Blue (`#2B82F6` / pressed `#1B5FD1`)**: Audio playback, active navigation, info pills.
  - **Reward Honey (`#FFB800` / pressed `#D69400`)**: Stars, crowns, XP badges, super-high-frequency tags.
  - **Alert Berry (`#EF476F` / pressed `#C72C52`)**: Wrong answers, hearts, urgent review queue.
  - **Ink Slate (`#1E293B` & `#526075`)**: High-contrast primary and secondary text.
- **Typography**:
  - **Display & English Phrases**: `Fredoka` / `Nunito` (rounded, approachable, high x-height for effortless English reading)
  - **Traditional Chinese UI**: `Noto Sans TC`
  - **Metrics & Exam Years**: `font-variant-numeric: tabular-nums`
- **Tactile Micro-Interactions**:
  - 3D push buttons with `translateY(2px)` press feedback and solid bottom shadow.
  - 3D perspective card flip (`rotateY(180deg)`) on flashcards.
  - Horizontal shake animation on wrong answers, pop-and-sparkle bounce on correct matches.
  - Web Audio API synthesized game feedback sounds + Web Speech API (`en-US`) pronunciation (1.0x normal / 0.75x slow).

## 3. Responsive Layout & Information Architecture
- **Desktop (>= 768px)**: Sticky top navigation bar with brand mark, 4 mode tabs, live XP/Level pill, Streak counter, and Sound toggle. Centered workspace (`max-width: 960px`).
- **Mobile (< 768px)**: Compact top status bar (XP + Streak + Sound) + fixed bottom 4-tab navigation bar (`記憶卡片` / `闖關測驗` / `極速配對` / `戰績圖鑑`) with comfortable touch targets (>= 48px).

## 4. Component Architecture (`src/`)
- `src/data/phrases.js`: All 123 CAP phrases (`id`, `phrase`, `meaning`, `years`, `count`, `exampleYear`, `example`, `tier`, `tip`).
- `src/utils/audio.js`: Web Speech API English TTS + Web Audio API tactile game SFX (correct, wrong, combo, flip, fanfare).
- `src/utils/storage.js`: `localStorage` persistence for SRS mastery boxes, review schedules, wrong-answer queue, XP, streaks, badges, and best match time.
- `src/components/Navbar.jsx`: Responsive top/bottom navigation + XP/Streak/Sound HUD.
- `src/components/FlashcardDeck.jsx`: Tier-filtered 3D flip flashcards, exam sentence highlighter, TTS controls, and 3-level SRS self-rating.
- `src/components/QuizArena.jsx`: 4-mode gamified quiz (EN→ZH, ZH→EN, CAP Cloze Fill-in, Word-Tile Assembly) with combo fire, hearts, XP rewards, and instant wrong-answer retry.
- `src/components/SpeedMatch.jsx`: Timed 6-pair matching arcade board with combo multipliers and personal best tracking.
- `src/components/StatsAndBook.jsx`: Mastery dashboard, tier progress bars, achievement badges, and searchable/filterable 123 phrasebook.
