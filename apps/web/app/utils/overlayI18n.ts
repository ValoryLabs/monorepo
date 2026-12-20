import { resolveLocale } from '../i18n'

export type OverlayLocaleCode =
  | 'en'
  | 'ru'
  | 'es'
  | 'de'
  | 'pt'
  | 'fr'
  | 'tr'
  | 'zh'
  | 'ja'
  | 'ko'
export type OverlayLanguageSetting = 'auto' | OverlayLocaleCode

export const OVERLAY_LANGUAGES: ReadonlyArray<{
  code: OverlayLocaleCode
  name: string
  flag: string
}> = [
  { code: 'en', name: 'English', flag: '/flags/en.svg' },
  { code: 'ru', name: 'Русский', flag: '/flags/ru.svg' },
  { code: 'es', name: 'Español', flag: '/flags/es.svg' },
  { code: 'pt', name: 'Português (BR)', flag: '/flags/pt.svg' },
  { code: 'de', name: 'Deutsch', flag: '/flags/de.svg' },
  { code: 'fr', name: 'Français', flag: '/flags/fr.svg' },
  { code: 'tr', name: 'Türkçe', flag: '/flags/tr.svg' },
  { code: 'zh', name: '简体中文', flag: '/flags/zh.svg' },
  { code: 'ja', name: '日本語', flag: '/flags/ja.svg' },
  { code: 'ko', name: '한국어', flag: '/flags/ko.svg' },
]

export interface OverlayCopy {
  rating: string
  win: string
  lose: string
  winShort: string
  loseShort: string
  drawShort: string
  lastMatch: string
  last: string
  session: string
  form: string
  level: string
  winrate: string
  score: string
  performance: string
  rank: string
  peak: string
  now: string
  next: string
  topTier: string
  rrLeft: (rr: number) => string
  leaderboard: string
  waiting: string
  avg: string
  rrLast: string
  games: (count: number) => string
  actWins: (count: number) => string
  roadTo: string
  toGoal: string
  ranksLeft: (count: number) => string
  goalReached: string
  rankUp: string
  distinction: string
  winStreak: string
  loseStreak: string
}

