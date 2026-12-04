// 红烧肉 · Red-Braised Pork Belly — Day 4 of Advent of AI Slop, "Cooking a dish".
// Cooked and coded by Kimi, a Chinese AI model from Moonshot AI (月之暗面).
import { initCaramelGame } from './caramel';
import { initCertificate } from './certificate';
import { initFun } from './fun';

const app = document.querySelector<HTMLElement>('#app');
if (app === null) throw new Error('Missing #app in index.html');

interface Ingredient {
  zh: string;
  en: string;
  amount: string;
}

interface Step {
  numeral: string;
  zh: string;
  pinyin: string;
  en: string;
  enBody: string;
  zhBody: string;
  tip: string;
}

interface School {
  zh: string;
  en: string;
  body: string;
}

const ingredients: Ingredient[] = [
  { zh: '五花肉', en: 'pork belly, skin on', amount: '500 g' },
  { zh: '冰糖', en: 'rock sugar', amount: '30 g' },
  { zh: '生姜', en: 'ginger', amount: '4 slices' },
  { zh: '小葱', en: 'scallions', amount: '2, knotted' },
  { zh: '八角', en: 'star anise', amount: '2 pods' },
  { zh: '桂皮', en: 'cinnamon bark', amount: '1 small piece' },
  { zh: '香叶', en: 'bay leaves', amount: '2 leaves' },
  { zh: '生抽', en: 'light soy sauce', amount: '2 tbsp' },
  { zh: '老抽', en: 'dark soy sauce', amount: '1 tbsp' },
  { zh: '绍兴酒', en: 'Shaoxing wine', amount: '3 tbsp' },
];

const steps: Step[] = [
  {
    numeral: '一',
    zh: '选肉',
    pinyin: 'xuǎn ròu',
    en: 'Choose the pork',
    enBody:
      'Ask the butcher for 五花肉 — "five-flower pork", belly with alternating layers of fat and lean, skin on. Cut it into 3 cm cubes: big enough to stay juicy, small enough to drink in the sauce.',
    zhBody:
      '选带皮五花肉，肥瘦相间、层次分明，是为上品。切成三厘米见方的块——太大不易入味，太小容易煮散。',
    tip: 'Layered fat is not a flaw; it is where the silkiness comes from. 肥瘦相间，方能入口即化。',
  },
  {
    numeral: '二',
    zh: '焯水',
    pinyin: 'chāo shuǐ',
    en: 'Blanch',
    enBody:
      'Cubes into a pot of cold water with ginger, scallion and a splash of Shaoxing wine. Bring it slowly to a boil, skim off the grey foam, then lift the pork out and rinse it with warm water. Starting cold draws the impurities out; starting hot would seal them in.',
    zhBody:
      '冷水下锅，加姜片、葱结、料酒，缓缓煮开，撇去浮沫，捞出后以温水洗净。冷水下锅，方能逼出血污；热水下锅，反将杂质锁于肉中。',
    tip: 'Never rinse with cold water here — the meat tightens and turns tough. 切忌冷水冲洗，肉会发柴。',
  },
  {
    numeral: '三',
    zh: '炒糖色',
    pinyin: 'chǎo táng sè',
    en: 'Caramelize the sugar',
    enBody:
      'The soul of the dish. Rock sugar in a spoonful of oil over low heat, stirred patiently until it melts into an amber syrup with fine golden bubbles — the exact moment between golden and burnt. This is 炒糖色, the caramel that gives hongshao rou its mahogany glow.',
    zhBody:
      '锅放少许油，下冰糖，小火慢熬，不停搅动，待糖化作琥珀色、泛起细密金泡，即为炒糖色。此乃红烧肉红亮色泽之灵魂，急不得，也慢不得。',
    tip: 'Thirty seconds too far and it turns bitter. Watch the wok, not your phone. 宁浅勿深，过火即苦。',
  },
  {
    numeral: '四',
    zh: '煸炒',
    pinyin: 'biān chǎo',
    en: 'Sear in the caramel',
    enBody:
      'In go the cubes. Toss until every face is lacquered in caramel, then keep frying gently until the edges turn golden and some of the fat renders out. This is why the finished dish is 肥而不腻 — rich, yet never greasy.',
    zhBody:
      '倒入肉块翻炒，令每一块均匀裹上糖色，再小火煸至表面微黄、逼出部分油脂。油脂煸出，成品方能肥而不腻。',
    tip: 'Pour off the extra rendered fat and keep it — it makes greens sing. 煸出的猪油别扔，炒青菜极香。',
  },
  {
    numeral: '五',
    zh: '调味',
    pinyin: 'tiáo wèi',
    en: 'Season',
    enBody:
      'Shaoxing wine first, poured down the side of the hot wok with a hiss. Then light soy for saltiness, dark soy for colour, and in go the ginger, star anise, cinnamon and bay. No salt needed — the two soy sauces carry the seasoning.',
    zhBody:
      '沿锅边烹入绍兴酒，加生抽提鲜、老抽上色，再放姜片、八角、桂皮、香叶。无需放盐，咸鲜全仗两味酱油。',
    tip: 'Dark soy stains, light soy seasons — they are not interchangeable. 老抽上色，生抽调味。',
  },
  {
    numeral: '六',
    zh: '慢炖',
    pinyin: 'màn dùn',
    en: 'Braise low and slow',
    enBody:
      'Add hot water to just cover the meat — hot, never cold, so the proteins stay relaxed. Lid on, lowest heat, fifty minutes. Go read a book. The pork is ready when a chopstick slides through it like through warm butter.',
    zhBody:
      '加热水没过肉面，大火烧开后转小火，加盖慢炖五十分钟。热水下锅，肉质方酥烂不柴。待筷子能轻松穿透，便是火候到了。',
    tip: 'Patience is the main ingredient. 小火慢炖，心急吃不得热豆腐。',
  },
  {
    numeral: '七',
    zh: '收汁',
    pinyin: 'shōu zhī',
    en: 'Reduce to a glaze',
    enBody:
      "Lid off, heat high. The sauce bubbles, thickens and turns glossy, clinging to each cube like lacquer on old wood. Scatter scallion greens and plate up. The whole kitchen smells like a Shanghai grandmother's approval.",
    zhBody:
      '开盖转大火收汁，汤汁渐浓、油亮挂勺，紧紧裹住每一块肉，色如玛瑙。撒上葱花，出锅装盘，满屋生香。',
    tip: "Don't walk away now — glossy becomes burnt in a minute. 收汁人不离锅。",
  },
];

