import { LEGACY_ORIENTATION_IDS, ORIENTATION_SECTIONS } from '@/lib/university-orientation';
import { resolveCourseYoutubeId } from '@/lib/university-youtube';

export type UniversityCatalog = 'metafury' | 'questrock';
export type UniversityLessonGroupId =
  | 'introduction'
  | 'getting-started'
  | 'help-client'
  | 'sales-process'
  | 'convert'
  | 'run-file';

export type UniversityQuestion = {
  id: string;
  prompt: string;
  choices: string[];
  answer: number;
};

export type UniversityCourse = {
  id: string;
  title: string;
  duration: string;
  catalog: UniversityCatalog;
  group: UniversityLessonGroupId;
  summary: string;
  href: string;
  external?: boolean;
  /** @deprecated Local Supabase video — use youtubeId */
  mediaFile?: string;
  youtubeId?: string;
  points: number;
  questions?: UniversityQuestion[];
};

export type UniversitySeat = {
  id: string;
  name: string;
  teaser: string;
  open: boolean;
};

export type UniversityTrack = {
  id: 'sales' | 'ops';
  name: string;
  blurb: string;
  seats: UniversitySeat[];
};

export const LO_CERT_SEAT = 'loan-officer';
export const LO_CERT_COURSES = ['lo-50-30-20', 'lo-beyond-wow'] as const;

export const loLessonGroups: { id: UniversityLessonGroupId; title: string; note: string }[] = [
  {
    id: 'introduction',
    title: 'Introduction',
    note: 'Calculator, the class walkthrough, and how you show up in the room.',
  },
  {
    id: 'getting-started',
    title: 'Getting started as a mortgage professional',
    note: 'Know your numbers. Keep a pipeline that actually pays.',
  },
  {
    id: 'help-client',
    title: 'How we help the client',
    note: 'Sales principles: the filter, the appointment, and how you treat the file.',
  },
  {
    id: 'sales-process',
    title: 'Sales Process',
    note: 'QuestRock YouTube: Sales Process (5 parts), 50-30-20 when linked, and Beyond Wow.',
  },
  {
    id: 'convert',
    title: 'How we convert',
    note: 'The first call, then selling vs closing: shoppers, smoke screens, rates, and the ask.',
  },
  {
    id: 'run-file',
    title: 'How we run the file',
    note: 'Hub, Shape, and LendingPad — from new lead through close.',
  },
];

export const salesSeats: UniversitySeat[] = [
  {
    id: 'loan-officer',
    name: 'Loan Officer',
    teaser: 'Convert, serve, ask for the referral. Two sales lessons get you certified.',
    open: true,
  },
  {
    id: 'pod-leader',
    name: 'Pod Leader',
    teaser: 'Run a pod of LOs — pipeline rhythm, coaching, and the morning list.',
    open: false,
  },
  {
    id: 'branch-builder',
    name: 'Branch Builder',
    teaser: 'Stand up a branch. Recruiting, P&L, and the builder track.',
    open: false,
  },
  {
    id: 'branch-operator',
    name: 'Branch Operator',
    teaser: 'Keep a live branch tight — people, process, and the numbers.',
    open: false,
  },
  {
    id: 'executive',
    name: 'Executive',
    teaser: 'Company altitude. Capital, culture, and the seats under you.',
    open: false,
  },
  {
    id: 'director-of-growth',
    name: 'Director of Growth',
    teaser: 'The growth engine — recruiting, partnerships, and market expansion.',
    open: false,
  },
];

export const opsSeats: UniversitySeat[] = [
  {
    id: 'processing',
    name: 'Processing',
    teaser: 'File from application to clear-to-close. Conditions, overlays, the clock.',
    open: false,
  },
  {
    id: 'quality-assurance',
    name: 'Quality Assurance',
    teaser: 'Catch it before the investor does. Audit, guidelines, clean files.',
    open: false,
  },
  {
    id: 'closing-funding',
    name: 'Closing / Funding',
    teaser: 'Docs out, money in. The last mile of the loan.',
    open: false,
  },
  {
    id: 'secondary-lock',
    name: 'Secondary / Lock Desk',
    teaser: 'Locks, pricing, and the secondary market. One seat, high leverage.',
    open: false,
  },
];