const copies: Record<OverlayLocaleCode, OverlayCopy> = {
  en: {
    rating: 'RATING',
    win: 'Win',
    lose: 'Lose',
    winShort: 'W',
    loseShort: 'L',
    drawShort: 'D',
    lastMatch: 'Last match',
    last: 'Last',
    session: 'Session',
    form: 'Form',
    level: 'Level',
    winrate: 'Winrate',
    score: 'Score',
    performance: 'Performance',
    rank: 'Rank',
    peak: 'Peak',
    now: 'Now',
    next: 'Next',
    topTier: 'Top Tier',
    rrLeft: (rr) => `${rr} RR left`,
    leaderboard: 'Leaderboard',
    waiting: 'Waiting for first match',
    avg: 'AVG',
    rrLast: 'RR LAST',
    games: (n) => `${n} ${n === 1 ? 'game' : 'games'}`,
    actWins: (n) => `${n} ${n === 1 ? 'act win' : 'act wins'}`,
    roadTo: 'Road to',
    toGoal: 'To goal',
    ranksLeft: (n) => `${n} ${n === 1 ? 'tier' : 'tiers'} left`,
    goalReached: 'Goal reached',
    rankUp: 'Rank up',
    distinction: 'Distinction',
    winStreak: 'Win streak',
    loseStreak: 'Lose streak',
  },
  ru: {
    rating: 'РЕЙТИНГ',
    win: 'Победы',
    lose: 'Поражения',
    winShort: 'П',
    loseShort: 'Л',
    drawShort: 'Н',
    lastMatch: 'Последний матч',
    last: 'Посл.',
    session: 'Сессия',
    form: 'Форма',
    level: 'Уровень',
    winrate: 'Винрейт',
    score: 'Счёт',
    performance: 'Перфоманс',
    rank: 'Ранг',
    peak: 'Пик',
    now: 'Сейчас',
    next: 'Далее',
    topTier: 'Высший ранг',
    rrLeft: (rr) => `Осталось ${rr} RR`,
    leaderboard: 'Таблица',
    waiting: 'Ожидание первого матча',
    avg: 'СР.',
    rrLast: 'RR ПОСЛ.',
    games: (n) => {
      const m10 = n % 10
      const m100 = n % 100
      if (m10 === 1 && m100 !== 11) return `${n} игра`
      if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return `${n} игры`
      return `${n} игр`
    },
    actWins: (n) => {
      const m10 = n % 10
      const m100 = n % 100
      if (m10 === 1 && m100 !== 11) return `${n} победа в акте`
      if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return `${n} победы в акте`
      return `${n} побед в акте`
    },
    roadTo: 'Путь до',
    toGoal: 'До цели',
    ranksLeft: (n) => {
      const m10 = n % 10
      const m100 = n % 100
      if (m10 === 1 && m100 !== 11) return `Остался ${n} ранг`
      if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return `Осталось ${n} ранга`
      return `Осталось ${n} рангов`
    },
    goalReached: 'Цель достигнута',
    rankUp: 'Повышение',
    distinction: 'Отличие',
    winStreak: 'Серия побед',
    loseStreak: 'Серия поражений',
  },
  es: {
    rating: 'RANGO',
    win: 'Vict.',
    lose: 'Derr.',
    winShort: 'V',
    loseShort: 'D',
    drawShort: 'E',
    lastMatch: 'Última partida',
    last: 'Últ.',
    session: 'Sesión',
    form: 'Forma',
    level: 'Nivel',
    winrate: 'Victorias',
    score: 'Marcador',
    performance: 'Rendimiento',
    rank: 'Rango',
    peak: 'Pico',
    now: 'Actual',
    next: 'Sig.',
    topTier: 'Rango máx.',
    rrLeft: (rr) => `Faltan ${rr} RR`,
    leaderboard: 'Clasificación',
    waiting: 'Esperando primera partida',
    avg: 'PROM.',
    rrLast: 'RR ÚLT.',
    games: (n) => `${n} ${n === 1 ? 'partida' : 'partidas'}`,
    actWins: (n) => `${n} ${n === 1 ? 'victoria en el acto' : 'victorias en el acto'}`,
    roadTo: 'Camino a',
    toGoal: 'Meta',
    ranksLeft: (n) => `Faltan ${n} ${n === 1 ? 'rango' : 'rangos'}`,
    goalReached: 'Meta alcanzada',
    rankUp: 'Subiste de rango',
    distinction: 'Distinción',
    winStreak: 'Racha de victorias',
    loseStreak: 'Racha de derrotas',
  },
  de: {
    rating: 'WERTUNG',
    win: 'Sieg',
    lose: 'Nied.',
    winShort: 'S',
    loseShort: 'N',
    drawShort: 'U',
    lastMatch: 'Letztes Match',
    last: 'Letzt.',
    session: 'Session',
    form: 'Form',
    level: 'Level',
    winrate: 'Siegrate',
    score: 'Ergebnis',
    performance: 'Leistung',
    rank: 'Rang',
    peak: 'Peak',
    now: 'Jetzt',
    next: 'Nächst.',
    topTier: 'Höchster Rang',
    rrLeft: (rr) => `Noch ${rr} RR`,
    leaderboard: 'Rangliste',
    waiting: 'Warte auf erstes Match',
    avg: 'Ø',
    rrLast: 'RR LETZT.',
    games: (n) => `${n} ${n === 1 ? 'Spiel' : 'Spiele'}`,
    actWins: (n) => `${n} ${n === 1 ? 'Akt-Sieg' : 'Akt-Siege'}`,
    roadTo: 'Weg zu',
    toGoal: 'Ziel',
    ranksLeft: (n) => `Noch ${n} ${n === 1 ? 'Rang' : 'Ränge'}`,
    goalReached: 'Ziel erreicht',
    rankUp: 'Rangaufstieg',
    distinction: 'Auszeichnung',
    winStreak: 'Siegesserie',
    loseStreak: 'Niederlagenserie',
  },
  pt: {
    rating: 'CLASSIFICAÇÃO',
    win: 'Vit.',
    lose: 'Derr.',
    winShort: 'V',
    loseShort: 'D',
    drawShort: 'E',
    lastMatch: 'Última partida',
    last: 'Últ.',
    session: 'Sessão',
    form: 'Forma',
    level: 'Nível',
    winrate: 'Vitórias',
    score: 'Placar',
    performance: 'Desempenho',
    rank: 'Ranque',
    peak: 'Pico',
    now: 'Atual',
    next: 'Próx.',
    topTier: 'Ranque máx.',
    rrLeft: (rr) => `Faltam ${rr} RR`,
    leaderboard: 'Ranking',
    waiting: 'Aguardando primeira partida',
    avg: 'MÉD.',
    rrLast: 'RR ÚLT.',
    games: (n) => `${n} ${n === 1 ? 'partida' : 'partidas'}`,
    actWins: (n) => `${n} ${n === 1 ? 'vitória no ato' : 'vitórias no ato'}`,
    roadTo: 'Rumo a',
    toGoal: 'Meta',
    ranksLeft: (n) => `Faltam ${n} ${n === 1 ? 'ranque' : 'ranques'}`,
    goalReached: 'Meta atingida',
    rankUp: 'Subiu de ranque',
    distinction: 'Destaque',
    winStreak: 'Sequência de vitórias',
    loseStreak: 'Sequência de derrotas',
  },
  fr: {
    rating: 'CLASSEMENT',
    win: 'Vict.',
    lose: 'Déf.',
    winShort: 'V',
    loseShort: 'D',
    drawShort: 'N',
    lastMatch: 'Dernier match',
    last: 'Dern.',
    session: 'Session',
    form: 'Forme',
    level: 'Niveau',
    winrate: 'Victoires',
    score: 'Score',
    performance: 'Performance',
    rank: 'Rang',
    peak: 'Pic',
    now: 'Actuel',
    next: 'Suiv.',
    topTier: 'Rang max.',
    rrLeft: (rr) => `Reste ${rr} RR`,
    leaderboard: 'Classement',
    waiting: 'En attente du 1er match',
    avg: 'MOY.',
    rrLast: 'RR DERN.',
    games: (n) => `${n} ${n === 1 ? 'partie' : 'parties'}`,
    actWins: (n) => `${n} ${n === 1 ? "victoire d'acte" : "victoires d'acte"}`,
    roadTo: 'En route vers',
    toGoal: 'Objectif',
    ranksLeft: (n) => `Reste ${n} ${n === 1 ? 'rang' : 'rangs'}`,
    goalReached: 'Objectif atteint',
    rankUp: 'Promotion',
    distinction: 'Distinction',
    winStreak: 'Série de victoires',
    loseStreak: 'Série de défaites',
  },
  tr: {
    rating: 'DERECE',
    win: 'Gal.',
    lose: 'Mağ.',
    winShort: 'G',
    loseShort: 'M',
    drawShort: 'B',
    lastMatch: 'Son maç',
    last: 'Son',
    session: 'Oturum',
    form: 'Form',
    level: 'Seviye',
    winrate: 'Kazanma',
    score: 'Skor',
    performance: 'Performans',
    rank: 'Kademe',
    peak: 'Zirve',
    now: 'Güncel',
    next: 'Sıradaki',
    topTier: 'En yüksek',
    rrLeft: (rr) => `${rr} KP kaldı`,
    leaderboard: 'Sıralama',
    waiting: 'İlk maç bekleniyor',
    avg: 'ORT.',
    rrLast: 'SON KP',
    games: (n) => `${n} maç`,
    actWins: (n) => `Kısımda ${n} galibiyet`,
    roadTo: 'Hedef',
    toGoal: 'Hedefe',
    ranksLeft: (n) => `${n} kademe kaldı`,
    goalReached: 'Hedefe ulaşıldı',
    rankUp: 'Kademe atlandı',
    distinction: 'Başarı',
    winStreak: 'Galibiyet serisi',
    loseStreak: 'Mağlubiyet serisi',
  },
  zh: {
    rating: '段位分',
    win: '胜',
    lose: '负',
    winShort: '胜',
    loseShort: '负',
    drawShort: '平',
    lastMatch: '上局',
    last: '上局',
    session: '本场',
    form: '状态',
    level: '等级',
    winrate: '胜率',
    score: '比分',
    performance: '表现',
    rank: '段位',
    peak: '最高',
    now: '当前',
    next: '下阶',
    topTier: '最高段位',
    rrLeft: (rr) => `还差 ${rr} 分`,
    leaderboard: '排行榜',
    waiting: '等待首场比赛',
    avg: '平均',
    rrLast: '上局分差',
    games: (n) => `${n} 场`,
    actWins: (n) => `赛季胜场 ${n}`,
    roadTo: '目标',
    toGoal: '距离目标',
    ranksLeft: (n) => `还差 ${n} 段`,
    goalReached: '已达成目标',
    rankUp: '段位晋升',
    distinction: '高光表现',
    winStreak: '连胜',
    loseStreak: '连败',
  },
  ja: {
    rating: 'ランク',
    win: '勝',
    lose: '敗',
    winShort: 'W',
    loseShort: 'L',
    drawShort: 'D',
    lastMatch: '前戦',
    last: '前戦',
    session: '配信中',
    form: '調子',
    level: 'Lv',
    winrate: '勝率',
    score: 'スコア',
    performance: '戦績',
    rank: 'ランク',
    peak: '最高',
    now: '現在',
    next: '次へ',
    topTier: '最高ランク',
    rrLeft: (rr) => `あと ${rr} RR`,
    leaderboard: 'リーダーボード',
    waiting: '最初の試合を待機中',
    avg: '平均',
    rrLast: '前戦 RR',
    games: (n) => `${n}戦`,
    actWins: (n) => `Act勝利 ${n}`,
    roadTo: '目標',
    toGoal: '目標まで',
    ranksLeft: (n) => `あと ${n} ティア`,
    goalReached: '目標達成',
    rankUp: 'ランクアップ',
    distinction: '優秀成績',
    winStreak: '連勝中',
    loseStreak: '連敗中',
  },
  ko: {
    rating: '티어',
    win: '승',
    lose: '패',
    winShort: 'W',
    loseShort: 'L',
    drawShort: 'D',
    lastMatch: '최근 경기',
    last: '최근',
    session: '세션',
    form: '폼',
    level: '레벨',
    winrate: '승률',
    score: '점수',
    performance: '퍼포먼스',
    rank: '티어',
    peak: '최고',
    now: '현재',
    next: '다음',
    topTier: '최고 티어',
    rrLeft: (rr) => `${rr} RR 남음`,
    leaderboard: '순위표',
    waiting: '첫 경기 대기 중',
    avg: '평균',
    rrLast: '최근 RR',
    games: (n) => `${n}경기`,
    actWins: (n) => `액트 승리 ${n}`,
    roadTo: '목표',
    toGoal: '목표까지',
    ranksLeft: (n) => `${n}티어 남음`,
    goalReached: '목표 달성',
    rankUp: '승급',
    distinction: '우수 기록',
    winStreak: '연승',
    loseStreak: '연패',
  },
}