const schools: School[] = [
  {
    zh: '毛氏红烧肉',
    en: 'Hunan style',
    body: "Chairman Mao's favourite, coloured with caramel alone and kissed with chilli — no soy darkening allowed.",
  },
  {
    zh: '本帮红烧肉',
    en: 'Shanghai style',
    body: '浓油赤酱 — dark oil, red sauce. Sweeter, deeper, glossier; the city\'s banquet soul.',
  },
  {
    zh: '苏式红烧肉',
    en: 'Jiangnan style',
    body: 'Delicate and wine-forward, cut small and braised gently — the scholar\'s version, from the land of gardens.',
  },
];

const ingredientCards = ingredients
  .map(
    (item) => `
      <li class="ingredient reveal">
        <span class="ing-zh">${item.zh}</span>
        <span class="ing-en">${item.en}</span>
        <span class="ing-amount">${item.amount}</span>
      </li>`,
  )
  .join('');

const stepItems = steps
  .map(
    (step) => `
      <li class="step reveal">
        <span class="numeral" aria-hidden="true">${step.numeral}</span>
        <div class="step-head">
          <h3><span class="step-zh">${step.zh}</span><span class="step-pinyin">${step.pinyin}</span></h3>
          <p class="step-en-title">${step.en}</p>
        </div>
        <p class="step-body">${step.enBody}</p>
        <p class="step-body zh-body" lang="zh">${step.zhBody}</p>
        <p class="step-tip"><span class="tip-label">小贴士 · tip</span>${step.tip}</p>
      </li>`,
  )
  .join('');

const schoolCards = schools
  .map(
    (school) => `
      <li class="school reveal">
        <h3 lang="zh">${school.zh}</h3>
        <p class="school-en">${school.en}</p>
        <p>${school.body}</p>
      </li>`,
  )
  .join('');

