// SIXXAB Money trainings: short lessons, worksheets, tools and AI-clone videos mapped to the six money stages.
// Members see only trainings an admin has approved. The seed below is the starting catalog; rows in the
// `trainings` table (migration 0013) override a seed item with the same id, or add new ones.
// AI-clone videos start as drafts: each has a script built from SIXXAB's best existing content and stays hidden
// until the video is produced, its link is added and an admin approves it.

export type TrainingFormat = 'video' | 'lesson' | 'worksheet' | 'tool';
export type TrainingStatus = 'draft' | 'approved' | 'retired';
export interface TrainingAsset { label: string; href: string; kind: 'page' | 'agent' | 'tool' }

export interface Training {
  id: string; stage: number; title: string; summary: string; format: TrainingFormat; minutes: number;
  videoUrl: string | null; poster: string | null;
  /** Video script outline (AI-clone videos) or lesson steps. */
  script: string[];
  /** Existing SIXXAB content the script is built from: reel ids from the media library, or a plain note. */
  sources: string[];
  assets: TrainingAsset[];
  status: TrainingStatus; sort: number; adultOnly?: boolean;
}

const A = {
  manage: { label: 'Manage money: budget, debts, net worth', href: '/my-money/manage', kind: 'tool' },
  journey: { label: 'Your journey and monthly check-in', href: '/my-money/journey', kind: 'tool' },
  grow: { label: 'Grow money: paper trading', href: '/my-money/grow', kind: 'tool' },
  mentor: { label: 'Ask Mentor, your coach', href: '/ask', kind: 'agent' },
  basis: { label: 'Basis lessons', href: '/learn', kind: 'agent' },
  macro: { label: 'Macro: the economy today', href: '/economy', kind: 'agent' },
  pulse: { label: 'Pulse: market mood', href: '/sentiment', kind: 'agent' },
  epoch: { label: 'Epoch: 500 years of money', href: '/history', kind: 'agent' },
  remit: { label: 'Remit: cross-border money', href: '/platform#cross-border', kind: 'agent' },
  spot: { label: 'Spot: gold, metals and oil', href: '/platform#metals', kind: 'agent' },
  basket: { label: 'Basket: how funds work', href: '/platform#funds', kind: 'agent' },
  delta: { label: 'Delta: sector rotation', href: '/sectors', kind: 'agent' },
} satisfies Record<string, TrainingAsset>;

type Seed = Omit<Training, 'videoUrl' | 'poster' | 'status' | 'sort'> & { status?: TrainingStatus };