function matchOverlayLocale(value?: string | null): OverlayLocaleCode | undefined {
  const code = value?.toLowerCase().split(/[-,;]/)[0]
  return OVERLAY_LANGUAGES.find((lang) => lang.code === code)?.code
}

export function resolveOverlayLocale(
  setting?: string | null,
  fallback?: string | null,
): OverlayLocaleCode {
  if (setting && setting !== 'auto') {
    const explicit = matchOverlayLocale(setting)
    if (explicit) return explicit
  }
  return matchOverlayLocale(fallback) ?? resolveLocale(fallback) ?? 'en'
}

export function getOverlayCopy(setting?: string | null, fallback?: string | null): OverlayCopy {
  return copies[resolveOverlayLocale(setting, fallback)]
}

type RankKey =
  | 'unranked'
  | 'iron'
  | 'bronze'
  | 'silver'
  | 'gold'
  | 'platinum'
  | 'diamond'
  | 'ascendant'
  | 'immortal'
  | 'radiant'

const rankNames: Record<OverlayLocaleCode, Record<RankKey, string>> = {
  en: {
    unranked: 'Unranked',
    iron: 'Iron',
    bronze: 'Bronze',
    silver: 'Silver',
    gold: 'Gold',
    platinum: 'Platinum',
    diamond: 'Diamond',
    ascendant: 'Ascendant',
    immortal: 'Immortal',
    radiant: 'Radiant',
  },
  ru: {
    unranked: 'Без ранга',
    iron: 'Железо',
    bronze: 'Бронза',
    silver: 'Серебро',
    gold: 'Золото',
    platinum: 'Платина',
    diamond: 'Алмаз',
    ascendant: 'Расцвет',
    immortal: 'Бессмертный',
    radiant: 'Радиант',
  },
  es: {
    unranked: 'Sin rango',
    iron: 'Hierro',
    bronze: 'Bronce',
    silver: 'Plata',
    gold: 'Oro',
    platinum: 'Platino',
    diamond: 'Diamante',
    ascendant: 'Ascendente',
    immortal: 'Inmortal',
    radiant: 'Radiante',
  },
  de: {
    unranked: 'Keine Wertung',
    iron: 'Eisen',
    bronze: 'Bronze',
    silver: 'Silber',
    gold: 'Gold',
    platinum: 'Platin',
    diamond: 'Diamant',
    ascendant: 'Aszendent',
    immortal: 'Unsterblich',
    radiant: 'Radiant',
  },
  pt: {
    unranked: 'Sem Ranque',
    iron: 'Ferro',
    bronze: 'Bronze',
    silver: 'Prata',
    gold: 'Ouro',
    platinum: 'Platina',
    diamond: 'Diamante',
    ascendant: 'Ascendente',
    immortal: 'Imortal',
    radiant: 'Radiante',
  },
  fr: {
    unranked: 'Non classé',
    iron: 'Fer',
    bronze: 'Bronze',
    silver: 'Argent',
    gold: 'Or',
    platinum: 'Platine',
    diamond: 'Diamant',
    ascendant: 'Ascendant',
    immortal: 'Immortel',
    radiant: 'Radiant',
  },
  tr: {
    unranked: 'Derecesiz',
    iron: 'Demir',
    bronze: 'Bronz',
    silver: 'Gümüş',
    gold: 'Altın',
    platinum: 'Platin',
    diamond: 'Elmas',
    ascendant: 'Yücelik',
    immortal: 'Ölümsüzlük',
    radiant: 'Radyant',
  },
  zh: {
    unranked: '未定级',
    iron: '黑铁',
    bronze: '青铜',
    silver: '白银',
    gold: '黄金',
    platinum: '铂金',
    diamond: '钻石',
    ascendant: '超凡入圣',
    immortal: '神话',
    radiant: '赋能战魂',
  },
  ja: {
    unranked: 'アンランク',
    iron: 'アイアン',
    bronze: 'ブロンズ',
    silver: 'シルバー',
    gold: 'ゴールド',
    platinum: 'プラチナ',
    diamond: 'ダイヤモンド',
    ascendant: 'アセンダント',
    immortal: 'イモータル',
    radiant: 'レディアント',
  },
  ko: {
    unranked: '언랭크',
    iron: '아이언',
    bronze: '브론즈',
    silver: '실버',
    gold: '골드',
    platinum: '플래티넘',
    diamond: '다이아몬드',
    ascendant: '초월자',
    immortal: '불멸',
    radiant: '레디언트',
  },
}