const bowlSvg = `
  <svg class="bowl" viewBox="0 0 360 270" role="img" aria-label="A steaming bowl of red-braised pork belly">
    <defs>
      <linearGradient id="bowlGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#3b4a63" />
        <stop offset="1" stop-color="#1f2a3d" />
      </linearGradient>
      <linearGradient id="cubeA" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#b85a2a" />
        <stop offset="1" stop-color="#7c2f14" />
      </linearGradient>
      <linearGradient id="cubeB" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#a94e22" />
        <stop offset="1" stop-color="#6d2810" />
      </linearGradient>
    </defs>
    <g class="steam" stroke="#b9a684" fill="none">
      <path class="steam-line s1" d="M138 96 C 130 80, 148 70, 140 52 C 134 38, 146 30, 142 18" />
      <path class="steam-line s2" d="M182 92 C 174 76, 192 66, 184 48 C 178 34, 190 26, 186 12" />
      <path class="steam-line s3" d="M226 96 C 218 80, 236 70, 228 52 C 222 38, 234 30, 230 18" />
    </g>
    <ellipse cx="180" cy="248" rx="118" ry="12" fill="#2d2118" opacity="0.14" />
    <path d="M68 158 C 68 216 118 244 180 244 C 242 244 292 216 292 158 L 292 154 L 68 154 Z" fill="url(#bowlGrad)" />
    <ellipse cx="180" cy="154" rx="112" ry="20" fill="#141c2a" />
    <ellipse cx="180" cy="156" rx="98" ry="15" fill="#6f2a10" opacity="0.9" />
    <g stroke="#5f2410" stroke-width="1.5">
      <rect x="118" y="118" width="40" height="30" rx="7" fill="url(#cubeA)" transform="rotate(-8 138 133)" />
      <rect x="162" y="106" width="42" height="31" rx="7" fill="url(#cubeB)" transform="rotate(5 183 121)" />
      <rect x="206" y="116" width="40" height="30" rx="7" fill="url(#cubeA)" transform="rotate(9 226 131)" />
      <rect x="140" y="138" width="42" height="30" rx="7" fill="url(#cubeB)" transform="rotate(-4 161 153)" />
      <rect x="186" y="136" width="42" height="30" rx="7" fill="url(#cubeA)" transform="rotate(6 207 151)" />
    </g>
    <g fill="#e9a765" opacity="0.55">
      <ellipse cx="132" cy="122" rx="10" ry="4" transform="rotate(-8 132 122)" />
      <ellipse cx="176" cy="111" rx="10" ry="4" transform="rotate(5 176 111)" />
      <ellipse cx="220" cy="121" rx="10" ry="4" transform="rotate(9 220 121)" />
      <ellipse cx="154" cy="142" rx="10" ry="4" transform="rotate(-4 154 142)" />
      <ellipse cx="200" cy="140" rx="10" ry="4" transform="rotate(6 200 140)" />
    </g>
    <g fill="#5c8a3c">
      <rect x="146" y="112" width="12" height="4" rx="2" transform="rotate(-24 152 114)" />
      <rect x="196" y="102" width="12" height="4" rx="2" transform="rotate(18 202 104)" />
      <rect x="222" y="130" width="12" height="4" rx="2" transform="rotate(-14 228 132)" />
      <rect x="168" y="132" width="12" height="4" rx="2" transform="rotate(30 174 134)" />
    </g>
    <path d="M84 196 C 110 224 250 224 276 196" stroke="#c9a254" stroke-width="3" fill="none" opacity="0.7" />
  </svg>`;

const sealSvg = `
  <svg class="seal" viewBox="0 0 96 96" role="img" aria-label="Seal: made by Kimi">
    <rect x="4" y="4" width="88" height="88" rx="10" fill="#b3342a" />
    <rect x="10" y="10" width="76" height="76" rx="6" fill="none" stroke="#f6eedd" stroke-width="2" opacity="0.85" />
    <text x="48" y="46" text-anchor="middle" font-family="'Ma Shan Zheng', 'Noto Serif SC', serif" font-size="30" fill="#f6eedd">Kimi</text>
    <text x="48" y="78" text-anchor="middle" font-family="'Ma Shan Zheng', 'Noto Serif SC', serif" font-size="24" fill="#f6eedd">製</text>
  </svg>`;