export const tracks: UniversityTrack[] = [
  {
    id: 'sales',
    name: 'Sales',
    blurb: 'Loan Officer through Director of Growth. See the whole ladder. Open the seat you hold today.',
    seats: salesSeats,
  },
  {
    id: 'ops',
    name: 'Operations',
    blurb: 'Processing through lock desk. You can see the path. You open it when it is your job.',
    seats: opsSeats,
  },
];

export const loCourses: UniversityCourse[] = [
  {
    id: 'intro-buy-calculator',
    title: 'Buying the Mortgage Calculator',
    duration: '3 min',
    catalog: 'metafury',
    group: 'introduction',
    summary: 'The calculator you need, and why every LO carries the same one.',
    href: '/university/watch/intro-buy-calculator',
    points: 10,
    questions: [
      {
        id: 'q1',
        prompt: 'This lesson is about:',
        choices: [
          'Buying the mortgage calculator the team uses',
          'Locking a rate in LendingPad',
          'Setting up Shape stages',
        ],
        answer: 0,
      },
      {
        id: 'q2',
        prompt: 'You buy the calculator so you can:',
        choices: [
          'Quote from memory on the first call',
          'Run the same numbers the class teaches',
          'Skip the training videos',
        ],
        answer: 1,
      },
      {
        id: 'q3',
        prompt: 'After you have the calculator, the next step is:',
        choices: [
          'Learn how to use it in class',
          'Send the client a rate',
          'Open a loan in LendingPad',
        ],
        answer: 0,
      },
    ],
  },
  {
    id: 'intro-ray-calculator',
    title: 'How to Use the Mortgage Calculator',
    duration: '25 min',
    catalog: 'metafury',
    group: 'introduction',
    summary: 'Ray walks the Real Estate Master keys so you can run a payment with him.',
    href: '/university/watch/intro-ray-calculator',
    points: 20,
    questions: [
      {
        id: 'q1',
        prompt: 'The walkthrough teaches you to:',
        choices: [
          'Guess a payment and confirm later',
          'Use the same calculator keys Ray uses',
          'Have Emily quote the rate',
        ],
        answer: 1,
      },
      {
        id: 'q2',
        prompt: 'If you miss a key in the sequence:',
        choices: [
          'Keep going and hope the payment looks close',
          'Clear it and run the sequence again',
          'Ask the borrower to wait a week',
        ],
        answer: 1,
      },
      {
        id: 'q3',
        prompt: 'This class is for:',
        choices: [
          'Loan officers only — not the borrower',
          'Website visitors shopping rates',
          'Anyone who wants a quoted rate without an LO',
        ],
        answer: 0,
      },
    ],
  },
  {
    id: 'intro-networking',
    title: 'Networking 101',
    duration: '20 min',
    catalog: 'metafury',
    group: 'introduction',
    summary: 'Research the room, listen, connect people, and follow up while it is warm.',
    href: '/university/watch/intro-networking',
    points: 20,
    questions: [
      {
        id: 'q1',
        prompt: 'The score that matters is:',
        choices: [
          'Thirty shallow hellos',
          'Three real conversations',
          'How many cards you handed out',
        ],
        answer: 1,
      },
      {
        id: 'q2',
        prompt: 'Follow up within:',
        choices: ['72 hours', 'Two weeks', 'The next quarter'],
        answer: 0,
      },
      {
        id: 'q3',
        prompt: 'In the room, you should:',
        choices: [
          'Pitch the product first',
          'Find common ground and listen more than you talk',
          'Leave a conversation when someone “better” walks by',
        ],
        answer: 1,
      },
    ],
  },
  {
    id: 'lo-knowing-numbers',
    title: 'Knowing Your Numbers',
    duration: '17 min',
    catalog: 'metafury',
    group: 'getting-started',
    summary: 'Reverse engineer closings from conversations. Know which lever to pull.',
    href: '/university/watch/lo-knowing-numbers',
    points: 20,
    questions: [
      {
        id: 'q1',
        prompt: 'You start with:',
        choices: [
          'Whatever activity feels busy',
          'The outcome, then work backward',
          'Only the loans already in pipeline',
        ],
        answer: 1,
      },
      {
        id: 'q2',
        prompt: 'A useful weekly benchmark in the lesson is:',
        choices: [
          '12 calls → 10 applications → 2 piped → 1 closed',
          '30 cards → 30 follow-ups → 30 closings',
          'One application is enough for the month',
        ],
        answer: 0,
      },
      {
        id: 'q3',
        prompt: 'If week one is short of the call goal, you:',
        choices: [
          'Wait for next month',
          'Raise the next week’s target and correct immediately',
          'Blame processing',
        ],
        answer: 1,
      },
    ],
  },
  {
    id: 'lo-healthy-pipeline',
    title: 'A Healthy Pipeline',
    duration: '28 min',
    catalog: 'metafury',
    group: 'getting-started',
    summary: 'Grade A, B, and C. Balance the mix. Do not work for free.',
    href: '/university/watch/lo-healthy-pipeline',
    points: 25,
    questions: [
      {
        id: 'q1',
        prompt: 'A piped loan is:',
        choices: [
          'Any conversation you had this week',
          'Accepted, signed, and actively moving toward close',
          'A credit pull with no presentation',
        ],
        answer: 1,
      },
      {
        id: 'q2',
        prompt: 'The three-strikes rule counts:',
        choices: [
          'Every small inconvenience',
          'Major barriers that may prevent closing',
          'Only FICO below 500',
        ],
        answer: 1,
      },
      {
        id: 'q3',
        prompt: 'A healthy mix is mostly:',
        choices: [
          'All C loans so the pipeline looks full',
          'A and B, with a limited number of C',
          'Only perfect A files, forever',
        ],
        answer: 1,
      },
    ],
  },
  {
    id: 'lo-sales-principles-1',
    title: 'Sales Principles, Part 1 — Maximize Your Time',
    duration: '42 min',
    catalog: 'metafury',
    group: 'help-client',
    summary: 'Clean the filter. The first call is for a real appointment, not a close.',
    href: '/university/watch/lo-sales-principles-1',
    points: 25,
    questions: [
      {
        id: 'q1',
        prompt: 'The goal of the first call is:',
        choices: [
          'Close the loan on that call',
          'Set a real appointment',
          'Leave a voicemail and wait',
        ],
        answer: 1,
      },
      {
        id: 'q2',
        prompt: 'A clogged filter hears:',
        choices: [
          'Interest, then stays with the obstacle',
          'The first reason the loan might not close, then hangs up',
          'Only the rate the borrower asked for',
        ],
        answer: 1,
      },
      {
        id: 'q3',
        prompt: 'A real appointment has:',
        choices: [
          'A date, time, place, expectations, and the decision maker',
          'A promise to “call sometime next week”',
          'A message asking them to call you back',
        ],
        answer: 0,
      },
    ],
  },
  {
    id: 'lo-sales-principles-2',
    title: 'Sales Principles, Part 2 — The Appointment Formula',
    duration: '27 min',
    catalog: 'metafury',
    group: 'help-client',
    summary: 'Interest plus credibility plus commitment is what equals an appointment.',
    href: '/university/watch/lo-sales-principles-2',
    points: 25,
    questions: [
      {
        id: 'q1',
        prompt: 'The appointment formula is:',
        choices: [
          'Rate plus payment plus a follow-up',
          'Interest plus credibility plus commitment',
          'Credit pull plus a pre-approval letter',
        ],
        answer: 1,
      },
      {
        id: 'q2',
        prompt: 'Credibility on the call is:',
        choices: [
          'Yours and the company’s — you control yours',
          'Only the company’s NMLS number',
          'Something you skip if they already called in',
        ],
        answer: 0,
      },
      {
        id: 'q3',
        prompt: 'The first small commitment is often:',
        choices: [
          'They stay on the call and answer the real questions',
          'They lock a rate before they know the product',
          'They agree to a maybe in the pipeline',
        ],
        answer: 0,
      },
    ],
  },
  {
    id: 'lo-sales-principles-3',
    title: 'Sales Principles, Part 3 — Speak Their Language',
    duration: '32 min',
    catalog: 'metafury',
    group: 'help-client',
    summary: 'One principle a week. Absorb, forfeit, stay indifferent, and disarm.',
    href: '/university/watch/lo-sales-principles-3',
    points: 25,
    questions: [
      {
        id: 'q1',
        prompt: 'The way to learn these principles is:',
        choices: [
          'Practice all of them on the next call',
          'Pick one and run it for a week',
          'Read them once and skip the calls',
        ],
        answer: 1,
      },
      {
        id: 'q2',
        prompt: 'Absorption means:',
        choices: [
          'Give them every document request on the first pass',
          'Give them what they can digest, in the language they use',
          'Use the longest words so you sound like the expert',
        ],
        answer: 1,
      },
      {
        id: 'q3',
        prompt: 'When they fire on the rate, you:',
        choices: [
          'Fire back with a better number',
          'Disarm, then redirect to the questions',
          'End the call so you do not waste time',
        ],
        answer: 1,
      },
    ],
  },
  {
    id: 'lo-sales-principles-4',
    title: 'Sales Principles, Part 4 — Principles, Continued',
    duration: '13 min',
    catalog: 'metafury',
    group: 'help-client',
    summary: 'Do not lead with bad news. Maximize, reroute, and leave room with MISTI.',
    href: '/university/watch/lo-sales-principles-4',
    points: 20,
    questions: [
      {
        id: 'q1',
        prompt: 'When the appraisal comes in low, you:',
        choices: [
          'Open with the number and nothing else',
          'Start with something human, keep a path open, then walk the appraisal',
          'Email the report and wait',
        ],
        answer: 1,
      },
      {
        id: 'q2',
        prompt: 'This appraisal figure is:',
        choices: [
          'What they should list the house for',
          'For this transaction, not a for-sale price',
          'The only number that matters in the conversation',
        ],
        answer: 1,
      },
      {
        id: 'q3',
        prompt: 'MISTI means:',
        choices: [
          'Give every calculation on the first call',
          'Stay broad early so there is room for a change',
          'Never give a number, even after you know the facts',
        ],
        answer: 1,
      },
    ],
  },
  {
    id: 'lo-sales-principles-5',
    title: 'Sales Principles, Part 5 — Final Principles',
    duration: '17 min',
    catalog: 'metafury',
    group: 'help-client',
    summary: 'Hogwash, softening phrases, and three no’s before you drop the file.',
    href: '/university/watch/lo-sales-principles-5',
    points: 20,
    questions: [
      {
        id: 'q1',
        prompt: 'If they want your best number and will not give facts, you:',
        choices: [
          'Invent a quote so they stay on the line',
          'Refuse a precise number without a file, and put the question back on them',
          'Send them to the website Emily bot for a rate',
        ],
        answer: 1,
      },
      {
        id: 'q2',
        prompt: 'A softening phrase is for:',
        choices: [
          'Taking the edge off before a true, hard sentence',
          'Saying whatever you want with no consequence',
          'Avoiding the conversation entirely',
        ],
        answer: 0,
      },
      {
        id: 'q3',
        prompt: 'After the first no, you:',
        choices: [
          'Drop the file so you do not look pushy',
          'Stay professional through three no’s and isolate the real problem',
          'Quote a lower rate until they say yes',
        ],
        answer: 1,
      },
    ],
  },
  {
    id: 'lo-50-30-20',
    title: 'The 50-30-20 Rule',
    duration: '14 min',
    catalog: 'metafury',
    group: 'sales-process',
    summary:
      'Where the dollar goes first, the four quadrants, and why you do not just take the order.',
    href: '/university/watch/lo-50-30-20',
    points: 20,
    questions: [
      {
        id: 'q1',
        prompt: 'Which order builds an asset?',
        choices: [
          'Income → expenses → whatever is left, save',
          'Income → asset / save first → then expenses',
          'Pay the house off faster, always',
        ],
        answer: 1,
      },
      {
        id: 'q2',
        prompt: 'Debt management, in Ray’s quadrants, means:',
        choices: [
          'Highs and lows in income',
          'More debt than they should have for that income',
          'They already have a year of reserves',
        ],
        answer: 1,
      },
      {
        id: 'q3',
        prompt: 'If they ask to “pay the house off faster,” you:',
        choices: [
          'Take the order and move on',
          'Show that as one solution, and also show what is better for the quadrant they sit in',
          'Refuse to quote until they finish University',
        ],
        answer: 1,
      },
    ],
  },
  {
    id: 'lo-intro-sales-angles',
    title: 'Intro to Sales Angles',
    duration: 'YouTube',
    catalog: 'questrock',
    group: 'help-client',
    summary: 'How to frame the conversation before you pick a product or rate.',
    href: '/university/watch/lo-intro-sales-angles',
    points: 10,
    questions: [
      {
        id: 'q1',
        prompt: 'Sales angles help you:',
        choices: [
          'Skip underwriting',
          'Frame why you are calling before tactics',
          'Quote the lowest rate first',
        ],
        answer: 1,
      },
    ],
  },
  {
    id: 'lo-sales-process-1',
    title: 'Sales Process (Part 1) — The First 5 Minutes',
    duration: 'YouTube',
    catalog: 'questrock',
    group: 'sales-process',
    summary: 'How every loan call opens — first five minutes on QuestRock YouTube.',
    href: '/university/watch/lo-sales-process-1',
    points: 15,
    questions: [
      {
        id: 'q1',
        prompt: 'This part of the series is about:',
        choices: ['The first five minutes of the loan call', 'Locking on LendingPad', 'Title insurance'],
        answer: 0,
      },
    ],
  },
  {
    id: 'lo-sales-process-2',
    title: 'Sales Process (Part 2) — Transitional Phrases',
    duration: 'YouTube',
    catalog: 'questrock',
    group: 'sales-process',
    summary: 'Phrases that move the borrower forward without sounding scripted.',
    href: '/university/watch/lo-sales-process-2',
    points: 15,
    questions: [
      {
        id: 'q1',
        prompt: 'Transitional phrases are used to:',
        choices: ['End the call quickly', 'Move the conversation to the next step', 'Avoid appointments'],
        answer: 1,
      },
    ],
  },
  {
    id: 'lo-sales-process-3',
    title: 'Sales Process (Part 3) — Hearing vs Listening',
    duration: 'YouTube',
    catalog: 'questrock',
    group: 'sales-process',
    summary: 'Listen for what they mean, not only what they say.',
    href: '/university/watch/lo-sales-process-3',
    points: 15,
    questions: [
      {
        id: 'q1',
        prompt: 'On a loan call, listening means:',
        choices: ['Waiting for your turn to talk', 'Understanding what they need', 'Reading from a script'],
        answer: 1,
      },
    ],
  },
  {
    id: 'lo-sales-process-4',
    title: 'Sales Process (Part 4) — The Art of the Conversation',
    duration: 'YouTube',
    catalog: 'questrock',
    group: 'sales-process',
    summary: 'Keep the call human while you stay on process.',
    href: '/university/watch/lo-sales-process-4',
    points: 15,
    questions: [
      {
        id: 'q1',
        prompt: 'A good sales conversation:',
        choices: ['Is a monologue', 'Balances rapport and purpose', 'Avoids questions'],
        answer: 1,
      },
    ],
  },
  {
    id: 'lo-sales-process-5',
    title: 'Sales Process (Part 5) — Setting a Real Appointment',
    duration: 'YouTube',
    catalog: 'questrock',
    group: 'sales-process',
    summary: 'Formula for a real appointment — not a vague callback.',
    href: '/university/watch/lo-sales-process-5',
    points: 15,
    questions: [
      {
        id: 'q1',
        prompt: 'A real appointment includes:',
        choices: ['“Call me sometime”', 'Date, time, and expectations', 'A rate quote by email only'],
        answer: 1,
      },
    ],
  },
  {
    id: 'lo-beyond-wow',
    title: 'Beyond Wow & Referrals',
    duration: '32 min',
    catalog: 'questrock',
    group: 'sales-process',
    summary: 'How you show up in training, how you treat the client, and when you ask for the referral.',
    href: '/university/watch/lo-beyond-wow',
    points: 30,
    questions: [
      {
        id: 'q1',
        prompt: 'Which training group constantly learns and outpaces the others?',
        choices: ['Vacationer', 'Hostage', 'Learners'],
        answer: 2,
      },
      {
        id: 'q2',
        prompt: 'Beyond Wow is:',
        choices: [
          'A measure of the customer’s experience',
          'A pricing overlay',
          'A Shape pipeline stage',
        ],
        answer: 0,
      },
      {
        id: 'q3',
        prompt: 'Ask for referrals at least:',
        choices: ['Once, after funding', 'Three times in the file', 'Only if they offer'],
        answer: 1,
      },
    ],
  },
  {
    id: 'lo-first-call-shopper',
    title: 'First Call — The Shopper',
    duration: '30 min',
    catalog: 'metafury',
    group: 'convert',
    summary: 'They will look around. Teach the whole cost of the loan, not one number.',
    href: '/university/watch/lo-first-call-shopper',
    points: 25,
    questions: [
      {
        id: 'q1',
        prompt: 'This class is about:',
        choices: [
          'Stopping the client from shopping at all',
          'Showing what actually makes up the cost of the loan',
          'Matching the lowest fee you hear',
        ],
        answer: 1,
      },
      {
        id: 'q2',
        prompt: 'Time to close is:',
        choices: [
          'Not a cost — only fees count',
          'A real cost, including lock extensions',
          'Something processing owns, so ignore it on the call',
        ],
        answer: 1,
      },
      {
        id: 'q3',
        prompt: 'When they say they will look around, you:',
        choices: [
          'Tell them not to call anyone else',
          'Remind them they will not call 4,000 lenders, then ask what they need to see to commit',
          'Email a rate and wait three weeks',
        ],
        answer: 1,
      },
    ],
  },
  {
    id: 'lo-first-call-rate-1',
    title: 'First Call — Rate and Fees, Part 1',
    duration: '23 min',
    catalog: 'metafury',
    group: 'convert',
    summary: 'Prepare the cost answer. One out-of-pocket if required. Do not dump the sheet.',
    href: '/university/watch/lo-first-call-rate-1',
    points: 20,
    questions: [
      {
        id: 'q1',
        prompt: 'On a first-call cost question, you:',
        choices: [
          'Wing it based on how you feel that day',
          'Use a prepared line, then slow the pace before you answer',
          'Read every fee on the sheet',
        ],
        answer: 1,
      },
      {
        id: 'q2',
        prompt: 'The usual out-of-pocket on that call is:',
        choices: [
          'Title, escrow, and the lender fee, all cash today',
          'The appraisal, if one is required — everything else is in the loan',
          'Whatever number they found online',
        ],
        answer: 1,
      },
      {
        id: 'q3',
        prompt: 'A smoke screen is different from an objection because:',
        choices: [
          'It is a wall to end the call, not a deal they are objecting to',
          'It always means they will never close',
          'It only happens after you present a full loan',
        ],
        answer: 0,
      },
    ],
  },
  {
    id: 'lo-first-call-rate-2',
    title: 'First Call — Rate and Fees, Part 2',
    duration: '39 min',
    catalog: 'metafury',
    group: 'convert',
    summary: 'They decide the rate. You need FICO, value, and a payoff — not a teaser.',
    href: '/university/watch/lo-first-call-rate-2',
    points: 25,
    questions: [
      {
        id: 'q1',
        prompt: 'A first-call rate without a file is:',
        choices: [
          'Fine if you stay a little high',
          'A guess. Exact FICO, value, and payoff decide the close',
          'What website Emily should give them',
        ],
        answer: 1,
      },
      {
        id: 'q2',
        prompt: 'The three things that set the rate they close with are:',
        choices: [
          'The ad they saw, your mood, and the competitor’s estimate',
          'Exact FICO, the value, and a certified payoff',
          'Only the lock desk overlay',
        ],
        answer: 1,
      },
      {
        id: 'q3',
        prompt: 'If they still want to shop quotes, you:',
        choices: [
          'Bid against a stack of loan estimates',
          'Keep a method, reroute to a file like theirs, and do not sound dodgy',
          'Invent a lower number so they stay',
        ],
        answer: 1,
      },
    ],
  },
  {
    id: 'lo-first-call-smoke-1',
    title: 'First Call — Smoke Screens, Part 1',
    duration: '35 min',
    catalog: 'metafury',
    group: 'convert',
    summary: 'Three swings. Email, spouse, busy, already working with someone, we don’t qualify.',
    href: '/university/watch/lo-first-call-smoke-1',
    points: 25,
    questions: [
      {
        id: 'q1',
        prompt: 'If you handle a smoke screen like an objection, you:',
        choices: ['Win the call', 'Lose', 'Automatically get the appointment'],
        answer: 1,
      },
      {
        id: 'q2',
        prompt: 'When they ask you to email something, you:',
        choices: [
          'Say no',
          'Say yes, then talk through what they need to see right now',
          'Send a full loan estimate with a rate',
        ],
        answer: 1,
      },
      {
        id: 'q3',
        prompt: '“We don’t qualify” on a first call means you:',
        choices: [
          'Hang up',
          'Give sixty seconds of hope and diagnose before you agree with them',
          'Quote a program so they feel better',
        ],
        answer: 1,
      },
    ],
  },
  {
    id: 'lo-first-call-smoke-2',
    title: 'First Call — Smoke Screens, Part 2',
    duration: '16 min',
    catalog: 'metafury',
    group: 'convert',
    summary: 'No-cost, the appraisal, points, and looky-loos. Keep the call moving.',
    href: '/university/watch/lo-first-call-smoke-2',
    points: 20,
    questions: [
      {
        id: 'q1',
        prompt: '“I don’t want to pay for an appraisal” is best handled by:',
        choices: [
          '“Well, you have to.”',
          'They borrow the card company’s money for 30 days and recoup it at close',
          'Waiving every fee on the first call',
        ],
        answer: 1,
      },
      {
        id: 'q2',
        prompt: 'A looky-loo is missing:',
        choices: ['A credit score', 'Enough interest', 'A first mortgage'],
        answer: 1,
      },
      {
        id: 'q3',
        prompt: 'On a no-cost request, you:',
        choices: [
          'Match the ad and stop talking',
          'Walk recapture and how long they will be in the house',
          'Tell them no-cost loans do not exist',
        ],
        answer: 1,
      },
    ],
  },
  {
    id: 'lo-selling-vs-closing-1',
    title: 'Selling vs Closing, Part 1 — Closing Can Be Taught',
    duration: '14 min',
    catalog: 'metafury',
    group: 'convert',
    summary: 'Selling builds credibility. Closing asks. Closers are taught, not born.',
    href: '/university/watch/lo-selling-vs-closing-1',
    points: 20,
    questions: [
      {
        id: 'q1',
        prompt: 'Closing is:',
        choices: [
          'A talent you either have or you do not',
          'A skill you can teach, practice, and get better at',
          'The same thing as being a good talker',
        ],
        answer: 1,
      },
      {
        id: 'q2',
        prompt: 'Without a close, a good conversation is:',
        choices: [
          'Still a sale',
          'Mostly wasted time — credibility without a next step',
          'Better than asking, because asking is rude',
        ],
        answer: 1,
      },
      {
        id: 'q3',
        prompt: 'Habit one is that closers:',
        choices: [
          'Price a few scenarios and dial',
          'Prepare like a golfer — control what they can, including objections',
          'Only close after the loan is already locked',
        ],
        answer: 1,
      },
    ],
  },
  {
    id: 'lo-selling-vs-closing-2',
    title: 'Selling vs Closing, Part 2 — Buying Signals',
    duration: '30 min',
    catalog: 'metafury',
    group: 'convert',
    summary: 'Catch the signpost. Fuel mild interest. Trial-close the idea. Do not miss the question.',
    href: '/university/watch/lo-selling-vs-closing-2',
    points: 25,
    questions: [
      {
        id: 'q1',
        prompt: '“What are the closing costs?” on a live call is usually:',
        choices: [
          'A bad question you should dodge',
          'A buying signal — they are already in',
          'Proof they will never move forward',
        ],
        answer: 1,
      },
      {
        id: 'q2',
        prompt: 'A medium buying signal means you:',
        choices: [
          'Jump straight to a hard close',
          'Fuel the interest, then check the idea',
          'Hang up so you do not sound pushy',
        ],
        answer: 1,
      },
      {
        id: 'q3',
        prompt: 'If you trial-close too hard, you:',
        choices: [
          'Apologize, back up, and keep the conversation',
          'Double down until they say yes',
          'Send an email and wait',
        ],
        answer: 0,
      },
    ],
  },
  {
    id: 'lo-selling-vs-closing-3',
    title: 'Selling vs Closing, Part 3 — Ask, Then Be Quiet',
    duration: '24 min',
    catalog: 'metafury',
    group: 'convert',
    summary: 'Ask for the business. Direct, assumptive, or leaning. After you ask, do not fill the silence.',
    href: '/university/watch/lo-selling-vs-closing-3',
    points: 20,
    questions: [
      {
        id: 'q1',
        prompt: 'Habit four is:',
        choices: [
          'Wait until they volunteer to buy',
          'Ask for the business — first call, appointment, or restructure',
          'Email a recap and hope they reply',
        ],
        answer: 1,
      },
      {
        id: 'q2',
        prompt: 'An assumptive close works by:',
        choices: [
          'Closing on a smaller admin step after you assume they are in',
          'Listing every program until they pick one',
          'Matching a competitor’s loan estimate',
        ],
        answer: 0,
      },
      {
        id: 'q3',
        prompt: 'After you ask, habit five is:',
        choices: [
          'Fill the pause so it is not awkward',
          'Stay quiet and let them answer — yes, no, or a real objection',
          'Offer to email more information',
        ],
        answer: 1,
      },
    ],
  },
  {
    id: 'lo-system',
    title: 'The Loan Officer System That Converts',
    duration: 'YouTube',
    catalog: 'questrock',
    group: 'convert',
    summary: 'The LO system, from first conversation to conversion.',
    href: 'https://youtu.be/eptgSP3tpWQ',
    external: true,
    points: 10,
  },
  {
    id: 'first-call',
    title: '8-Step First Call Training',
    duration: 'YouTube',
    catalog: 'questrock',
    group: 'convert',
    summary: 'The first call, in order.',
    href: 'https://youtu.be/kdd_qdJe9Yw',
    external: true,
    points: 10,
  },
  {
    id: 'lead-to-app',
    title: 'New Lead to Application — Hub & Shape',
    duration: 'Loom',
    catalog: 'questrock',
    group: 'run-file',
    summary: 'Intelligence Hub and Shape CRM — new lead to application.',
    href: 'https://www.loom.com/share/ae0783a0cfd941ccbfdb92651f98e112',
    external: true,
    points: 10,
  },
  {
    id: 'credit-to-close',
    title: 'Credit to Close — LendingPad',
    duration: 'Loom',
    catalog: 'questrock',
    group: 'run-file',
    summary: 'LendingPad from credit through close.',
    href: 'https://www.loom.com/share/61fd0dd375b3458da2126772f6e178ae',
    external: true,
    points: 10,
  },
];

