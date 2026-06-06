export type Mascot = {
  id: string
  name: string
  shortName: string
  image: string
  accent: string
}

export type Player = {
  id: string
  name: string
  colour: string
  mascotId: string
}

export type Prize = {
  id: string
  type: 'prize' | 'boobyPrize'
  title: string
  awardedFor: string
  description: string
  emoji: string
}

const asset = (path: string) =>
  `${import.meta.env.BASE_URL}${path}`.replace(/\/+/g, '/')

export const mascots: Mascot[] = [
  {
    id: 'ace-fox',
    name: 'Ace Fox',
    shortName: 'Fox',
    image: asset('assets/mascots/ace-fox.png'),
    accent: '#f26b16',
  },
  {
    id: 'bunker-bear',
    name: 'Bunker Bear',
    shortName: 'Bear',
    image: asset('assets/mascots/bunker-bear.png'),
    accent: '#b97935',
  },
  {
    id: 'fairway-falcon',
    name: 'Fairway Falcon',
    shortName: 'Falcon',
    image: asset('assets/mascots/fairway-falcon.png'),
    accent: '#1595a8',
  },
  {
    id: 'putt-panda',
    name: 'Putt Panda',
    shortName: 'Panda',
    image: asset('assets/mascots/putt-panda.png'),
    accent: '#73c79a',
  },
  {
    id: 'swing-tiger',
    name: 'Swing Tiger',
    shortName: 'Tiger',
    image: asset('assets/mascots/swing-tiger.png'),
    accent: '#ef7d16',
  },
  {
    id: 'chip-wolf',
    name: 'Chip Wolf',
    shortName: 'Wolf',
    image: asset('assets/mascots/chip-wolf.png'),
    accent: '#123b67',
  },
  {
    id: 'birdie-bulldog',
    name: 'Birdie Bulldog',
    shortName: 'Bulldog',
    image: asset('assets/mascots/birdie-bulldog.png'),
    accent: '#b41e25',
  },
  {
    id: 'par-koala',
    name: 'Par Koala',
    shortName: 'Koala',
    image: asset('assets/mascots/par-koala.png'),
    accent: '#3f7b46',
  },
  {
    id: 'drive-monkey',
    name: 'Drive Monkey',
    shortName: 'Monkey',
    image: asset('assets/mascots/drive-monkey.png'),
    accent: '#0f57c6',
  },
  {
    id: 'eagle-elk',
    name: 'Eagle Elk',
    shortName: 'Elk',
    image: asset('assets/mascots/eagle-elk.png'),
    accent: '#d89a00',
  },
]

export const logoPath = asset('assets/brand/jerrys-golf-logo.png')

export const playerColours = [
  '#f26b16',
  '#0d3f2e',
  '#1595a8',
  '#73c79a',
  '#ef7d16',
  '#123b67',
  '#b41e25',
  '#3f7b46',
  '#0f57c6',
  '#d89a00',
]

export const initialPlayers: Player[] = [
  {
    id: 'player-jerry',
    name: 'Jerry',
    colour: '#f26b16',
    mascotId: 'ace-fox',
  },
  {
    id: 'player-two',
    name: 'Player 2',
    colour: '#0d3f2e',
    mascotId: 'bunker-bear',
  },
  {
    id: 'player-three',
    name: 'Player 3',
    colour: '#1595a8',
    mascotId: 'fairway-falcon',
  },
  {
    id: 'player-four',
    name: 'Player 4',
    colour: '#73c79a',
    mascotId: 'putt-panda',
  },
]

export const golfPrizes: Prize[] = [
  {
    id: 'golden-tee',
    type: 'prize',
    title: 'The Golden Tee',
    awardedFor: 'Overall winner',
    description: 'The top player of the round. Maximum bragging rights unlocked.',
    emoji: '🏆',
  },
  {
    id: 'jerry-jacket',
    type: 'prize',
    title: 'Jerry Jacket Champion',
    awardedFor: 'Best total score',
    description: 'For the player who ruled the course and will mention it for months.',
    emoji: '🟢',
  },
  {
    id: 'fairway-king',
    type: 'prize',
    title: 'Fairway King',
    awardedFor: 'Most fairways hit',
    description: 'Suspiciously accurate. Clearly not here for chaos.',
    emoji: '👑',
  },
  {
    id: 'putt-master',
    type: 'prize',
    title: 'Putt Master',
    awardedFor: 'Fewest putts',
    description: 'Deadly on the green. Quiet, calm, annoying.',
    emoji: '⛳',
  },
  {
    id: 'birdie-bandit',
    type: 'prize',
    title: 'Birdie Bandit',
    awardedFor: 'Most birdies',
    description: 'Stole the glory one hole at a time.',
    emoji: '🐦',
  },
  {
    id: 'long-bomb',
    type: 'prize',
    title: 'The Long Bomb',
    awardedFor: 'Longest drive',
    description: 'Launched it into another postcode. Accuracy not guaranteed.',
    emoji: '🚀',
  },
  {
    id: 'clutch-player',
    type: 'prize',
    title: 'Clutch Player',
    awardedFor: 'Best final-hole performance',
    description: 'Pulled it together exactly when it mattered.',
    emoji: '🔥',
  },
  {
    id: 'sand-saver',
    type: 'prize',
    title: 'Sand Saver',
    awardedFor: 'Best bunker recovery',
    description: 'Escaped the beach without needing a rescue team.',
    emoji: '🏖️',
  },
  {
    id: 'most-improved',
    type: 'prize',
    title: 'Most Improved',
    awardedFor: 'Biggest improvement versus last round',
    description: 'Evidence of progress. Golf miracles do happen.',
    emoji: '📈',
  },
  {
    id: 'clubhouse-hero',
    type: 'prize',
    title: 'Clubhouse Hero',
    awardedFor: 'Best attitude or funniest player',
    description: 'Maybe not the best golfer, but elite value.',
    emoji: '🍻',
  },
]