const shortRankNames: Record<OverlayLocaleCode, Record<RankKey, string>> = {
  en: {
    unranked: 'UNR',
    iron: 'IRN',
    bronze: 'BRZ',
    silver: 'SLV',
    gold: 'GLD',
    platinum: 'PLA',
    diamond: 'DIA',
    ascendant: 'ASC',
    immortal: 'IMM',
    radiant: 'RAD',
  },
  ru: {
    unranked: 'Б/Р',
    iron: 'ЖЕЛ',
    bronze: 'БРЗ',
    silver: 'СЕР',
    gold: 'ЗОЛ',
    platinum: 'ПЛА',
    diamond: 'АЛМ',
    ascendant: 'РАС',
    immortal: 'БЕС',
    radiant: 'РАД',
  },
  es: {
    unranked: 'S/R',
    iron: 'HIE',
    bronze: 'BRO',
    silver: 'PLA',
    gold: 'ORO',
    platinum: 'PLT',
    diamond: 'DIA',
    ascendant: 'ASC',
    immortal: 'INM',
    radiant: 'RAD',
  },
  de: {
    unranked: 'K/W',
    iron: 'EIS',
    bronze: 'BRZ',
    silver: 'SIL',
    gold: 'GLD',
    platinum: 'PLT',
    diamond: 'DIA',
    ascendant: 'ASZ',
    immortal: 'UNS',
    radiant: 'RAD',
  },
  pt: {
    unranked: 'S/R',
    iron: 'FER',
    bronze: 'BRO',
    silver: 'PRA',
    gold: 'OUR',
    platinum: 'PLT',
    diamond: 'DIA',
    ascendant: 'ASC',
    immortal: 'IMO',
    radiant: 'RAD',
  },
  fr: {
    unranked: 'N/C',
    iron: 'FER',
    bronze: 'BRZ',
    silver: 'ARG',
    gold: 'OR',
    platinum: 'PLT',
    diamond: 'DIA',
    ascendant: 'ASC',
    immortal: 'IMM',
    radiant: 'RAD',
  },
  tr: {
    unranked: 'DER',
    iron: 'DEM',
    bronze: 'BRZ',
    silver: 'GÜM',
    gold: 'ALT',
    platinum: 'PLT',
    diamond: 'ELM',
    ascendant: 'YÜC',
    immortal: 'ÖLM',
    radiant: 'RAD',
  },
  zh: {
    unranked: '未定',
    iron: '黑铁',
    bronze: '青铜',
    silver: '白银',
    gold: '黄金',
    platinum: '铂金',
    diamond: '钻石',
    ascendant: '超凡',
    immortal: '神话',
    radiant: '赋能',
  },
  ja: {
    unranked: 'UNR',
    iron: 'IRN',
    bronze: 'BRZ',
    silver: 'SLV',
    gold: 'GLD',
    platinum: 'PLA',
    diamond: 'DIA',
    ascendant: 'ASC',
    immortal: 'IMM',
    radiant: 'RAD',
  },
  ko: {
    unranked: '언랭',
    iron: '아이언',
    bronze: '브론즈',
    silver: '실버',
    gold: '골드',
    platinum: '플래',
    diamond: '다이아',
    ascendant: '초월',
    immortal: '불멸',
    radiant: '레디',
  },
}