const SEED: Seed[] = [
  // Stage 1 · Startup (ages 11–17 with a parent, or anyone starting out)
  { id: 's1-needs-wants', stage: 1, format: 'lesson', minutes: 5, title: 'Needs vs wants', summary: 'Sort what you buy into needs and wants, and see where your money really goes.', script: ['What a need is, and what a want is', 'Sort 10 things you bought', 'Pick one want to skip this week'], sources: ['wants'], assets: [A.manage, A.mentor] },
  { id: 's1-savings-jar', stage: 1, format: 'worksheet', minutes: 10, title: 'The savings jar: your first goal', summary: 'Pick one thing to save for, its price, and the 10% you put aside from anything you get.', script: ['Name the goal and its price', 'Work out 10% of what you get each week', 'Count the weeks to your goal'], sources: [], assets: [A.manage, A.journey] },
  { id: 's1-video-budget-freedom', stage: 1, format: 'video', minutes: 3, status: 'draft', title: 'A budget is a plan for your freedom', summary: 'Why a budget gives you choices instead of taking them away.', script: ['Hook: a budget is not a cage, it is a plan for what you want', 'Story: the first time money ran out before the month did', 'The simple split: needs, wants, savings', 'One action: write three numbers tonight'], sources: ['budget-freedom', '66-days'], assets: [A.manage, A.mentor] },
  { id: 's1-video-24-hour', stage: 1, format: 'video', minutes: 2, status: 'draft', title: 'The 24-hour rule', summary: 'Wait a day before any bigger purchase, and watch how many wants fade.', script: ['Hook: the best money habit costs nothing', 'How the 24-hour pause works', 'Example in dollars and rupees', 'Try it on your next purchase'], sources: ['24-hour', 'wants'], assets: [A.manage] },

  // Stage 2 · Struggle (first income)
  { id: 's2-payslip', stage: 2, format: 'lesson', minutes: 6, title: 'Reading your payslip', summary: 'Find gross pay, tax and take-home, in the US and India.', script: ['Gross pay and deductions', 'Tax: bracket (US) or regime (India)', 'Your real take-home number'], sources: ['SIXXAB Money YouTube: the paycheck video'], assets: [A.manage, A.mentor], adultOnly: true },
  { id: 's2-budget-50', stage: 2, format: 'tool', minutes: 10, title: 'Set up the 50/25/15/10 budget', summary: 'Split last month’s spending into four buckets in Manage money.', script: ['Open Manage money', 'Enter income and the four buckets', 'Set one leak to cut this month'], sources: ['leaks'], assets: [A.manage, A.journey] },
  { id: 's2-debt', stage: 2, format: 'lesson', minutes: 6, title: 'Good debt, bad debt', summary: 'List every debt with its rate and see which one costs you most.', script: ['What makes a debt good or bad', 'List every debt and its rate', 'Pay the card in full, every month'], sources: [], assets: [A.manage, A.mentor], adultOnly: true },
  { id: 's2-video-leaks', stage: 2, format: 'video', minutes: 3, status: 'draft', title: 'You can’t out-earn bad money habits', summary: 'Why a raise alone rarely fixes money, and the three leaks to close first.', script: ['Hook: more income, same stress', 'The three leaks: subscriptions, small daily spends, card interest', 'Negotiate one bill this week', 'One action: cancel one subscription today'], sources: ['leaks', 'bill', '66-days'], assets: [A.manage, A.mentor] },

  // Stage 3 · Scale (emergency fund, debt, start investing)
  { id: 's3-emergency', stage: 3, format: 'tool', minutes: 10, title: 'Your 6-month emergency fund', summary: 'Work out six months of essential costs and track the fund in Manage money.', script: ['Add up essential monthly costs', 'Multiply by six', 'Automate a monthly transfer'], sources: [], assets: [A.manage, A.journey] },
  { id: 's3-index', stage: 3, format: 'lesson', minutes: 7, title: 'What an index fund is', summary: 'The S&P 500 and Nifty 50 in plain words, and why costs matter.', script: ['What an index is', 'How an index fund follows it', 'What a 1% fee costs over 20 years'], sources: ['sp-10'], assets: [A.basket, A.mentor], adultOnly: true },
  { id: 's3-video-net-worth', stage: 3, format: 'video', minutes: 3, status: 'draft', title: 'Your net worth trend, every month', summary: 'One number that shows whether your money is moving the right way.', script: ['Hook: income tells you little, net worth tells you a lot', 'How to add assets and subtract debts', 'Why the trend matters more than the number', 'One action: log this month’s net worth'], sources: ['net-worth'], assets: [A.manage, A.journey] },
  { id: 's3-video-crash', stage: 3, format: 'video', minutes: 4, status: 'draft', title: 'Do markets really crash every ten years?', summary: 'What history says about big falls, and how investors who kept going fared.', script: ['Hook: the ten-year crash story', 'What the record shows, with sources', 'Why time in the market beat timing in the past (not a forecast)', 'Practise on paper first'], sources: ['crash-10y', 'sp-10'], assets: [A.grow, A.pulse, A.epoch], adultOnly: true },

  // Stage 4 · Success (freedom path, insurance, tax)
  { id: 's4-freedom', stage: 4, format: 'worksheet', minutes: 10, title: 'Your freedom number', summary: 'Yearly costs times 25 (US) or 30 (India): the number that buys your time back.', script: ['Add up yearly costs', 'Multiply by 25 or 30', 'See your savings rate and the years to go'], sources: [], assets: [A.manage, A.mentor], adultOnly: true },
  { id: 's4-allocation', stage: 4, format: 'lesson', minutes: 8, title: 'Asset allocation and rebalancing', summary: 'Your target split of stocks, bonds, gold and cash, and how to keep it.', script: ['Why a target split', 'Stocks, bonds, gold and cash: what each does', 'Rebalancing once a year'], sources: [], assets: [A.basket, A.spot, A.delta], adultOnly: true },
  { id: 's4-video-home', stage: 4, format: 'video', minutes: 4, status: 'draft', title: 'Rent or buy: the real numbers', summary: 'The full cost of a home, beyond the monthly payment, in the US and India.', script: ['Hook: the payment is not the cost', 'Down payment, rate, taxes, upkeep', 'Run both cases on your own numbers', 'Decide with the money twin'], sources: ['SIXXAB Money YouTube: the housing video'], assets: [A.macro, A.mentor], adultOnly: true },

  // Stage 5 · Significance (wealth, giving, mentoring)
  { id: 's5-giving', stage: 5, format: 'worksheet', minutes: 10, title: 'Write a giving plan', summary: 'Who you give to, how much each year, and how you will know it helped.', script: ['Pick causes and people', 'Set a yearly amount', 'Review it once a year'], sources: [], assets: [A.journey, A.mentor], adultOnly: true },
  { id: 's5-cross-border', stage: 5, format: 'lesson', minutes: 8, title: 'Money across borders: US and India', summary: 'NRE, NRO and FCNR accounts, transfer costs and tax awareness for families in both countries.', script: ['What a transfer really costs', 'NRE, NRO and FCNR in plain words', 'Tax awareness: FBAR, FATCA and the treaty'], sources: [], assets: [A.remit, A.mentor], adultOnly: true },
  { id: 's5-video-story', stage: 5, format: 'video', minutes: 4, status: 'draft', title: 'From zero to a million: one person’s path', summary: 'A real story of building wealth step by step, and the habits behind it.', script: ['Hook: the first job and the first savings', 'The habits that compounded', 'The mistakes along the way', 'What to pass on to someone younger'], sources: ['SIXXAB Money YouTube: the millionaire-at-23 story'], assets: [A.journey, A.mentor], adultOnly: true },

  // Stage 6 · SIXXAB (legacy, estate, community)
  { id: 's6-estate', stage: 6, format: 'worksheet', minutes: 12, title: 'Estate basics: list and nominate', summary: 'List every asset and check a nominee on each one.', script: ['List assets and accounts', 'Check nominees and beneficiaries', 'Book time to draft or update a will'], sources: [], assets: [A.journey, A.mentor], adultOnly: true },
  { id: 's6-legacy', stage: 6, format: 'lesson', minutes: 8, title: 'Passing on what you know', summary: 'Record one money lesson for your family, and hold a yearly family money meeting.', script: ['Pick the lesson', 'Record it in your own words', 'Set the yearly family meeting'], sources: [], assets: [A.epoch, A.mentor], adultOnly: true },
  { id: 's6-video-empires', stage: 6, format: 'video', minutes: 4, status: 'draft', title: 'What 500 years of money teach families', summary: 'Why family wealth fades in three generations, and what the families who kept it did.', script: ['Hook: shirtsleeves to shirtsleeves', 'What history shows about money and empires', 'Values, skills and structure', 'Write your legacy letter'], sources: ['Epoch money history page'], assets: [A.epoch, A.journey], adultOnly: true },
];

