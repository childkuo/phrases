// 國中會考英文歷屆出現片語 123 個（108–115年）
// 資料來源：地方爸爸《國中會考英文123片語學習單》

const SPECIFIC_TIPS = {
  'a few': '後面接「可數名詞複數」（如 a few pages）；若不可數要用 a little 喔！',
  'be able to': '等同 can，但可以接在 will / have been 等助動詞後面，後面接原形動詞。',
  'talk about': 'talk about + 主題／事情；如果是「跟某人說話」則用 talk to / talk with。',
  'think of': '表示「想到、認為、想起」；若要表達「仔細考慮」，常用 think about。',
  'a lot of': '可數複數與不可數名詞通吃！肯定句最常用，等同 lots of。',
  'at least': '相反詞是 at most（至多）。會考閱讀常考數字推理題！',
  'because of': '後面只能接「名詞或動名詞 (V-ing)」，不能接完整句子（完整句子用 because）。',
  'enough to': '口訣：「形副在前，enough 在後」→ thick enough to...，後面加原形動詞！',
  'more than': '相反詞是 less than（少於）。常出現在圖表與數字比較題。',
  'think about': '偏向「思考、考慮（某件事）」，後面接名詞或 V-ing。',
  'give up': '後面接名詞或動名詞 (V-ing)！代名詞放中間：give it up。',
  'look for': '強調「尋找的動作」；找到結果用 find。',
  'according to': '常用在句首引出文章或專家說法，後面直接接名詞（不加動詞）。',
  'be made of': '物理變化看得出原料（木桌、紙船）；若看不出原料（酒由葡萄釀成）用 be made from。',
  'find out': '強調經過調查、研究後「查明、發現真相」。',
  'get up': '起床！和 wake up（醒來，可能還賴在床上）微微不同喔。',
  'make sure': '後面常接 that 子句，表示「務必確認……」。',
  'take care of': '等於 look after，後面直接接照顧的對象。',
  'be afraid of': '介系詞 of 後面接名詞或 V-ing，如 afraid of water。',
  'be interested in': '主詞通常是「人」，表示人對某事物感興趣。',
  'come out': '一詞多義常考：商品「上市」、書籍「出版」、結果「出爐」。',
  'deal with': '常搭配 how 使用（how to deal with... 如何處理……）。',
  'keep safe from': 'keep + 受詞 + safe from + 危險事物，表示保護免受傷害。',
  'prepare...for': 'prepare A for B「為 B 準備 A」；直接 prepare for B 則是「為 B 做準備」。',
  'see...as': '把 A 視為 B，等同 regard...as / view...as。',
  'be good at': 'at 後面接名詞或 V-ing；區分 be good for（對……有益）。',
  'change...into': '把 A 變成 B，等同 turn...into。',
  'put...into': '把時間、心力或物品投入……，常以被動語態 be put into 出現。',
  'make up': '會考多義王：佔（比例）、組成、編造故事、和好。例句裡考「佔 60%」！',
  'pick up': '一詞多義：撿起、開車接送、偶然學會。',
  'run into': '偶遇某人或不小心撞上某物，都是「突然碰上」的畫面！',
  'take off': '脫掉（衣物鞋子）或飛機起飛，都是「離開表面」的意象！',
};

function generateSmartTip(phrase) {
  if (SPECIFIC_TIPS[phrase]) return SPECIFIC_TIPS[phrase];
  if (phrase.includes('...')) {
    return '可拆式片語！中間「...」位置放入受詞（人或事物），搭配後面介系詞一起記最穩。';
  }
  if (phrase.startsWith('be ')) {
    return 'be 動詞片語：記得隨主詞與時態變化成 am / is / are / was / were 喔！';
  }
  if (/^(at|in|on|for|out of) /.test(phrase)) {
    return '介系詞固定搭配片語！建議把整個片語當成一個積木直接背誦。';
  }
  if (phrase.includes(' and ')) {
    return '疊字／對稱結構片語，念起來有節奏感，多念兩次就能秒記！';
  }
  return '動詞片語：注意時態變化（過去式 / V-ing），搭配會考原句大聲念出來更有畫面感！';
}

