/* ==========================================
   旅プラン - Travel Planner App
   ========================================== */

// --- State ---
let currentStep = 1;
const totalSteps = 4;

// --- Navigation ---
function startPlanning() {
  document.getElementById('planner').scrollIntoView({ behavior: 'smooth' });
}

function nextStep(step) {
  if (step === 2 && !document.getElementById('keyword').value.trim()) {
    shakeElement(document.getElementById('keyword'));
    document.getElementById('keyword').focus();
    return;
  }
  showStep(step);
}

function prevStep(step) {
  showStep(step);
}

function showStep(step) {
  document.querySelectorAll('.form-step').forEach(s => s.classList.remove('active'));
  document.getElementById(`step${step}`).classList.add('active');

  document.querySelectorAll('.progress-step').forEach(s => {
    const sStep = parseInt(s.dataset.step);
    s.classList.remove('active', 'completed');
    if (sStep === step) s.classList.add('active');
    else if (sStep < step) s.classList.add('completed');
  });

  document.getElementById('progressFill').style.width = `${(step / totalSteps) * 100}%`;
  currentStep = step;

  document.querySelector('.planner-container').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function shakeElement(el) {
  el.style.animation = 'none';
  el.offsetHeight;
  el.style.animation = 'shake 0.5s ease';
  el.style.borderColor = '#E76F51';
  setTimeout(() => { el.style.borderColor = ''; el.style.animation = ''; }, 1500);
}

// Add shake keyframes
const shakeStyle = document.createElement('style');
shakeStyle.textContent = `@keyframes shake { 0%,100%{transform:translateX(0)} 20%{transform:translateX(-8px)} 40%{transform:translateX(8px)} 60%{transform:translateX(-4px)} 80%{transform:translateX(4px)} }`;
document.head.appendChild(shakeStyle);

// --- Chip Toggle ---
document.querySelectorAll('.chip').forEach(chip => {
  chip.addEventListener('click', () => chip.classList.toggle('selected'));
});

function setKeyword(val) {
  document.getElementById('keyword').value = val;
  const dest = val.split(' ')[0];
  if (dest) document.getElementById('destination').value = dest;
}

function setToggle(btn, group) {
  btn.parentElement.querySelectorAll('.toggle-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
}

// --- Collect Form Data ---
function collectFormData() {
  const getSelectedChips = (groupId) => {
    return Array.from(document.querySelectorAll(`#${groupId} .chip.selected`)).map(c => c.dataset.value);
  };
  const getActiveToggle = (group) => {
    const el = document.querySelector(`.toggle-btn.active[data-value]`);
    return el ? el.dataset.value : 'flexible';
  };

  return {
    keyword: document.getElementById('keyword').value.trim(),
    departure: document.getElementById('departure').value.trim() || '東京',
    destination: document.getElementById('destination').value.trim() || extractDestination(document.getElementById('keyword').value),
    startDate: document.getElementById('startDate').value,
    endDate: document.getElementById('endDate').value,
    people: document.getElementById('people').value,
    budget: document.getElementById('budget').value,
    purposes: getSelectedChips('purposeChips'),
    foods: getSelectedChips('foodChips'),
    stamina: parseInt(document.getElementById('stamina').value),
    chronotype: getActiveToggle('chronotype'),
    transport: getSelectedChips('transportChips'),
    mustVisit: document.getElementById('mustVisit').value.trim(),
    avoid: document.getElementById('avoid').value.trim(),
    withKids: document.getElementById('withKids').checked,
    lightLuggage: document.getElementById('lightLuggage').checked,
    rainPlan: document.getElementById('rainPlan').checked,
    accessible: document.getElementById('accessible').checked,
    otherRequest: document.getElementById('otherRequest').value.trim()
  };
}

function extractDestination(keyword) {
  const places = ['京都','沖縄','北海道','東京','大阪','箱根','金沢','福岡','奈良','鎌倉','広島','長崎','札幌','仙台','名古屋','神戸','横浜','日光','軽井沢','熱海','伊豆','富士山','屋久島','宮島','高山','白川郷','別府','由布院','函館','小樽','富良野','石垣島','宮古島'];
  for (const p of places) {
    if (keyword.includes(p)) return p;
  }
  return keyword.split(' ')[0] || '京都';
}

// --- Generate Plan ---
function generatePlan() {
  showStep(4);
  const data = collectFormData();

  const statusMessages = [
    '旅行先の情報を収集しています',
    'おすすめスポットを選定中...',
    '最適なルートを計算中...',
    '代替プランを作成中...',
    'もうすぐ完成です！'
  ];

  let msgIdx = 0;
  const statusEl = document.getElementById('loadingStatus');
  const interval = setInterval(() => {
    msgIdx++;
    if (msgIdx < statusMessages.length) {
      statusEl.textContent = statusMessages[msgIdx];
    }
  }, 600);

  setTimeout(() => {
    clearInterval(interval);
    displayResults(data);
  }, 3000);
}

// --- Travel Data ---
const DESTINATIONS = {
  '京都': {
    mapQuery: '京都+観光',
    spots: {
      temples: ['清水寺', '金閣寺', '銀閣寺', '伏見稲荷大社', '東寺', '龍安寺', '天龍寺', '建仁寺', '南禅寺', '平等院'],
      nature: ['嵐山竹林', '哲学の道', '鴨川沿い散歩', '保津川下り', '嵯峨野トロッコ列車'],
      culture: ['祇園散策', '西陣織会館', '茶道体験', '着物レンタル散策', '二条城', '京都御所'],
      food: ['錦市場食べ歩き', '先斗町ディナー', '祇園の抹茶スイーツ', '湯豆腐ランチ', '京懐石ディナー', 'おばんざいランチ'],
      shopping: ['四条河原町ショッピング', '清水坂お土産散策', '京都駅ポルタ'],
      cafes: ['% Arabica 嵐山', '抹茶カフェ休憩', '町家カフェでひとやすみ'],
      indoor: ['京都国立博物館', '京都鉄道博物館', '京都水族館', '漫画ミュージアム', '京都タワー展望'],
      kids: ['京都水族館', '京都鉄道博物館', '嵐山モンキーパーク', '太秦映画村', '京都市動物園']
    },
    tips: [
      { icon: '🚌', title: '市バスが便利', text: 'バス1日券(700円)で主要観光地を回れます。地下鉄との組み合わせも◎' },
      { icon: '👘', title: '着物レンタル', text: '祇園・清水寺エリアにレンタル店多数。事前予約が安心です（3,000〜5,000円）' },
      { icon: '🍵', title: '抹茶スイーツ', text: '中村藤吉、辻利など老舗の抹茶スイーツは行列覚悟。開店直後がおすすめ' },
      { icon: '⏰', title: '朝活がおすすめ', text: '清水寺は朝6時から。朝は人が少なく写真映えも最高です' },
      { icon: '🚃', title: 'JR＋私鉄の使い分け', text: 'JR嵯峨野線で嵐山、京阪電車で伏見稲荷がスムーズ' },
      { icon: '🌸', title: '季節のイベント', text: '春は桜、秋は紅葉のライトアップが人気。事前チェックを忘れずに' }
    ],
    budget: { transport: 3000, food: 5000, admission: 2000, hotel: 8000 }
  },
  '沖縄': {
    mapQuery: '沖縄+観光',
    spots: {
      temples: ['首里城', '斎場御嶽', '波上宮', '中城城跡', '今帰仁城跡'],
      nature: ['美ら海水族館', '万座毛', '古宇利島', '備瀬のフクギ並木', 'ニライカナイ橋', '青の洞窟'],
      culture: ['国際通り散策', '壺屋やちむん通り', '琉球ガラス体験', '紅型染め体験', 'アメリカンビレッジ'],
      food: ['国際通り食べ歩き', '沖縄そばランチ', 'ステーキディナー', '海ぶどう丼', 'タコライスランチ', 'ブルーシールアイス'],
      shopping: ['国際通りショッピング', 'アメリカンビレッジ', 'DFS免税店', '牧志公設市場'],
      cafes: ['海カフェでまったり', '浜辺の茶屋', 'フルーツパーラー'],
      indoor: ['美ら海水族館', 'DMMかりゆし水族館', 'おきなわワールド鍾乳洞', '沖縄県立博物館'],
      kids: ['美ら海水族館', 'ナゴパイナップルパーク', 'おきなわワールド', 'ビオスの丘', 'ネオパークオキナワ']
    },
    tips: [
      { icon: '🚗', title: 'レンタカー必須', text: '公共交通が限られるので、レンタカーがベスト。早めの予約で格安に' },
      { icon: '☀️', title: '日焼け対策', text: '紫外線が本州の2倍！日焼け止め・帽子・サングラスは必須です' },
      { icon: '🐠', title: 'シュノーケル', text: '青の洞窟ツアーは大人気。前日予約OKですが、早めが安心' },
      { icon: '🌺', title: 'ベストシーズン', text: '海水浴は4〜10月。梅雨(5月下旬〜6月)を避けるのがおすすめ' },
      { icon: '💰', title: '節約テク', text: '道の駅や地元スーパーで沖縄食材を買って自炊もアリ' },
      { icon: '🏖️', title: 'ビーチ選び', text: '管理ビーチは設備◎、天然ビーチは静かで美しい。目的で選んで' }
    ],
    budget: { transport: 5000, food: 4000, admission: 2500, hotel: 7000 }
  },
  '北海道': {
    mapQuery: '北海道+札幌+観光',
    spots: {
      temples: ['北海道神宮', '五稜郭', '時計台', '旧北海道庁赤れんが庁舎', '小樽運河'],
      nature: ['富良野ラベンダー畑', '美瑛の丘', '支笏湖', '洞爺湖', '大通公園', '藻岩山夜景'],
      culture: ['白い恋人パーク', '北海道開拓の村', 'ニッカウヰスキー余市蒸溜所', '小樽オルゴール堂', 'サッポロビール博物館'],
      food: ['札幌ラーメン横丁', '二条市場で海鮮丼', 'ジンギスカンディナー', 'スープカレーランチ', '小樽寿司屋通り', 'シメパフェ'],
      shopping: ['狸小路商店街', '小樽堺町通り', '六花亭でお土産', '北菓楼でお買い物'],
      cafes: ['六花亭カフェ', '森彦本店', '小樽の洋菓子カフェ'],
      indoor: ['白い恋人パーク', 'サッポロビール博物館', '札幌市円山動物園', '北海道立近代美術館', '小樽水族館'],
      kids: ['旭山動物園', '札幌市円山動物園', '白い恋人パーク', 'ノーザンホースパーク', '小樽水族館']
    },
    tips: [
      { icon: '🧥', title: '防寒対策', text: '冬は-10℃以下に。ヒートテック重ね着＋防水ブーツが必須' },
      { icon: '🚗', title: '移動距離に注意', text: '北海道は広大！札幌〜富良野は車で2時間。計画的に' },
      { icon: '🦀', title: '海鮮の旬', text: 'カニは冬、ウニは夏が旬。二条市場や場外市場で新鮮な海鮮を' },
      { icon: '🌸', title: 'ベストシーズン', text: '夏(7-8月)はラベンダー、冬(12-2月)は雪まつりとスキー' },
      { icon: '💰', title: 'お得な切符', text: 'JR北海道フリーパスやドライブパスでお得に移動' },
      { icon: '🍺', title: 'ビール＆ウイスキー', text: 'サッポロビール園でジンギスカン＆ビールは定番中の定番' }
    ],
    budget: { transport: 5000, food: 5000, admission: 1500, hotel: 7500 }
  },
  '東京': {
    mapQuery: '東京+観光',
    spots: {
      temples: ['浅草寺', '明治神宮', '東京タワー', '東京スカイツリー', '皇居', '増上寺'],
      nature: ['新宿御苑', '上野恩賜公園', '代々木公園', 'お台場海浜公園', '井の頭恩賜公園'],
      culture: ['チームラボ', '渋谷スクランブル交差点', '秋葉原電気街', '下北沢散策', '谷根千散歩'],
      food: ['築地場外市場', '月島もんじゃストリート', '新宿思い出横丁', '渋谷横丁', '銀座高級寿司', 'ラーメン激戦区巡り'],
      shopping: ['銀座ショッピング', '原宿竹下通り', '表参道ブランド巡り', '東京駅一番街'],
      cafes: ['表参道カフェ巡り', 'ブルーボトル清澄白河', '谷中の古民家カフェ'],
      indoor: ['チームラボプラネッツ', '国立科学博物館', '東京都美術館', '六本木ヒルズ展望台', '東京ジョイポリス'],
      kids: ['東京ディズニーリゾート', 'キッザニア東京', '上野動物園', '日本科学未来館', 'サンシャイン水族館']
    },
    tips: [
      { icon: '🚃', title: '電車が最強', text: 'Suica/PASMOで乗り放題。東京メトロ24時間券(600円)がお得' },
      { icon: '🗼', title: 'エリアで回る', text: '浅草→上野、渋谷→原宿→表参道など、近いエリアをまとめて' },
      { icon: '🍣', title: '築地は朝イチ', text: '朝7-9時が活気あり。新鮮な海鮮丼は並んでも食べる価値あり' },
      { icon: '🌃', title: '夜景スポット', text: '東京タワー、スカイツリー、六本木ヒルズ展望台がおすすめ' },
      { icon: '💰', title: '節約テク', text: 'ぐるなびクーポンやランチセットを活用。コンビニグルメも侮れない' },
      { icon: '📱', title: 'アプリ活用', text: 'Yahoo!乗換案内とGoogleマップがあれば迷子知らず' }
    ],
    budget: { transport: 2000, food: 4500, admission: 2000, hotel: 9000 }
  },
  '大阪': {
    mapQuery: '大阪+観光',
    spots: {
      temples: ['大阪城', '住吉大社', '四天王寺', '通天閣', '太陽の塔'],
      nature: ['中之島公園', '箕面の滝', '大阪城公園', '天保山', '万博記念公園'],
      culture: ['道頓堀', '新世界', '天神橋筋商店街', '黒門市場', '法善寺横丁'],
      food: ['道頓堀たこ焼き食べ比べ', 'お好み焼きランチ', '新世界串カツ', '黒門市場食べ歩き', '北新地ディナー', 'りくろーおじさんチーズケーキ'],
      shopping: ['心斎橋筋商店街', 'グランフロント大阪', 'あべのハルカス', '天神橋筋商店街'],
      cafes: ['中崎町カフェ巡り', '北浜レトロカフェ', 'アメリカ村のおしゃれカフェ'],
      indoor: ['海遊館', 'あべのハルカス展望台', '大阪市立科学館', 'カップヌードルミュージアム', 'なんばグランド花月'],
      kids: ['USJ', '海遊館', 'キッズプラザ大阪', 'レゴランド・ディスカバリー', 'ニフレル']
    },
    tips: [
      { icon: '🐙', title: 'たこ焼き巡り', text: 'わなか、くくる、甲賀流など名店多数。食べ比べが楽しい！' },
      { icon: '🎭', title: 'お笑い文化', text: 'なんばグランド花月で本場の漫才を体験。当日券もあり' },
      { icon: '🚃', title: '1日乗車券', text: 'エンジョイエコカード(820円)で地下鉄・バス乗り放題＋観光施設割引' },
      { icon: '🌃', title: 'ナイトスポット', text: '道頓堀のネオン、あべのハルカスの夜景は必見' },
      { icon: '💰', title: '食い倒れ予算', text: '大阪グルメは安くて美味い！1食500〜1000円でも大満足' },
      { icon: '🏯', title: '歴史散策', text: '大阪城は天守閣＋公園で2時間。桜・紅葉シーズンは特におすすめ' }
    ],
    budget: { transport: 2000, food: 4000, admission: 2000, hotel: 7000 }
  }
};

// Default/generic destination template
const DEFAULT_DEST = {
  mapQuery: '',
  spots: {
    temples: ['メインの観光名所', '歴史的建造物', '神社・お寺巡り', '展望スポット'],
    nature: ['自然散策コース', '公園散歩', '景色が良いスポット'],
    culture: ['地元の文化体験', '伝統工芸体験', '街歩き'],
    food: ['地元の名物料理', 'ご当地グルメランチ', '地元の居酒屋ディナー', '名物スイーツ'],
    shopping: ['地元のお土産ショップ', '商店街散策'],
    cafes: ['地元の人気カフェ', 'ご当地カフェでひとやすみ'],
    indoor: ['地元の博物館', '美術館', '屋内施設'],
    kids: ['地元のファミリースポット', '子ども向け施設', '公園遊び']
  },
  tips: [
    { icon: '📱', title: 'Googleマップ活用', text: '初めての土地ではGoogleマップが最強の味方です' },
    { icon: '💰', title: '地元のスーパー', text: '地元のスーパーや道の駅でご当地食材をチェック' },
    { icon: '🚶', title: '歩きやすい靴', text: '観光は歩きが多い。履き慣れた靴が必須です' },
    { icon: '📷', title: '写真スポット', text: 'Instagramの位置タグで人気撮影スポットを事前チェック' }
  ],
  budget: { transport: 4000, food: 4500, admission: 2000, hotel: 8000 }
};

// --- Get destination data ---
function getDestData(dest) {
  for (const key of Object.keys(DESTINATIONS)) {
    if (dest.includes(key)) return { ...DESTINATIONS[key], name: key };
  }
  return { ...DEFAULT_DEST, name: dest, mapQuery: dest + '+観光' };
}

// --- Calculate trip days ---
function getTripDays(startDate, endDate) {
  if (!startDate || !endDate) return 2;
  const start = new Date(startDate);
  const end = new Date(endDate);
  const diff = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;
  return Math.max(1, Math.min(diff, 7));
}

// --- Generate itinerary ---
function generateItinerary(data, destData, days, planType) {
  const itinerary = [];
  const stamina = data.stamina;
  const isMorning = data.chronotype === 'morning';
  const isNight = data.chronotype === 'night';
  const usedSpots = new Set();

  for (let d = 0; d < days; d++) {
    const isFirst = d === 0;
    const isLast = d === days - 1;
    const dayItems = [];

    const pickSpot = (category, fallback) => {
      const list = destData.spots[category] || destData.spots[fallback] || ['観光スポット'];
      for (const s of list) {
        if (!usedSpots.has(s)) { usedSpots.add(s); return s; }
      }
      return list[Math.floor(Math.random() * list.length)];
    };

    // Adjust times based on plan type and preferences
    let morningStart = isMorning ? '07:00' : (isNight ? '09:30' : '08:30');
    if (planType === 'lowenergy') morningStart = '09:30';
    if (planType === 'kids') morningStart = '09:00';

    if (isFirst) {
      dayItems.push({
        time: morningStart,
        title: `${data.departure}を出発`,
        desc: `${destData.name}へ向けて出発！移動中は旅の計画を最終確認`,
        type: 'transport',
        cost: '', duration: ''
      });

      const arriveTime = addTime(morningStart, 150);
      dayItems.push({
        time: arriveTime,
        title: `${destData.name}に到着`,
        desc: 'ホテルに荷物を預けて身軽に観光スタート',
        type: 'transport',
        cost: '', duration: ''
      });

      dayItems.push({
        time: addTime(arriveTime, 30),
        title: planType === 'rain' ? pickSpot('indoor') : pickSpot('food'),
        desc: planType === 'rain' ? '雨でも楽しめる屋内スポットからスタート' : '到着したらまずは腹ごしらえ！地元の味を堪能',
        type: planType === 'rain' ? 'activity' : 'meal',
        cost: planType === 'budget' ? '〜800円' : '〜1,500円', duration: '約60分'
      });

      const mainSpot = planType === 'rain' ? pickSpot('indoor') :
                       planType === 'kids' ? pickSpot('kids') : pickSpot('temples');
      dayItems.push({
        time: addTime(arriveTime, 120),
        title: mainSpot,
        desc: getSpotDesc(mainSpot, planType),
        type: 'activity',
        cost: planType === 'budget' ? '無料〜500円' : '〜800円', duration: '約90分'
      });

      dayItems.push({
        time: addTime(arriveTime, 240),
        title: pickSpot('cafes'),
        desc: '歩き疲れたらカフェでひと息。ご当地スイーツもチェック',
        type: 'rest',
        cost: '〜600円', duration: '約30分'
      });

      if (stamina >= 3 && planType !== 'lowenergy') {
        const afterSpot = planType === 'rain' ? pickSpot('indoor') : pickSpot('culture');
        dayItems.push({
          time: addTime(arriveTime, 300),
          title: afterSpot,
          desc: getSpotDesc(afterSpot, planType),
          type: 'activity',
          cost: planType === 'budget' ? '無料' : '〜1,000円', duration: '約60分'
        });
      }

      dayItems.push({
        time: isNight ? '19:30' : '18:00',
        title: planType === 'budget' ? '地元のリーズナブルな食堂でディナー' : pickSpot('food'),
        desc: planType === 'budget' ? '地元の人に愛されるお店でコスパ◎の夕食' : '今日の締めくくりはご当地グルメで贅沢ディナー',
        type: 'meal',
        cost: planType === 'budget' ? '〜1,200円' : '〜3,000円', duration: '約75分'
      });

      dayItems.push({
        time: isNight ? '21:00' : '19:30',
        title: 'ホテルチェックイン・休憩',
        desc: planType === 'lowenergy' ? '早めに休んで明日に備えましょう' : '明日のプランを確認して早めに就寝',
        type: 'rest',
        cost: '', duration: ''
      });

    } else if (isLast) {
      dayItems.push({
        time: morningStart,
        title: planType === 'lowenergy' ? 'ゆっくりホテルで朝食' : 'ホテルで朝食＆チェックアウト準備',
        desc: '荷物をまとめてチェックアウト。ホテルに荷物を預けられるか確認',
        type: 'rest',
        cost: '', duration: '約60分'
      });

      dayItems.push({
        time: addTime(morningStart, 90),
        title: planType === 'rain' ? pickSpot('indoor') : pickSpot('shopping'),
        desc: '最後の観光＆お土産ショッピング。荷物が増えすぎないよう注意',
        type: 'activity',
        cost: planType === 'budget' ? '〜2,000円' : '〜3,000円', duration: '約90分'
      });

      dayItems.push({
        time: addTime(morningStart, 210),
        title: pickSpot('food'),
        desc: '旅の最後のランチ。心残りのないようお気に入りを',
        type: 'meal',
        cost: planType === 'budget' ? '〜1,000円' : '〜1,500円', duration: '約60分'
      });

      dayItems.push({
        time: addTime(morningStart, 300),
        title: `${destData.name}を出発 → ${data.departure}へ`,
        desc: 'お疲れさまでした！素敵な思い出を胸に帰路へ',
        type: 'transport',
        cost: '', duration: ''
      });

    } else {
      // Middle days
      dayItems.push({
        time: morningStart,
        title: planType === 'lowenergy' ? 'ゆっくり起床＆朝食' : (isMorning ? '早起きして朝活観光' : 'ホテルで朝食'),
        desc: planType === 'lowenergy' ? 'ゆっくり身支度を整えてから出発' : '朝食をしっかり食べてエネルギーチャージ',
        type: 'meal',
        cost: '', duration: '約45分'
      });

      const mainMorning = planType === 'rain' ? pickSpot('indoor') :
                          planType === 'kids' ? pickSpot('kids') :
                          planType === 'crowd' ? pickSpot('nature') : pickSpot('temples');
      dayItems.push({
        time: addTime(morningStart, 60),
        title: mainMorning,
        desc: getSpotDesc(mainMorning, planType),
        type: 'activity',
        cost: planType === 'budget' ? '無料〜500円' : '〜1,000円',
        duration: planType === 'lowenergy' ? '約60分' : '約120分'
      });

      dayItems.push({
        time: addTime(morningStart, 180),
        title: planType === 'budget' ? 'コスパ◎のランチスポット' : pickSpot('food'),
        desc: planType === 'budget' ? '地元の定食屋やチェーン店でリーズナブルに' : '地元で人気のランチスポットへ',
        type: 'meal',
        cost: planType === 'budget' ? '〜800円' : '〜1,500円', duration: '約60分'
      });

      if (planType !== 'lowenergy') {
        const afternoon1 = planType === 'rain' ? pickSpot('indoor') :
                          planType === 'kids' ? pickSpot('kids') : pickSpot('nature');
        dayItems.push({
          time: addTime(morningStart, 270),
          title: afternoon1,
          desc: getSpotDesc(afternoon1, planType),
          type: 'activity',
          cost: planType === 'budget' ? '無料' : '〜800円', duration: '約90分'
        });
      }

      dayItems.push({
        time: planType === 'lowenergy' ? '14:30' : '15:30',
        title: pickSpot('cafes'),
        desc: planType === 'lowenergy' ? 'ゆっくりカフェタイム。疲れたらホテルに戻ってもOK' : '午後のおやつタイム。散策の合間にリフレッシュ',
        type: 'rest',
        cost: '〜700円', duration: '約40分'
      });

      if (stamina >= 4 && planType !== 'lowenergy') {
        dayItems.push({
          time: '16:30',
          title: planType === 'rain' ? pickSpot('indoor') : pickSpot('culture'),
          desc: '体力に余裕があれば夕方の観光も。夕暮れ時は特に美しい',
          type: 'activity',
          cost: '〜800円', duration: '約60分'
        });
      }

      dayItems.push({
        time: isNight ? '19:30' : '18:00',
        title: planType === 'budget' ? '地元の居酒屋でリーズナブルディナー' : pickSpot('food'),
        desc: planType === 'budget' ? '地元の食材を使った居酒屋で乾杯' : '今日も一日お疲れさま。ご褒美ディナーを楽しんで',
        type: 'meal',
        cost: planType === 'budget' ? '〜2,000円' : '〜3,500円', duration: '約90分'
      });

      if (isNight && planType !== 'lowenergy' && planType !== 'kids') {
        dayItems.push({
          time: '21:00',
          title: 'ナイトスポット散策',
          desc: '夜の街を散策。ライトアップや夜景スポットも',
          type: 'activity',
          cost: '〜1,000円', duration: '約60分'
        });
      }

      dayItems.push({
        time: planType === 'lowenergy' ? '20:00' : (isNight ? '22:00' : '20:30'),
        title: 'ホテルに戻って休憩',
        desc: '今日の写真を整理して、明日のプランを確認',
        type: 'rest',
        cost: '', duration: ''
      });
    }

    itinerary.push({
      dayNum: d + 1,
      title: isFirst ? `${destData.name}到着日` : (isLast ? '最終日・帰路' : `${destData.name}満喫Day`),
      subtitle: isFirst ? '到着＆エリア散策' : (isLast ? 'お土産＆帰路' : `${d + 1}日目の冒険`),
      items: dayItems
    });
  }

  return itinerary;
}

function getSpotDesc(spot, planType) {
  const descs = {
    '清水寺': '京都を代表する世界遺産。清水の舞台からの眺めは圧巻です',
    '金閣寺': '金箔に輝く舎利殿は必見。池越しの景色が特に美しい',
    '伏見稲荷大社': '千本鳥居は京都随一のフォトスポット。頂上まで約2時間',
    '嵐山竹林': '幻想的な竹林の小径。早朝は人が少なくおすすめ',
    '錦市場食べ歩き': '京の台所で食べ歩き。漬物、湯葉、抹茶スイーツなど名物がずらり',
    '美ら海水族館': '世界最大級の水槽でジンベエザメに会える。所要時間は約2-3時間',
    '国際通り散策': '沖縄最大の繁華街。お土産、グルメ、音楽が楽しめる',
    '道頓堀': 'グリコの看板の前で記念撮影。たこ焼き・お好み焼きの食べ歩きを',
    '大阪城': '天守閣からの眺望は最高。城内の博物館も見ごたえあり',
    '浅草寺': '雷門をくぐって仲見世通りを散策。おみくじも引いてみて',
    '東京スカイツリー': '634mの展望台から東京一望。夜景も昼景もどちらも絶景',
    '札幌ラーメン横丁': '味噌ラーメンの聖地。8店舗が軒を連ねる昭和レトロな横丁',
  };
  return descs[spot] || `${spot}を楽しみましょう。${planType === 'kids' ? 'お子さんも楽しめるスポットです' : ''}`;
}

function addTime(timeStr, minutes) {
  const [h, m] = timeStr.split(':').map(Number);
  const total = h * 60 + m + minutes;
  const newH = Math.floor(total / 60) % 24;
  const newM = total % 60;
  return `${String(newH).padStart(2, '0')}:${String(newM).padStart(2, '0')}`;
}

// --- Budget calculation ---
function calcBudget(data, destData, days) {
  const mult = data.budget === 'low' ? 0.6 : data.budget === 'high' ? 1.5 : data.budget === 'luxury' ? 2.5 : 1;
  return {
    transport: Math.round(destData.budget.transport * days * mult),
    food: Math.round(destData.budget.food * days * mult),
    admission: Math.round(destData.budget.admission * days * mult),
    hotel: Math.round(destData.budget.hotel * (days - 1) * mult),
  };
}

// --- Display Results ---
function displayResults(data) {
  const destData = getDestData(data.destination || data.keyword);
  const days = getTripDays(data.startDate, data.endDate);

  // Header
  document.getElementById('resultTitle').textContent = `${destData.name} ${days > 1 ? (days - 1) + '泊' + days + '日' : '日帰り'}の旅`;
  document.getElementById('resultDates').textContent = data.startDate && data.endDate ?
    `${formatDate(data.startDate)} 〜 ${formatDate(data.endDate)}` : `${days}日間`;
  document.getElementById('resultPeople').textContent = `${data.people}人`;
  const budgetLabels = { low: '節約旅', medium: 'スタンダード', high: 'ちょっと贅沢', luxury: 'プレミアム' };
  document.getElementById('resultBudget').textContent = budgetLabels[data.budget] || 'スタンダード';

  // Generate all plan types
  const planTypes = [
    { key: 'main', label: 'メインプラン', badge: '' },
    { key: 'rain', label: '雨の日プラン', badge: 'rain' },
    { key: 'budget', label: '節約プラン', badge: 'budget' },
    { key: 'lowenergy', label: '省エネプラン', badge: 'lowenergy' },
    { key: 'crowd', label: '混雑回避プラン', badge: 'crowd' },
    { key: 'kids', label: '子連れプラン', badge: 'kids' }
  ];

  const badgeLabels = {
    rain: '☔ 雨の日でも楽しめる屋内中心プラン',
    budget: '💰 予算を抑えた賢い旅プラン',
    lowenergy: '🛋️ 体力温存でゆったり楽しむプラン',
    crowd: '🏃 混雑を避けてスムーズに回るプラン',
    kids: '👶 お子さまも一緒に楽しめるプラン'
  };

  let mainItineraryForMap = null;

  for (const plan of planTypes) {
    const itinerary = generateItinerary(data, destData, days, plan.key);
    if (plan.key === 'main') mainItineraryForMap = itinerary;
    const budget = calcBudget(data, destData, days);
    const container = document.getElementById(`tab-${plan.key}`);

    let html = '';

    if (plan.badge) {
      html += `<div class="alt-badge ${plan.badge}"><i class="fas fa-info-circle"></i> ${badgeLabels[plan.badge]}</div>`;
    }

    // Budget Summary
    const budgetMult = plan.key === 'budget' ? 0.6 : 1;
    html += `
      <div class="budget-card">
        <h3><i class="fas fa-calculator"></i> 予算の目安（1人あたり）</h3>
        <div class="budget-items">
          <div class="budget-item">
            <div class="amount">¥${(Math.round(budget.transport * budgetMult)).toLocaleString()}</div>
            <div class="label">交通費</div>
          </div>
          <div class="budget-item">
            <div class="amount">¥${(Math.round(budget.food * budgetMult)).toLocaleString()}</div>
            <div class="label">食事</div>
          </div>
          <div class="budget-item">
            <div class="amount">¥${(Math.round(budget.admission * budgetMult)).toLocaleString()}</div>
            <div class="label">観光・体験</div>
          </div>
          <div class="budget-item">
            <div class="amount">¥${(Math.round(budget.hotel * budgetMult)).toLocaleString()}</div>
            <div class="label">宿泊</div>
          </div>
        </div>
        <div class="budget-total">
          <div class="amount">¥${(Math.round((budget.transport + budget.food + budget.admission + budget.hotel) * budgetMult)).toLocaleString()}</div>
          <div class="label">合計目安</div>
        </div>
      </div>
    `;

    // Day Cards
    for (const day of itinerary) {
      html += `
        <div class="day-card">
          <div class="day-card-header">
            <div class="day-number">${day.dayNum}</div>
            <div>
              <h3>${day.title}</h3>
              <p>${day.subtitle}</p>
            </div>
          </div>
          <div class="timeline">
      `;

      for (const item of day.items) {
        html += `
          <div class="timeline-item ${item.type}">
            <div class="timeline-dot"></div>
            <div class="timeline-time">${item.time}</div>
            <div class="timeline-title">${item.title}</div>
            <div class="timeline-desc">${item.desc}</div>
            ${item.cost || item.duration ? `
              <div class="timeline-meta">
                ${item.cost ? `<span><i class="fas fa-yen-sign"></i> ${item.cost}</span>` : ''}
                ${item.duration ? `<span><i class="fas fa-clock"></i> ${item.duration}</span>` : ''}
              </div>
            ` : ''}
          </div>
        `;
      }

      html += '</div></div>';
    }

    container.innerHTML = html;
  }

  // Google Map - Route-based per day
  buildRouteMaps(mainItineraryForMap, destData);

  // Tips
  const tipsHtml = `
    <h2><i class="fas fa-lightbulb"></i> ${destData.name}旅行のコツ</h2>
    <div class="tips-grid">
      ${destData.tips.map(t => `
        <div class="tip-card">
          <div class="tip-icon">${t.icon}</div>
          <div>
            <h4>${t.title}</h4>
            <p>${t.text}</p>
          </div>
        </div>
      `).join('')}
    </div>
  `;
  document.getElementById('tipsSection').innerHTML = tipsHtml;

  // Packing List
  const packingCategories = [
    {
      icon: '👕',
      title: '衣類',
      items: ['着替え（' + days + '日分）', '下着・靴下', 'パジャマ', '歩きやすい靴',
              ...(data.rainPlan ? ['折りたたみ傘', 'レインコート'] : ['折りたたみ傘'])]
    },
    {
      icon: '🧴',
      title: '日用品',
      items: ['歯ブラシ', '充電器', 'モバイルバッテリー', '常備薬',
              ...(data.withKids ? ['おむつ', 'お着替え(子ども用)'] : [])]
    },
    {
      icon: '📄',
      title: '貴重品',
      items: ['財布', 'スマートフォン', '身分証明書', '保険証',
              ...(destData.name === '沖縄' ? ['運転免許証'] : [])]
    },
    {
      icon: '🎒',
      title: 'あると便利',
      items: ['エコバッグ', 'ジップロック', 'ウェットティッシュ', '絆創膏',
              ...(data.lightLuggage ? [] : ['ガイドブック', 'カメラ'])]
    }
  ];

  document.getElementById('packingSection').innerHTML = `
    <h2><i class="fas fa-suitcase"></i> 持ち物チェックリスト</h2>
    <div class="packing-grid">
      ${packingCategories.map(cat => `
        <div class="packing-category">
          <h4>${cat.icon} ${cat.title}</h4>
          <ul>${cat.items.map(item => `<li>${item}</li>`).join('')}</ul>
        </div>
      `).join('')}
    </div>
  `;

  // Show results
  document.getElementById('planner').style.display = 'none';
  document.getElementById('results').style.display = 'block';
  document.getElementById('results').scrollIntoView({ behavior: 'smooth' });
}

// --- Route Map Builder ---
function buildRouteMaps(itinerary, destData) {
  const dayTabsEl = document.getElementById('mapDayTabs');
  const mapContainerEl = document.getElementById('mapContainer');
  const spotsListEl = document.getElementById('mapSpotsList');

  // Extract spots per day (only activity/meal/rest spots with real place names)
  const genericTitles = ['ホテルチェックイン・休憩', 'ホテルに戻って休憩', '早起きして朝活観光',
    'ゆっくり起床＆朝食', 'ホテルで朝食', 'ホテルで朝食＆チェックアウト準備',
    'ゆっくりホテルで朝食', 'ナイトスポット散策', 'コスパ◎のランチスポット',
    '地元のリーズナブルな食堂でディナー', '地元の居酒屋でリーズナブルディナー'];

  const daySpots = itinerary.map(day => {
    const spots = [];
    for (const item of day.items) {
      const title = item.title;
      // Skip generic/transport titles and departure/arrival
      if (item.type === 'transport' && (title.includes('出発') || title.includes('到着'))) continue;
      if (genericTitles.includes(title)) continue;
      if (title.includes('を出発') || title.includes('へ')) continue;
      spots.push({ name: title, time: item.time, type: item.type });
    }
    return { dayNum: day.dayNum, title: day.title, spots };
  });

  // Build day tabs
  let tabsHtml = `<button class="map-day-tab active" onclick="switchMapDay(0, '${destData.name}')">
    <i class="fas fa-route"></i> <span class="tab-label">全行程</span>
  </button>`;
  daySpots.forEach((day, i) => {
    tabsHtml += `<button class="map-day-tab" onclick="switchMapDay(${i + 1}, '${destData.name}')">
      <span class="tab-label">Day ${day.dayNum}</span>
    </button>`;
  });
  dayTabsEl.innerHTML = tabsHtml;

  // Store spots data globally for tab switching
  window._mapDaySpots = daySpots;
  window._mapDestData = destData;

  // Show all-days route by default
  switchMapDay(0, destData.name);
}

function switchMapDay(dayIndex, destName) {
  const daySpots = window._mapDaySpots;
  const destData = window._mapDestData;
  const mapContainerEl = document.getElementById('mapContainer');
  const spotsListEl = document.getElementById('mapSpotsList');

  // Update active tab
  document.querySelectorAll('.map-day-tab').forEach((tab, i) => {
    tab.classList.toggle('active', i === dayIndex);
  });

  let spots;
  if (dayIndex === 0) {
    // All days combined
    spots = [];
    daySpots.forEach(day => {
      day.spots.forEach(s => {
        if (!spots.find(existing => existing.name === s.name)) {
          spots.push(s);
        }
      });
    });
  } else {
    spots = daySpots[dayIndex - 1].spots;
  }

  if (spots.length === 0) {
    mapContainerEl.innerHTML = '<div style="padding:3rem;text-align:center;color:#6C757D;">この日のスポットデータがありません</div>';
    spotsListEl.innerHTML = '';
    return;
  }

  // Build Google Maps directions URL
  // Format: https://www.google.com/maps/dir/place1/place2/place3/
  const spotNames = spots.map(s => s.name + ' ' + destName);
  const dirPath = spotNames.map(s => encodeURIComponent(s)).join('/');
  const mapsUrl = `https://www.google.com/maps/dir/${dirPath}/`;
  const embedUrl = `https://www.google.com/maps?saddr=${encodeURIComponent(spotNames[0])}&daddr=${spotNames.slice(1).map(s => encodeURIComponent(s)).join('+to:')}&output=embed`;

  mapContainerEl.innerHTML = `
    <iframe src="${embedUrl}"
            allowfullscreen loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>
  `;

  // Build spots list with numbered tags
  let spotsHtml = '';
  spots.forEach((s, i) => {
    const icon = s.type === 'meal' ? '🍽️' : s.type === 'rest' ? '☕' : '📍';
    spotsHtml += `<span class="map-spot-tag"><span class="spot-num">${i + 1}</span> ${icon} ${s.name}</span>`;
  });
  spotsHtml += `<a href="${mapsUrl}" target="_blank" rel="noopener" class="map-open-link">
    <i class="fas fa-external-link-alt"></i> Googleマップで開く
  </a>`;
  spotsListEl.innerHTML = spotsHtml;
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  const days = ['日', '月', '火', '水', '木', '金', '土'];
  return `${d.getMonth() + 1}/${d.getDate()}(${days[d.getDay()]})`;
}

// --- Tab switching ---
function switchTab(tabId) {
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.querySelector(`[data-tab="${tabId}"]`).classList.add('active');
  document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
  document.getElementById(`tab-${tabId}`).classList.add('active');
}

// --- Start Over ---
function startOver() {
  document.getElementById('results').style.display = 'none';
  document.getElementById('planner').style.display = 'block';
  showStep(1);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// --- Init ---
document.addEventListener('DOMContentLoaded', () => {
  // Set default dates
  const today = new Date();
  const nextWeek = new Date(today);
  nextWeek.setDate(today.getDate() + 14);
  const endTrip = new Date(nextWeek);
  endTrip.setDate(nextWeek.getDate() + 2);

  document.getElementById('startDate').value = nextWeek.toISOString().split('T')[0];
  document.getElementById('endDate').value = endTrip.toISOString().split('T')[0];
});