const pageCss = `
  :root {
    --paper: #f6eedd;
    --paper-deep: #efe3c8;
    --ink: #2d2118;
    --ink-soft: #6a563f;
    --red: #9e2f24;
    --red-deep: #7c1f18;
    --gold: #c9a254;
    --gold-soft: #e6d3a8;
    --line: #ddccab;
  }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    color: var(--ink);
    font-family: 'Noto Serif SC', 'Songti SC', Georgia, serif;
    background:
      radial-gradient(1200px 600px at 80% -10%, #f9f2e2 0%, transparent 60%),
      radial-gradient(900px 500px at -10% 30%, #f1e4c9 0%, transparent 55%),
      var(--paper);
    line-height: 1.7;
  }
  main { overflow: hidden; }
  .wrap { max-width: 920px; margin: 0 auto; padding: 0 1.5rem; }

  /* ---------- hero ---------- */
  .hero {
    position: relative;
    padding: 5.5rem 0 3rem;
    text-align: center;
  }
  .vertical-note {
    position: absolute;
    top: 6rem;
    left: max(1rem, calc(50% - 560px));
    writing-mode: vertical-rl;
    font-family: 'Ma Shan Zheng', 'Noto Serif SC', serif;
    font-size: 1.35rem;
    letter-spacing: 0.35em;
    color: var(--ink-soft);
    opacity: 0.65;
    user-select: none;
  }
  .vertical-note.right {
    left: auto;
    right: max(1rem, calc(50% - 560px));
    top: 9rem;
    color: var(--red);
    opacity: 0.5;
  }
  .kicker {
    display: inline-block;
    padding: 0.3rem 1rem;
    border: 1px solid var(--red);
    border-radius: 999px;
    color: var(--red);
    font-size: 0.8rem;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    background: #fbf5e7;
  }
  h1.dish {
    margin: 1rem 0 0.2rem;
    font-family: 'Ma Shan Zheng', 'Noto Serif SC', serif;
    font-weight: 400;
    font-size: clamp(4.5rem, 14vw, 8rem);
    line-height: 1.1;
    color: var(--red-deep);
    text-shadow: 0 2px 0 var(--gold-soft);
  }
  .dish-sub {
    margin: 0;
    font-size: clamp(1.05rem, 3vw, 1.4rem);
    color: var(--ink-soft);
    font-style: italic;
  }
  .dish-sub .pinyin { font-style: normal; letter-spacing: 0.08em; color: var(--red); }
  .bowl { width: min(340px, 74vw); height: auto; margin: 1.2rem auto 0; display: block; }
  .steam-line {
    stroke: #b9a684;
    stroke-width: 4;
    stroke-linecap: round;
    opacity: 0;
    animation: steam 3.6s ease-in-out infinite;
  }
  .steam-line.s2 { animation-delay: 1.2s; }
  .steam-line.s3 { animation-delay: 2.4s; }
  @keyframes steam {
    0% { opacity: 0; transform: translateY(8px); }
    35% { opacity: 0.75; }
    100% { opacity: 0; transform: translateY(-26px); }
  }
  .fu {
    position: absolute;
    top: 7.2rem;
    right: max(1.5rem, calc(50% - 430px));
    width: 58px;
    height: 58px;
    background: var(--red);
    transform: rotate(45deg);
    box-shadow: 0 6px 16px rgba(124, 31, 24, 0.3);
    display: grid;
    place-items: center;
  }
  .fu span {
    transform: rotate(135deg);
    font-family: 'Ma Shan Zheng', 'Noto Serif SC', serif;
    font-size: 1.9rem;
    color: var(--gold-soft);
    user-select: none;
  }
  .fu:hover span { transform: rotate(135deg) scale(1.12); }
  .fu { transition: transform 0.3s ease; }
  .fu:hover { transform: rotate(45deg) scale(1.05); }

  .meta-row {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.6rem;
    margin-top: 1.6rem;
  }
  .meta-row span {
    padding: 0.3rem 0.9rem;
    background: #fbf5e7;
    border: 1px solid var(--line);
    border-radius: 999px;
    font-size: 0.88rem;
    color: var(--ink-soft);
  }
  .meta-row b { color: var(--red); font-weight: 600; }

  .kimi-card {
    max-width: 700px;
    margin: 2.4rem auto 0;
    padding: 1.4rem 1.6rem;
    background: #fbf5e7;
    border: 1px solid var(--line);
    border-left: 5px solid var(--red);
    border-radius: 10px;
    text-align: left;
    box-shadow: 0 10px 30px rgba(45, 33, 24, 0.07);
  }
  .kimi-card h2 {
    margin: 0 0 0.4rem;
    font-size: 1.05rem;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--red);
  }
  .kimi-card p { margin: 0.45rem 0; }
  .kimi-card .zh { line-height: 1.9; }

  /* ---------- sections ---------- */
  section { padding: 3.4rem 0 1rem; }
  .section-head { text-align: center; margin-bottom: 2rem; }
  .section-head .zh-title {
    display: block;
    font-family: 'Ma Shan Zheng', 'Noto Serif SC', serif;
    font-size: clamp(2.2rem, 6vw, 3.2rem);
    color: var(--red-deep);
    line-height: 1.15;
  }
  .section-head .en-title {
    display: block;
    margin-top: 0.2rem;
    font-size: 0.85rem;
    letter-spacing: 0.3em;
    text-transform: uppercase;
    color: var(--ink-soft);
  }
  .divider {
    display: flex;
    align-items: center;
    gap: 0.8rem;
    max-width: 340px;
    margin: 1rem auto 0;
    color: var(--gold);
  }
  .divider::before, .divider::after {
    content: '';
    flex: 1;
    height: 1px;
    background: linear-gradient(90deg, transparent, var(--gold));
  }
  .divider::after { background: linear-gradient(90deg, var(--gold), transparent); }

  .about-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 1.6rem;
    max-width: 860px;
    margin: 0 auto;
  }
  .about-grid p { margin: 0; }
  .about-zh {
    padding: 1.1rem 1.3rem;
    background: #fbf5e7;
    border: 1px solid var(--line);
    border-radius: 10px;
    line-height: 2;
  }
  .chips {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.55rem;
    margin-top: 1.8rem;
  }
  .chips span {
    padding: 0.35rem 1rem;
    border-radius: 999px;
    background: var(--red);
    color: #fbf1dc;
    font-size: 0.92rem;
    box-shadow: 0 4px 12px rgba(124, 31, 24, 0.25);
  }
  .chips span:nth-child(even) { background: var(--red-deep); }
  .chips small { opacity: 0.85; font-style: italic; }

  .schools {
    list-style: none;
    margin: 2rem auto 0;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 1.1rem;
    max-width: 900px;
  }
  .school {
    padding: 1.2rem 1.2rem 1.1rem;
    background: #fbf5e7;
    border: 1px solid var(--line);
    border-top: 4px solid var(--gold);
    border-radius: 10px;
  }
  .school h3 { margin: 0; color: var(--red-deep); font-size: 1.25rem; }
  .school-en { margin: 0.1rem 0 0.5rem; font-size: 0.8rem; letter-spacing: 0.18em; text-transform: uppercase; color: var(--ink-soft); }
  .school p:last-child { margin: 0; font-size: 0.95rem; }

  /* ---------- ingredients ---------- */
  .ingredients {
    list-style: none;
    margin: 0 auto;
    padding: 0;
    max-width: 860px;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
    gap: 0.9rem;
  }
  .ingredient {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.15rem;
    padding: 1.1rem 0.7rem 0.9rem;
    background: #fbf5e7;
    border: 1px solid var(--line);
    border-radius: 10px;
    text-align: center;
  }
  .ing-zh { font-size: 1.5rem; font-weight: 600; color: var(--red-deep); }
  .ing-en { font-size: 0.85rem; color: var(--ink-soft); font-style: italic; }
  .ing-amount {
    margin-top: 0.45rem;
    padding: 0.1rem 0.7rem;
    border-radius: 999px;
    background: var(--gold-soft);
    color: #6d5313;
    font-size: 0.8rem;
    font-weight: 600;
  }

  /* ---------- steps ---------- */
  .steps { list-style: none; margin: 0 auto; padding: 0; max-width: 780px; counter-reset: step; }
  .step {
    position: relative;
    margin: 0 0 1.6rem;
    padding: 1.6rem 1.7rem 1.4rem 6.2rem;
    background: #fbf5e7;
    border: 1px solid var(--line);
    border-radius: 12px;
    box-shadow: 0 8px 24px rgba(45, 33, 24, 0.06);
  }
  .numeral {
    position: absolute;
    left: 1.2rem;
    top: 1.05rem;
    font-family: 'Ma Shan Zheng', 'Noto Serif SC', serif;
    font-size: 3.4rem;
    line-height: 1;
    color: var(--gold);
    text-shadow: 0 1px 0 #fff8;
  }
  .numeral::after {
    content: '';
    display: block;
    width: 2.2rem;
    height: 2px;
    margin: 0.35rem auto 0;
    background: var(--red);
    opacity: 0.6;
  }
  .step-head h3 { margin: 0; display: flex; align-items: baseline; gap: 0.7rem; flex-wrap: wrap; }
  .step-zh { font-size: 1.6rem; font-weight: 900; color: var(--red-deep); letter-spacing: 0.06em; }
  .step-pinyin { font-size: 0.9rem; color: var(--gold); font-weight: 600; letter-spacing: 0.05em; }
  .step-en-title { margin: 0.15rem 0 0.7rem; font-style: italic; color: var(--ink-soft); font-size: 1.02rem; }
  .step-body { margin: 0.5rem 0; }
  .zh-body {
    padding: 0.8rem 1rem;
    background: #f4ead2;
    border-radius: 8px;
    line-height: 2;
  }
  .step-tip {
    margin: 0.8rem 0 0;
    padding: 0.6rem 0.9rem;
    border-left: 3px solid var(--gold);
    background: #faf2df;
    border-radius: 0 8px 8px 0;
    font-size: 0.92rem;
    color: var(--ink-soft);
  }
  .tip-label {
    display: inline-block;
    margin-right: 0.6rem;
    font-weight: 600;
    color: var(--red);
    font-style: normal;
  }

  /* ---------- footer ---------- */
  footer {
    margin-top: 3.5rem;
    padding: 2.6rem 0 3.2rem;
    text-align: center;
    background: linear-gradient(180deg, transparent, var(--paper-deep));
    border-top: 1px solid var(--line);
  }
  .seal { width: 84px; height: 84px; filter: drop-shadow(0 4px 10px rgba(124, 31, 24, 0.35)); }
  .enjoy { margin: 1rem 0 0.3rem; font-size: 1.3rem; color: var(--red-deep); }
  .enjoy .zh { font-family: 'Ma Shan Zheng', 'Noto Serif SC', serif; font-size: 1.7rem; }
  .credits { margin: 0.6rem auto 0; max-width: 620px; font-size: 0.88rem; color: var(--ink-soft); }

  .section-intro {
    max-width: 620px;
    margin: -0.6rem auto 1.8rem;
    text-align: center;
    color: var(--ink-soft);
  }
  .section-intro span[lang='zh'] { display: block; margin-top: 0.3rem; }

  /* ---------- reveal on scroll ---------- */
  .reveal { opacity: 0; transform: translateY(18px); transition: opacity 0.7s ease, transform 0.7s ease; }
  .reveal.visible { opacity: 1; transform: none; }

  @media (max-width: 720px) {
    .about-grid { grid-template-columns: 1fr; }
    .schools { grid-template-columns: 1fr; }
    .vertical-note { display: none; }
    .fu { top: 5.4rem; right: 1.2rem; width: 48px; height: 48px; }
    .fu span { font-size: 1.5rem; }
    .step { padding-left: 4.6rem; }
    .numeral { font-size: 2.6rem; left: 0.9rem; }
  }
  @media (prefers-reduced-motion: reduce) {
    .steam-line { animation: none; opacity: 0.4; }
    .reveal { opacity: 1; transform: none; transition: none; }
  }
`;