export function getTier(count) {
  if (count >= 5) return 'super';
  if (count >= 3) return 'high';
  if (count === 2) return 'mid';
  return 'essential';
}

export const TIER_META = {
  all: { label: '全部 123 題', short: '全部', emoji: '📚', color: '#2B82F6' },
  super: { label: '超級必考王 (5–8次)', short: '超級必考', emoji: '🔥', color: '#FF6B35' },
  high: { label: '高頻常考區 (3–4次)', short: '高頻常考', emoji: '⭐', color: '#FFB800' },
  mid: { label: '中頻實戰區 (2次)', short: '中頻實戰', emoji: '📘', color: '#16B877' },
  essential: { label: '完勝補遺區 (1次)', short: '完勝補遺', emoji: '🎯', color: '#6366F1' },
};

const RAW_PHRASES = [
  { id: 1, phrase: 'a few', meaning: '一些（可數）', years: [108, 109, 110, 111, 112, 113, 114, 115], exampleYear: 113, example: 'Some have lost their covers, some are missing a few pages, and some have pages that are falling out.' },
  { id: 2, phrase: 'be able to', meaning: '能夠', years: [108, 109, 110, 111, 112, 113, 115], exampleYear: 112, example: 'They may also get a wrong idea about what boys or girls are able to do.' },
  { id: 3, phrase: 'talk about', meaning: '談論', years: [108, 110, 111, 112, 113, 115], exampleYear: 113, example: 'Why does the writer talk about doctors and a health center in the reading?' },
  { id: 4, phrase: 'think of', meaning: '想到；認為', years: [109, 110, 111, 112, 113, 114], exampleYear: 110, example: "In Darayya, a city in Syria, there's a library, and it has 15,000 books on almost every subject you can think of." },
  { id: 5, phrase: 'a lot of', meaning: '許多', years: [108, 110, 112, 113, 114], exampleYear: 108, example: "Ms. Liu usually gives us a lot of homework, but she didn't give us any today." },
  { id: 6, phrase: 'at least', meaning: '至少', years: [108, 109, 111, 113, 115], exampleYear: 115, example: 'According to David Clingingsmith, a language needs at least 35,000 speakers to be “safe” from becoming a dying language.' },
  { id: 7, phrase: 'because of', meaning: '因為', years: [108, 110, 112, 113, 114], exampleYear: 113, example: 'Every year, thousands of people have to leave their homes and families because of war in their countries.' },
  { id: 8, phrase: 'enough to', meaning: '足夠……可以', years: [109, 111, 112, 114, 115], exampleYear: 109, example: "What's worse, there is no Arctic ice thick enough to keep them safe from terrible wind and rain." },
  { id: 9, phrase: 'more than', meaning: '超過', years: [108, 110, 111, 112, 115], exampleYear: 111, example: 'Aunt Gina has lived in this town for more than sixty years, so she knows it very well.' },
  { id: 10, phrase: 'think about', meaning: '考慮', years: [108, 109, 111, 113, 114], exampleYear: 113, example: "“I'm thinking about killing the horse I rode here so we'll have something for lunch,” the friend said." },
  { id: 11, phrase: 'at home', meaning: '在家', years: [109, 113, 114, 115], exampleYear: 115, example: 'Amanda wants to make fruit tea by following The Best Fruit Tea You Can Make at Home.' },
  { id: 12, phrase: 'for example', meaning: '例如', years: [111, 112, 113, 114], exampleYear: 112, example: 'Besides the Middle East, she also reported from other parts of the world: Chechnya, Kosovo and Sri Lanka, for example.' },
  { id: 13, phrase: 'give up', meaning: '放棄', years: [108, 109, 112, 114], exampleYear: 112, example: 'I gave it up because of heavy schoolwork.' },
  { id: 14, phrase: 'in the end', meaning: '最後', years: [110, 111, 113, 114], exampleYear: 110, example: 'Sadly, the business never got better, and he had to close it in the end.' },
  { id: 15, phrase: 'look for', meaning: '尋找', years: [110, 112, 113, 114], exampleYear: 114, example: 'I was looking for my keys for hours but they have been in my pocket the whole time.' },
  { id: 16, phrase: 'according to', meaning: '根據', years: [112, 113, 115], exampleYear: 112, example: 'According to the notes, which is the WRONG way to help a baby bird that is out of its nest?' },
  { id: 17, phrase: 'agree with', meaning: '同意', years: [108, 109, 113], exampleYear: 109, example: 'I agree with Albert.' },
  { id: 18, phrase: 'ask for', meaning: '找（某人）；要求', years: [108, 110, 114], exampleYear: 108, example: "I've had seventeen calls asking for you." },
  { id: 19, phrase: 'at first', meaning: '起初', years: [109, 110, 115], exampleYear: 115, example: 'At first, the artist was playing alone.' },
  { id: 20, phrase: 'at the same time', meaning: '同時', years: [109, 113, 115], exampleYear: 113, example: 'The city used several ways of social distancing at the same time to deal with the pandemic.' },
  { id: 21, phrase: 'be good for', meaning: '對……有益', years: [111, 112, 113], exampleYear: 112, example: 'Dolls help with their early language use, and building toys are good for learning math and science.' },
  { id: 22, phrase: 'be made of', meaning: '由……製成（材料看得見、本質不變）', years: [108, 110, 111], exampleYear: 110, example: "I didn't even know what half the things were made of." },
  { id: 23, phrase: 'come back', meaning: '回來', years: [110, 113, 115], exampleYear: 115, example: 'For the next few evenings, her visitor kept coming back, sometimes with several of its friends.' },
  { id: 24, phrase: 'fight for', meaning: '爭奪；爭取；為……奮鬥', years: [109, 111, 114], exampleYear: 114, example: 'People began to fight for water and food.' },
  { id: 25, phrase: 'find out', meaning: '查明', years: [110, 112, 114], exampleYear: 112, example: 'By playing with different toys, children can find out what they are interested in or what they are good at.' },
  { id: 26, phrase: 'for free', meaning: '免費', years: [109, 110, 114], exampleYear: 110, example: 'Join “BeautiMed Friend” online for free and get 2000 BeautiMed points!' },
  { id: 27, phrase: 'get up', meaning: '起床', years: [108, 109, 110], exampleYear: 110, example: 'Jimmy would not get up for breakfast, although his dad had already tried to pull him from his bed several times.' },
  { id: 28, phrase: 'go away', meaning: '離開；走開', years: [110, 112, 113], exampleYear: 110, example: "Pierre had gone away to be a soldier, and Matisse didn't know whether he would come back." },
  { id: 29, phrase: 'in fact', meaning: '事實上', years: [108, 110, 113], exampleYear: 110, example: "Well, if you're a Matisse fan, you'll know this is in fact another painting by him, Woman on a High Stool." },
  { id: 30, phrase: 'in the future', meaning: '將來', years: [112, 114, 115], exampleYear: 112, example: 'Some doctors worry that children may use the same kind of thinking when they look for jobs in the future.' },
  { id: 31, phrase: 'make sure', meaning: '確認', years: [109, 111, 115], exampleYear: 109, example: 'And make sure that no water goes in the smaller pot, or the chocolate will become hard and cannot be used.' },
  { id: 32, phrase: 'more and more', meaning: '越來越多', years: [108, 111, 115], exampleYear: 115, example: 'Soon, one after another, more and more children were also saying that they had something in their pots.' },
  { id: 33, phrase: 'on the Internet', meaning: '在網路上', years: [108, 110, 111], exampleYear: 108, example: 'Save 10% if you buy tickets on the Internet.' },
  { id: 34, phrase: 'take care of', meaning: '照顧', years: [108, 111, 112], exampleYear: 108, example: 'It almost killed Kevin to take care of his baby sister for one afternoon.' },
  { id: 35, phrase: 'all kinds of', meaning: '各種', years: [112, 115], exampleYear: 115, example: 'Tara enjoys being with all kinds of animals; she even keeps a snake as a pet.' },
  { id: 36, phrase: 'at night', meaning: '在夜間', years: [111, 113], exampleYear: 111, example: 'Some go back later, turn on their table lamps, and keep working, and others find somewhere else to work until very late at night.' },
  { id: 37, phrase: 'at school', meaning: '在學校', years: [110, 114], exampleYear: 114, example: 'A few months ago, he learned to make dresses at school and decided to make one for his mom.' },
  { id: 38, phrase: 'at the time', meaning: '那時候；當時', years: [108, 112, 114], exampleYear: 114, example: 'Pictures like this appeared in many newspapers at the time.' },
  { id: 39, phrase: 'be afraid of', meaning: '害怕', years: [111, 114], exampleYear: 114, example: "Lena doesn't want to go with John because she is afraid of water." },
  { id: 40, phrase: 'be bad for', meaning: '對……有害', years: [112, 115], exampleYear: 115, example: "Having three cups of coffee a day can't be bad for our health, can it?" },
  { id: 41, phrase: 'be born in', meaning: '出生於（某地／年）', years: [108, 112], exampleYear: 112, example: 'She was born in New York, USA, in 1956 and died in Homs, Syria, in 2012.' },
  { id: 42, phrase: 'be born with', meaning: '天生具有', years: [108, 112], exampleYear: 108, example: 'What you are born with makes you special because nobody looks the same as you.' },
  { id: 43, phrase: 'be interested in', meaning: '對……感興趣', years: [110, 112], exampleYear: 112, example: 'By playing with different toys, children can find out what they are interested in or what they are good at.' },
  { id: 44, phrase: 'bring in', meaning: '帶來；引進', years: [108, 109], exampleYear: 109, example: 'The Games bring in jobs, visitors, and, most important of all, money.' },
  { id: 45, phrase: 'care about', meaning: '在乎；關心', years: [109, 110], exampleYear: 110, example: 'Not everyone cared about the decision.' },
  { id: 46, phrase: 'come in', meaning: '進來', years: [109, 114], exampleYear: 114, example: 'I guess the rainwater has come in from the kitchen.' },
  { id: 47, phrase: 'come out', meaning: '問世；上市；出版；出現', years: [112, 115], exampleYear: 112, example: 'The new medicine that just came out on the market has saved thousands of lives.' },
  { id: 48, phrase: 'deal with', meaning: '處理', years: [111, 113], exampleYear: 113, example: 'The city used several ways of social distancing at the same time to deal with the pandemic.' },
  { id: 49, phrase: 'each other', meaning: '彼此', years: [113, 114], exampleYear: 113, example: '“The two worlds far away from each other meet together,” Kreytenberg said.' },
  { id: 50, phrase: 'get into', meaning: '進入；陷入', years: [109, 113], exampleYear: 113, example: "Philip's father was very angry and kept shouting, “I didn't do anything wrong! I forgot my keys and was just trying to get into MY OWN HOUSE!”" },
  { id: 51, phrase: 'give back', meaning: '歸還', years: [110, 111], exampleYear: 111, example: 'She never gives back what she borrows.' },
  { id: 52, phrase: 'go back', meaning: '回去', years: [111, 113], exampleYear: 111, example: 'Some go back later, turn on their table lamps, and keep working, and others find somewhere else to work until very late at night.' },
  { id: 53, phrase: 'go mountain climbing', meaning: '去爬山', years: [108, 113], exampleYear: 113, example: "It's not a good idea to go mountain climbing in this bad weather." },
  { id: 54, phrase: 'go out', meaning: '外出；熄滅', years: [109, 113], exampleYear: 109, example: "It's great that we can buy train tickets over the phone without going out." },
  { id: 55, phrase: 'help with', meaning: '對……有幫助；幫忙做……', years: [110, 112], exampleYear: 112, example: 'Dolls help with their early language use, and building toys are good for learning math and science.' },
  { id: 56, phrase: 'in front of', meaning: '在……前面', years: [114, 115], exampleYear: 115, example: 'After shopping at the gift shop of the Main House, Lizzy walks out and sees the Family Library in front of her.' },
  { id: 57, phrase: 'in the morning', meaning: '早上', years: [109, 111], exampleYear: 111, example: "It's best to plan one day for one part of the trail and start your hike early in the morning, because each part takes at least seven hours." },
  { id: 58, phrase: 'keep off', meaning: '使……不接觸；擋住', years: [110, 112], exampleYear: 110, example: 'I had hoped the trees would keep some rain off.' },
  { id: 59, phrase: 'keep safe from', meaning: '保護……免受', years: [109, 110], exampleYear: 110, example: 'They built the library under the ground to keep it safe from bombing.' },
  { id: 60, phrase: 'know about', meaning: '知道；得知', years: [112, 113], exampleYear: 113, example: "What do we know about Baker's Kitchen?" },
  { id: 61, phrase: 'learn about', meaning: '得知；了解', years: [112, 113], exampleYear: 112, example: 'What can we learn about the three women from the stories?' },
  { id: 62, phrase: 'on the outside', meaning: '在外表上；在外面', years: [113, 115], exampleYear: 113, example: 'Lora likes to eat bananas that are already a little brown on the outside.' },
  { id: 63, phrase: 'on time', meaning: '準時', years: [114, 115], exampleYear: 114, example: "Jo won't be happy if you're late for his party tonight, so make sure that you arrive on time." },
  { id: 64, phrase: 'on weekends', meaning: '在週末', years: [108, 113], exampleYear: 108, example: 'Changing the time of the special sale on weekends.' },
  { id: 65, phrase: 'one after another', meaning: '一個接一個地', years: [110, 115], exampleYear: 110, example: 'Stores are closed one after another, and so are schools.' },
  { id: 66, phrase: 'out of', meaning: '從……裡（出來）；缺乏', years: [111, 112], exampleYear: 112, example: "Scott wasn't sure if the young woman before him was the one who pulled him out of a car on fire." },
  { id: 67, phrase: 'pay for', meaning: '付……的錢', years: [112, 114], exampleYear: 114, example: 'Ariely then showed the origami to buyers and asked them how much they would pay for them.' },
  { id: 68, phrase: 'pay the price', meaning: '付出代價', years: [109, 114], exampleYear: 114, example: 'For months, people were paying the price while the electricity workers were fighting for their wish.' },
  { id: 69, phrase: 'prepare...for', meaning: '為……準備', years: [110, 113], exampleYear: 113, example: "“I can't see the other delicious dishes you've prepared for me.”" },
  { id: 70, phrase: 'run away', meaning: '逃跑', years: [108, 110], exampleYear: 110, example: "It says when Woollie was four, he ran away from Mr. Armstrong's farm, and it took Mr. Armstrong six years to find Woollie." },
  { id: 71, phrase: 'see...as', meaning: '把……看作', years: [113, 114], exampleYear: 114, example: 'We all see Rex as one of us.' },
  { id: 72, phrase: 'stay with', meaning: '和……一起住；留宿', years: [110, 113], exampleYear: 113, example: 'John will stay with his sister until he finds an apartment.' },
  { id: 73, phrase: 'take out', meaning: '拿出（去）', years: [111, 115], exampleYear: 111, example: 'His brothers at least take out the garbage sometimes.' },
  { id: 74, phrase: 'talk to', meaning: '跟……說話', years: [113, 114], exampleYear: 114, example: "But now, it's easier for me to talk to people." },
  { id: 75, phrase: 'turn on', meaning: '打開', years: [111, 114], exampleYear: 114, example: 'For example, each family could turn on the heat in only one room.' },
  { id: 76, phrase: 'wait for', meaning: '等待', years: [109, 110], exampleYear: 109, example: 'You have to collect things, put prices on them, put them out on tables and then wait for people to come.' },
  { id: 77, phrase: 'wake up', meaning: '醒來', years: [108, 115], exampleYear: 108, example: 'When we wake up, our bodies start to make cortisol.' },
  { id: 78, phrase: 'work for', meaning: '為……工作；受雇於', years: [112, 113], exampleYear: 112, example: 'She was not sure what to do in the future until she worked for the Sunday Times.' },
  { id: 79, phrase: 'a piece of', meaning: '一片；一塊', years: [108], exampleYear: 108, example: 'Are you going to eat that last piece of pie? If not, can I have it?' },
  { id: 80, phrase: 'at noon', meaning: '在中午', years: [113], exampleYear: 113, example: "At noon, Chang told his friend that he couldn't let him stay for lunch because there wasn't much food to eat." },
  { id: 81, phrase: 'be covered with', meaning: '被……覆蓋', years: [112], exampleYear: 112, example: "But the mosquito doesn't get wet easily because it is covered with hairs which keep off water." },
  { id: 82, phrase: 'be different from', meaning: '與……不同', years: [110], exampleYear: 110, example: 'However, it is different from any libraries you know: It is a secret underground library, and only people in Darayya know where it is.' },
  { id: 83, phrase: 'be famous for', meaning: '因……聞名', years: [115], exampleYear: 115, example: 'She was famous for playing music with nightingales.' },
  { id: 84, phrase: 'be good at', meaning: '擅長', years: [112], exampleYear: 112, example: 'By playing with different toys, children can find out what they are interested in or what they are good at.' },
  { id: 85, phrase: 'be late for', meaning: '……遲到', years: [109], exampleYear: 109, example: 'Too many students are late for school.' },
  { id: 86, phrase: 'be popular with', meaning: '受……歡迎', years: [115], exampleYear: 115, example: 'The nightingale show was popular with radio listeners.' },
  { id: 87, phrase: 'be proud of', meaning: '以……為榮', years: [112], exampleYear: 112, example: 'He is proud of his beautiful voice.' },
  { id: 88, phrase: 'be surprised at', meaning: '對……感到驚訝', years: [113], exampleYear: 113, example: 'When he got his book back, he was very surprised at the new-old book.' },
  { id: 89, phrase: 'belong to', meaning: '屬於', years: [111], exampleYear: 111, example: 'In 1919, Kamerun (the name of Cameroon at the time) was cut into two parts: one belonged to France, and the other belonged to the UK.' },
  { id: 90, phrase: 'bring back', meaning: '帶回；使想起', years: [113], exampleYear: 113, example: 'He felt he was brought back to the days with his teacher.' },
  { id: 91, phrase: 'change...into', meaning: '把……變成', years: [115], exampleYear: 115, example: 'Most of these products use English, and few companies care to change the language into Icelandic because there are only a small number of Icelandic speakers (314,000 people).' },
  { id: 92, phrase: 'come from', meaning: '來自', years: [115], exampleYear: 115, example: 'It usually comes from glass bottles that are thrown into the water.' },
  { id: 93, phrase: 'cut down', meaning: '減少；砍倒', years: [114], exampleYear: 114, example: 'With the trees they cut down, they could move the statues around easily.' },
  { id: 94, phrase: 'even if', meaning: '即使', years: [108], exampleYear: 108, example: 'Until you understand this, nothing is going to be different even if you have this change.' },
  { id: 95, phrase: 'fall asleep', meaning: '入睡', years: [109], exampleYear: 109, example: 'It is easier to fall asleep when the brain is making melatonin.' },
  { id: 96, phrase: 'for sure', meaning: '確定地', years: [112], exampleYear: 112, example: 'Only one thing is for sure: “For Elise” will always be enjoyed.' },
  { id: 97, phrase: 'get off', meaning: '下（車）', years: [110], exampleYear: 110, example: 'Take Train RL202 to Green City, get off there, and take the free bus.' },
  { id: 98, phrase: 'get ready for', meaning: '準備好……', years: [114], exampleYear: 114, example: 'She mops the floor, gets the mail and the newspapers, and gets ready for visitors to Rolling Acres.' },
  { id: 99, phrase: 'get to', meaning: '到達', years: [109], exampleYear: 109, example: "We're asked to get to school by 7:30 a.m." },
  { id: 100, phrase: 'get to know', meaning: '認識；了解', years: [115], exampleYear: 115, example: 'How did Rose Lacey and Alex Jackson get to know each other?' },
  { id: 101, phrase: 'give away', meaning: '贈送；洩漏', years: [109], exampleYear: 109, example: "“I couldn't even give away free food,” said Thomas." },
  { id: 102, phrase: 'give out', meaning: '分發；用完', years: [115], exampleYear: 115, example: '“I boiled the seeds before I gave them out, so no plants could grow from them.” The king looked seriously at the children.' },
  { id: 103, phrase: 'hide from', meaning: '對……隱瞞', years: [108], exampleYear: 108, example: 'She never hides anything from him.' },
  { id: 104, phrase: 'in the past', meaning: '過去', years: [113], exampleYear: 113, example: 'It helps people think of special moments in the past.' },
  { id: 105, phrase: 'in this way', meaning: '用這種方式', years: [109], exampleYear: 109, example: 'In this way, we can not only sleep more but also learn better!' },
  { id: 106, phrase: 'keep away from', meaning: '遠離', years: [113], exampleYear: 113, example: 'For example, sick people were kept away from healthy ones; schools were closed; public activities were not allowed.' },
  { id: 107, phrase: 'less and less', meaning: '越來越少', years: [115], exampleYear: 115, example: 'This means there are fewer glass items in the sea, so less and less sea glass will be found in the future.' },
  { id: 108, phrase: 'less than', meaning: '少於', years: [109], exampleYear: 109, example: 'It is better to finish mixing it in less than five minutes.' },
  { id: 109, phrase: 'listen to', meaning: '聆聽', years: [110], exampleYear: 110, example: 'Fiona loves listening to her children sing songs at school.' },
  { id: 110, phrase: 'look at', meaning: '看著', years: [110], exampleYear: 110, example: 'Well, look at the yellow candle on the red piano.' },
  { id: 111, phrase: 'make up', meaning: '編造；和好；組成；佔（比例）', years: [108], exampleYear: 108, example: 'They together make up almost 60% of the business on weekday evenings.' },
  { id: 112, phrase: 'on sale', meaning: '特價出售', years: [110], exampleYear: 110, example: 'Letting people know what is on sale at e-BeautiMed from 7/1 to 8/31.' },
  { id: 113, phrase: 'pick up', meaning: '撿起；接送；學會', years: [115], exampleYear: 115, example: 'I was at a party to pick up my wife when I heard Rose explaining to her and her friends why Get Across was a great movie.' },
  { id: 114, phrase: 'put in', meaning: '把……放入', years: [109], exampleYear: 109, example: 'First, break the chocolate into small pieces and put them in the smaller pot.' },
  { id: 115, phrase: 'put...into', meaning: '把（心力等）投入……', years: [113], exampleYear: 113, example: "A lot of hard work has been put into this expensive dream, but we haven't seen anything come out of it." },
  { id: 116, phrase: 'right away', meaning: '立刻', years: [115], exampleYear: 115, example: 'Rose was very excited and agreed right away.' },
  { id: 117, phrase: 'run into', meaning: '偶遇；撞上', years: [110], exampleYear: 110, example: 'Then, I ran into something.' },
  { id: 118, phrase: 'show up', meaning: '出現', years: [108], exampleYear: 108, example: 'He did not show up for the game on Friday.' },
  { id: 119, phrase: 'sound like', meaning: '聽起來像', years: [115], exampleYear: 115, example: "The small brown bird sang together with Harrison's cello music, and the birdsong sounded like the piece she was playing." },
  { id: 120, phrase: 'speak for', meaning: '代表……發言', years: [110], exampleYear: 110, example: "Not everyone hailed this decision: Teachers' Day was never about Confucius, and Confucius couldn't speak for all the teachers either." },
  { id: 121, phrase: 'take away', meaning: '拿走', years: [113], exampleYear: 113, example: "They are afraid refugees may take away their jobs and they don't feel safe around them, either." },
  { id: 122, phrase: 'take off', meaning: '脫下；起飛', years: [115], exampleYear: 115, example: "Please take off your shoes before entering the Rabbit's Temple." },
  { id: 123, phrase: 'work with', meaning: '處理；運用；與……合作', years: [109], exampleYear: 109, example: "Now I'm going to show you how to work with chocolate." },
];