const rankKeys: readonly RankKey[] = [
  'unranked',
  'iron',
  'bronze',
  'silver',
  'gold',
  'platinum',
  'diamond',
  'ascendant',
  'immortal',
  'radiant',
]

function parseRankName(rank?: string | null): { key: RankKey | null; num: string } {
  const raw = (rank || 'Unranked').trim()
  const match = raw.match(/^([A-Za-z]+)(?:\s+(\d+))?$/)
  if (!match) return { key: null, num: '' }
  const lower = match[1]!.toLowerCase() as RankKey
  return {
    key: rankKeys.includes(lower) ? lower : null,
    num: match[2] ?? '',
  }
}

export function localizeRank(
  rank: string | undefined,
  setting?: string | null,
  fallback?: string | null,
): string {
  const locale = resolveOverlayLocale(setting, fallback)
  const { key, num } = parseRankName(rank)
  if (!key) return (rank || rankNames[locale].unranked).trim()
  const name = rankNames[locale][key]
  return num ? `${name} ${num}` : name
}

export function localizeShortRank(
  rank: string | undefined,
  setting?: string | null,
  fallback?: string | null,
): string {
  const locale = resolveOverlayLocale(setting, fallback)
  const { key, num } = parseRankName(rank)
  if (!key) return (rank || shortRankNames[locale].unranked).trim().slice(0, 6).toUpperCase()
  const abbr = shortRankNames[locale][key]
  return num ? `${abbr} ${num}` : abbr
}