export const SEED_TRAININGS: Training[] = SEED.map((s, i) => ({
  ...s, videoUrl: null, poster: null, status: s.status ?? 'approved',
  sort: SEED.slice(0, i).filter((x) => x.stage === s.stage).length + 1,
}));

export interface TrainingRow {
  id: string; stage: number; title: string; summary: string | null; format: TrainingFormat; minutes: number | null;
  video_url: string | null; poster: string | null; script: string | null; assets: TrainingAsset[] | null;
  status: TrainingStatus; sort: number | null;
}

/** Seed catalog with database rows laid over it (a row with a seed's id replaces that seed's fields). */
export function mergeTrainings(rows: TrainingRow[] | null | undefined): Training[] {
  const byId = new Map(SEED_TRAININGS.map((t) => [t.id, t]));
  for (const r of rows ?? []) {
    const base = byId.get(r.id);
    byId.set(r.id, {
      id: r.id, stage: r.stage, title: r.title, summary: r.summary ?? base?.summary ?? '', format: r.format,
      minutes: r.minutes ?? base?.minutes ?? 5, videoUrl: r.video_url, poster: r.poster,
      script: r.script ? r.script.split('\n').filter(Boolean) : base?.script ?? [], sources: base?.sources ?? [],
      assets: r.assets ?? base?.assets ?? [], status: r.status, sort: r.sort ?? base?.sort ?? 99, adultOnly: base?.adultOnly,
    });
  }
  return [...byId.values()].sort((a, b) => a.stage - b.stage || a.sort - b.sort);
}

/** What a member may see: approved trainings, without adult-only ones for members under 18. */
export const visibleTo = (list: Training[], adult: boolean) => list.filter((t) => t.status === 'approved' && (adult || !t.adultOnly));

/** A video link plays in the page only from hosts the site allows (see media-src in next.config.ts). */
export const playable = (url: string | null) => !!url && /^https:\/\/(media\.viewmax\.io|[a-z0-9-]+\.supabase\.co)\//.test(url) && /\.(mp4|webm)(\?|$)/i.test(url);

export const FORMAT_LABEL: Record<TrainingFormat, string> = { video: 'Video', lesson: 'Lesson', worksheet: 'Worksheet', tool: 'Tool' };

/** Steps to produce an AI-clone video, shown on the admin page. */
export const CLONE_PLAN = [
  ['Script', 'Each draft video has a script outline built from SIXXAB’s best reels and YouTube videos. Edit it in your own words first.'],
  ['Voice', 'Record the narration with your cloned voice in Chatterbox, which is open source and free.'],
  ['Picture', 'Render the AI-clone avatar video. This uses paid video credits, so it waits for your yes each time.'],
  ['Upload', 'Upload the finished MP4 to Viewmax media or Supabase Storage and paste its link here.'],
  ['Approve', 'Approve it here. Members at that stage see it in their console straight away.'],
] as const;