export const PHRASES = RAW_PHRASES.map((item) => ({
  ...item,
  count: item.years.length,
  tier: getTier(item.years.length),
  tip: generateSmartTip(item.phrase),
}));

// Verb inflection lookup for smart highlighting & cloze blanking inside real CAP sentences
const VERB_FORMS = {
  be: '(?:be|am|is|are|was|were|been|being)',
  talk: '(?:talk|talks|talked|talking)',
  think: '(?:think|thinks|thought|thinking)',
  give: '(?:give|gives|gave|given|giving)',
  look: '(?:look|looks|looked|looking)',
  agree: '(?:agree|agrees|agreed|agreeing)',
  ask: '(?:ask|asks|asked|asking)',
  come: '(?:come|comes|came|coming)',
  fight: '(?:fight|fights|fought|fighting)',
  find: '(?:find|finds|found|finding)',
  get: '(?:get|gets|got|gotten|getting)',
  go: '(?:go|goes|went|gone|going)',
  make: '(?:make|makes|made|making)',
  take: '(?:take|takes|took|taken|taking)',
  bring: '(?:bring|brings|brought|bringing)',
  care: '(?:care|cares|cared|caring)',
  deal: '(?:deal|deals|dealt|dealing)',
  help: '(?:help|helps|helped|helping)',
  keep: '(?:keep|keeps|kept|keeping)',
  know: '(?:know|knows|knew|known|knowing)',
  learn: '(?:learn|learns|learned|learnt|learning)',
  pay: '(?:pay|pays|paid|paying)',
  prepare: '(?:prepare|prepares|prepared|preparing)',
  run: '(?:run|runs|ran|running)',
  see: '(?:see|sees|saw|seen|seeing)',
  stay: '(?:stay|stays|stayed|staying)',
  turn: '(?:turn|turns|turned|turning)',
  wait: '(?:wait|waits|wait|waited|waiting)',
  wake: '(?:wake|wakes|woke|woken|waking)',
  work: '(?:work|works|worked|working)',
  belong: '(?:belong|belongs|belonged|belonging)',
  change: '(?:change|changes|changed|changing)',
  cut: '(?:cut|cuts|cutting)',
  fall: '(?:fall|falls|fell|fallen|falling)',
  hide: '(?:hide|hides|hid|hidden|hiding)',
  listen: '(?:listen|listens|listening|listened)',
  pick: '(?:pick|picks|picked|picking)',
  put: '(?:put|puts|putting)',
  show: '(?:show|shows|showed|shown|showing)',
  sound: '(?:sound|sounds|sounded|sounding)',
  speak: '(?:speak|speaks|spoke|spoken|speaking)',
};

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function buildPhraseRegex(phrase) {
  // Handle separable "..." phrases like "prepare...for", "change...into", "see...as", "put...into"
  if (phrase.includes('...')) {
    const [left, right] = phrase.split('...');
    const leftPattern = VERB_FORMS[left] || escapeRegExp(left);
    const rightPattern = escapeRegExp(right);
    return new RegExp(`\\b(${leftPattern})(?:\\s+[\\w'-]+){0,4}\\s+(${rightPattern})\\b`, 'i');
  }

  // Handle "a piece of" when sentence has "that last piece of"
  if (phrase === 'a piece of') {
    return /\b(?:a|last|one)\s+piece\s+of\b/i;
  }

  const words = phrase.split(' ');
  const first = words[0].toLowerCase();
  const rest = words.slice(1).map((w) => escapeRegExp(w));

  if (first === 'be') {
    // Allow adverb like "very" in "was very surprised at"
    const restPattern = rest.join('\\s+');
    return new RegExp(`\\b${VERB_FORMS.be}(?:\\s+(?:very|not|also|often|always))?\\s+${restPattern}\\b`, 'i');
  }

  if (VERB_FORMS[first]) {
    // Allow short pronoun/object in separable phrasal verbs like "gave it up", "keep some rain off", "put them in", "hides anything from", "keep it safe from"
    const restPattern = rest.join('\\s+');
    return new RegExp(`\\b${VERB_FORMS[first]}(?:\\s+[\\w'-]+){0,2}\\s+${restPattern}\\b`, 'i');
  }

  return new RegExp(`\\b${words.map(escapeRegExp).join('\\s+')}\\b`, 'i');
}

export function splitSentenceByPhrase(sentence, phrase) {
  const regex = buildPhraseRegex(phrase);
  const match = regex.exec(sentence);
  if (!match) {
    return [{ text: sentence, isHighlight: false }];
  }
  const start = match.index;
  const end = start + match[0].length;
  const parts = [];
  if (start > 0) parts.push({ text: sentence.slice(0, start), isHighlight: false });
  parts.push({ text: sentence.slice(start, end), isHighlight: true });
  if (end < sentence.length) parts.push({ text: sentence.slice(end), isHighlight: false });
  return parts;
}