export type RoleKey = 'duelist' | 'controller' | 'initiator' | 'sentinel'

const roleNames: Record<OverlayLocaleCode, Record<RoleKey, string>> = {
  en: {
    duelist: 'Duelist',
    controller: 'Controller',
    initiator: 'Initiator',
    sentinel: 'Sentinel',
  },
  ru: {
    duelist: 'Дуэлянт',
    controller: 'Специалист',
    initiator: 'Зачинщик',
    sentinel: 'Страж',
  },
  es: {
    duelist: 'Duelista',
    controller: 'Controlador',
    initiator: 'Iniciador',
    sentinel: 'Centinela',
  },
  de: {
    duelist: 'Duellant',
    controller: 'Taktiker',
    initiator: 'Initiator',
    sentinel: 'Wächter',
  },
  pt: {
    duelist: 'Duelista',
    controller: 'Controlador',
    initiator: 'Iniciador',
    sentinel: 'Sentinela',
  },
  fr: {
    duelist: 'Duelliste',
    controller: 'Contrôleur',
    initiator: 'Initiateur',
    sentinel: 'Sentinelle',
  },
  tr: {
    duelist: 'Düellocu',
    controller: 'Kontrol Uzmanı',
    initiator: 'Öncü',
    sentinel: 'Gözcü',
  },
  zh: {
    duelist: '决斗',
    controller: '控场',
    initiator: '先锋',
    sentinel: '哨卫',
  },
  ja: {
    duelist: 'デュエリスト',
    controller: 'コントローラー',
    initiator: 'イニシエーター',
    sentinel: 'センチネル',
  },
  ko: {
    duelist: '타격대',
    controller: '전략가',
    initiator: '척후대',
    sentinel: '감시자',
  },
}