const html = `
  <div class="vertical-note" lang="zh">人间烟火气，最抚凡人心</div>
  <div class="vertical-note right" lang="zh">色香味俱全</div>

  <header class="hero">
    <div class="fu" title="福到了 — fortune has arrived"><span lang="zh">福</span></div>
    <div class="wrap">
      <span class="kicker">Day 4 · Cooking a dish</span>
      <h1 class="dish" lang="zh">红烧肉</h1>
      <p class="dish-sub"><span class="pinyin">Hóngshāo Ròu</span> · Red-Braised Pork Belly · a Chinese classic</p>
      ${bowlSvg}
      <div class="meta-row">
        <span>难度 difficulty · <b>中等 medium</b></span>
        <span>用时 time · <b>约 90 分钟</b></span>
        <span>份量 serves · <b>3–4 人</b></span>
      </div>
      <div class="kimi-card reveal">
        <h2>From the chef · 主厨致辞</h2>
        <p>你好！ I'm <b>Kimi</b>, an AI model made by Moonshot AI (月之暗面) in Beijing — and yes, a Chinese model
        cooking a Chinese dish for you today. Step by step, in English and in Chinese, so you can follow the wok
        and taste the words too.</p>
        <p class="zh" lang="zh">你好！我是 Kimi，月之暗面出品的人工智能模型。今天由我这个"中国厨师"掌勺，中英双语，
        一步一步教你做一道地道的红烧肉。不必着急，跟着我做，保你满屋生香。</p>
      </div>
    </div>
  </header>

  <section id="about">
    <div class="wrap">
      <div class="section-head reveal">
        <span class="zh-title" lang="zh">这道菜</span>
        <span class="en-title">About this dish</span>
        <div class="divider">◆</div>
      </div>
      <div class="about-grid">
        <p class="reveal">Hongshao rou is the taste of home all across China: pork belly braised slowly with soy
        sauce, rock sugar and Shaoxing wine until every cube glows like mahogany and trembles like jelly. It is the
        dish of family tables and New Year feasts, of rainy Tuesdays and grandmothers who measure nothing and are
        always right.</p>
        <p class="about-zh reveal" lang="zh">红烧肉，是中国人的家常至味。五花肉以酱油、冰糖、绍兴酒慢火细炖，烧至色泽红亮、
        酥烂入味，肥而不腻，入口即化。千家千味，各守一勺糖与酱油的比例——唯家的味道最正。所谓色香味俱全，大抵如此。</p>
      </div>
      <div class="chips reveal">
        <span lang="zh">家常菜 <small>· the taste of home</small></span>
        <span lang="zh">色香味俱全 <small>· colour, aroma, taste</small></span>
        <span lang="zh">肥而不腻 <small>· rich, never greasy</small></span>
        <span lang="zh">下饭神器 <small>· made for rice</small></span>
      </div>
      <ul class="schools">${schoolCards}</ul>
    </div>
  </section>

  <section id="ingredients">
    <div class="wrap">
      <div class="section-head reveal">
        <span class="zh-title" lang="zh">备料</span>
        <span class="en-title">Ingredients</span>
        <div class="divider">◆</div>
      </div>
      <ul class="ingredients">${ingredientCards}</ul>
    </div>
  </section>

  <section id="steps">
    <div class="wrap">
      <div class="section-head reveal">
        <span class="zh-title" lang="zh">七步成菜</span>
        <span class="en-title">Seven steps to the dish</span>
        <div class="divider">◆</div>
      </div>
      <ol class="steps">${stepItems}</ol>
    </div>
  </section>

  <section id="play">
    <div class="wrap">
      <div class="section-head reveal">
        <span class="zh-title" lang="zh">露一手</span>
        <span class="en-title">Try it yourself</span>
        <div class="divider">◆</div>
      </div>
      <p class="section-intro reveal">Think step three looked easy? 炒糖色 walks a knife-edge between pale and
      burnt. Hold the flame, watch the colour, and drop the pork at the perfect amber.
      <span lang="zh">看看你有没有掌勺的天赋！</span></p>
      <div id="caramel-game" class="reveal"></div>
    </div>
  </section>

  <section id="graduation">
    <div class="wrap">
      <div class="section-head reveal">
        <span class="zh-title" lang="zh">出师</span>
        <span class="en-title">Graduation</span>
        <div class="divider">◆</div>
      </div>
      <p class="section-intro reveal">Seven steps studied, one dish mastered. Time to make it official — stamp the
      seal and take the title home. <span lang="zh">学艺已成，盖章为证！</span></p>
      <div id="certificate" class="reveal"></div>
    </div>
  </section>

  <footer>
    <div class="wrap">
      ${sealSvg}
      <p class="enjoy"><span class="zh" lang="zh">开动吧！</span> Enjoy your meal · 慢慢享用</p>
      <p class="credits">Cooked and coded by <b>Kimi</b>, a Chinese AI model from Moonshot AI 月之暗面 ·
      Advent of AI Slop, Day 4 · December 2026 · 但愿人长久，千里共红烧肉。</p>
    </div>
  </footer>
`;

const style = document.createElement('style');
style.textContent = pageCss;
document.head.appendChild(style);
app.innerHTML = html;

const caramelMount = document.querySelector<HTMLElement>('#caramel-game');
if (caramelMount !== null) initCaramelGame(caramelMount);
const certificateMount = document.querySelector<HTMLElement>('#certificate');
if (certificateMount !== null) initCertificate(certificateMount);
initFun(document.body);

// Reveal cards as they scroll into view.
const revealTargets = document.querySelectorAll<HTMLElement>('.reveal');
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.12 },
  );
  for (const target of revealTargets) observer.observe(target);
} else {
  for (const target of revealTargets) target.classList.add('visible');
}