export const golfBoobyPrizes: Prize[] = [
  {
    id: 'wooden-spoon',
    type: 'boobyPrize',
    title: 'The Wooden Spoon',
    awardedFor: 'Worst overall score',
    description: 'A proud tradition. Heavy is the head that holds the spoon.',
    emoji: '🥄',
  },
  {
    id: 'tree-surgeon',
    type: 'boobyPrize',
    title: 'Tree Surgeon Award',
    awardedFor: 'Most trees hit',
    description: 'Gave the local woodland a full contact inspection.',
    emoji: '🌳',
  },
  {
    id: 'splashdown',
    type: 'boobyPrize',
    title: 'Splashdown Trophy',
    awardedFor: 'Most balls in water',
    description: 'Less golf, more naval warfare.',
    emoji: '💦',
  },
  {
    id: 'bunker-goblin',
    type: 'boobyPrize',
    title: 'Bunker Goblin',
    awardedFor: 'Most bunker visits',
    description: 'Lived, laughed, lodged in the sand.',
    emoji: '🏖️',
  },
  {
    id: 'lost-ball-legend',
    type: 'boobyPrize',
    title: 'Lost Ball Legend',
    awardedFor: 'Most lost balls',
    description: 'Technically still playing. Spiritually defeated.',
    emoji: '🔍',
  },
  {
    id: 'cart-path-assassin',
    type: 'boobyPrize',
    title: 'Cart Path Assassin',
    awardedFor: 'Worst bounce or weirdest ricochet',
    description: 'Physics declined to comment.',
    emoji: '🛺',
  },
  {
    id: 'air-shot',
    type: 'boobyPrize',
    title: 'Air Shot Award',
    awardedFor: 'Worst swing or complete miss',
    description: 'Bold attempt. Full commitment. No contact.',
    emoji: '💨',
  },
  {
    id: 'three-putt-tragedy',
    type: 'boobyPrize',
    title: 'Three-Putt Tragedy',
    awardedFor: 'Most three-putts',
    description: 'So close. Then not close. Then somehow worse.',
    emoji: '😬',
  },
  {
    id: 'meltdown-medal',
    type: 'boobyPrize',
    title: 'Meltdown Medal',
    awardedFor: 'Biggest on-course tantrum',
    description: 'Emotional range: Shakespearean.',
    emoji: '🌋',
  },
  {
    id: 'i-meant-that',
    type: 'boobyPrize',
    title: 'I Meant That Award',
    awardedFor: 'Luckiest terrible shot',
    description: 'It was awful. It worked. They will claim skill.',
    emoji: '🎯',
  },
  {
    id: 'wildlife-disturbance',
    type: 'boobyPrize',
    title: 'Wildlife Disturbance Award',
    awardedFor: 'Most chaotic shot',
    description: 'Birds scattered. Squirrels filed complaints.',
    emoji: '🦆',
  },
  {
    id: 'hazard-magnet',
    type: 'boobyPrize',
    title: 'Hazard Magnet',
    awardedFor: 'Most penalty shots',
    description: 'Water, sand, rough, out of bounds. A full-course tour.',
    emoji: '🧲',
  },
  {
    id: 'taxi-home',
    type: 'boobyPrize',
    title: 'Taxi Home Award',
    awardedFor: 'Most shots over par',
    description: 'At some point, the scorecard needed counselling.',
    emoji: '🚕',
  },
  {
    id: 'fashion-over-function',
    type: 'boobyPrize',
    title: 'Fashion Over Function',
    awardedFor: 'Best outfit with worst score',
    description: 'Looked elite. Played like garden furniture.',
    emoji: '🕺',
  },
  {
    id: 'mulligan-merchant',
    type: 'boobyPrize',
    title: 'Mulligan Merchant',
    awardedFor: 'Most excuses',
    description: 'Wind, grip, sun, shoes, moon phase, emotional damage.',
    emoji: '🧾',
  },
]

export const allPrizes = [...golfPrizes, ...golfBoobyPrizes]