export function localizeRole(
  role: RoleKey,
  setting?: string | null,
  fallback?: string | null,
): string {
  const locale = resolveOverlayLocale(setting, fallback)
  return roleNames[locale][role]
}

export interface OverlayEventCopy {
  rankUp: string
  derank: string
  victory: string
  defeat: string
  winStreak: string
  onFire: string
  shieldTitle: (count: number) => string
}

const eventCopies: Record<OverlayLocaleCode, OverlayEventCopy> = {
  en: {
    rankUp: 'RANK UP',
    derank: 'DERANK',
    victory: 'VICTORY',
    defeat: 'DEFEAT',
    winStreak: 'WIN STREAK',
    onFire: 'ON FIRE',
    shieldTitle: (n) => `Rank Protection Shield ×${n}`,
  },
  ru: {
    rankUp: 'ПОВЫШЕНИЕ',
    derank: 'ПОНИЖЕНИЕ',
    victory: 'ПОБЕДА',
    defeat: 'ПОРАЖЕНИЕ',
    winStreak: 'СЕРИЯ ПОБЕД',
    onFire: 'В УДАРЕ',
    shieldTitle: (n) => `Щит защиты ранга ×${n}`,
  },
  es: {
    rankUp: 'ASCENSO',
    derank: 'DESCENSO',
    victory: 'VICTORIA',
    defeat: 'DERROTA',
    winStreak: 'RACHA',
    onFire: 'EN RACHA',
    shieldTitle: (n) => `Escudo de protección ×${n}`,
  },
  de: {
    rankUp: 'AUFSTIEG',
    derank: 'ABSTIEG',
    victory: 'SIEG',
    defeat: 'NIEDERLAGE',
    winStreak: 'SIEGESSERIE',
    onFire: 'IN FORM',
    shieldTitle: (n) => `Rangschutz-Schild ×${n}`,
  },
  pt: {
    rankUp: 'SUBIU',
    derank: 'CAIU',
    victory: 'VITÓRIA',
    defeat: 'DERROTA',
    winStreak: 'SEQUÊNCIA',
    onFire: 'EM CHAMAS',
    shieldTitle: (n) => `Escudo de proteção ×${n}`,
  },
  fr: {
    rankUp: 'PROMOTION',
    derank: 'RÉTROGRADATION',
    victory: 'VICTOIRE',
    defeat: 'DÉFAITE',
    winStreak: 'SÉRIE',
    onFire: 'EN FEU',
    shieldTitle: (n) => `Bouclier de protection ×${n}`,
  },
  tr: {
    rankUp: 'YÜKSELME',
    derank: 'DÜŞME',
    victory: 'ZAFER',
    defeat: 'YENİLGİ',
    winStreak: 'GALİBİYET SERİSİ',
    onFire: 'FORMDA',
    shieldTitle: (n) => `Derece koruma kalkanı ×${n}`,
  },
  zh: {
    rankUp: '段位提升',
    derank: '段位下降',
    victory: '胜利',
    defeat: '失败',
    winStreak: '连胜',
    onFire: '势不可挡',
    shieldTitle: (n) => `段位保护盾 ×${n}`,
  },
  ja: {
    rankUp: 'ランクアップ',
    derank: 'ランクダウン',
    victory: '勝利',
    defeat: '敗北',
    winStreak: '連勝',
    onFire: '絶好調',
    shieldTitle: (n) => `ランク保護シールド ×${n}`,
  },
  ko: {
    rankUp: '승급',
    derank: '강등',
    victory: '승리',
    defeat: '패배',
    winStreak: '연승',
    onFire: '기세 상승',
    shieldTitle: (n) => `티어 보호 방패 ×${n}`,
  },
}

export function getOverlayEventCopy(
  setting?: string | null,
  fallback?: string | null,
): OverlayEventCopy {
  return eventCopies[resolveOverlayLocale(setting, fallback)]
}