function enrichCourse(course: UniversityCourse): UniversityCourse {
  const youtubeId = resolveCourseYoutubeId(course.id, course.youtubeId);
  if (youtubeId) {
    return { ...course, mediaFile: undefined, youtubeId, catalog: 'questrock' };
  }
  return { ...course, mediaFile: undefined };
}

export function coursesForSeat(trackId: string, seatId: string): UniversityCourse[] {
  if (trackId === 'sales' && seatId === 'loan-officer') return loCourses.map(enrichCourse);
  return [];
}

export function getSeat(trackId: string, seatId: string): { track: UniversityTrack; seat: UniversitySeat } | null {
  const track = tracks.find((item) => item.id === trackId);
  const seat = track?.seats.find((item) => item.id === seatId);
  if (!track || !seat) return null;
  return { track, seat };
}

export function getCourse(courseId: string): UniversityCourse | undefined {
  const course = loCourses.find((item) => item.id === courseId);
  return course ? enrichCourse(course) : undefined;
}

export type UniversityEquipment = {
  hasComputer: boolean;
  os: 'windows' | 'mac' | 'other' | '';
  model: string;
  processor: string;
  ram: string;
  storage: string;
  notes: string;
};

export function emptyEquipment(): UniversityEquipment {
  return {
    hasComputer: true,
    os: '',
    model: '',
    processor: '',
    ram: '',
    storage: '',
    notes: '',
  };
}

export function isUniversityEquipment(value: unknown): value is UniversityEquipment {
  if (!value || typeof value !== 'object') return false;
  const row = value as Partial<UniversityEquipment>;
  return typeof row.hasComputer === 'boolean';
}

export type UniversityProgress = {
  orientation: string[];
  watched: string[];
  completed: Record<string, { score: number; points: number }>;
  certs: string[];
  pointsTotal: number;
  equipment: UniversityEquipment | null;
};

export function emptyProgress(): UniversityProgress {
  return { orientation: [], watched: [], completed: {}, certs: [], pointsTotal: 0, equipment: null };
}

/** Failed quiz attempts are stored with 0 points. Only a saved pass counts. */
export function coursePassed(
  progress: UniversityProgress,
  courseId: string,
): boolean {
  return (progress.completed[courseId]?.points ?? 0) > 0;
}

export function orientationComplete(progress: UniversityProgress): boolean {
  const required = [
    ORIENTATION_SECTIONS.tools,
    ORIENTATION_SECTIONS.team,
    ORIENTATION_SECTIONS.equipment,
    ORIENTATION_SECTIONS.confirm,
  ];
  if (required.every((id) => progress.orientation.includes(id))) return true;
  return LEGACY_ORIENTATION_IDS.every((id) => progress.orientation.includes(id));
}

export function publicMediaUrl(fileName: string | undefined): string | undefined {
  if (!fileName) return undefined;
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, '');
  if (!base) return undefined;
  return `${base}/storage/v1/object/public/university-media/${fileName}`;
}

export function scoreQuiz(
  course: UniversityCourse,
  picks: Record<string, number>,
): { score: number; points: number; passed: boolean } {
  const questions = course.questions ?? [];
  const score = questions.filter((question) => picks[question.id] === question.answer).length;
  const passed = questions.length > 0 && score >= Math.ceil(questions.length * (2 / 3));
  return { score, points: passed ? course.points : 0, passed };
}
