import type { LucideIcon } from 'lucide-react';
import {
  BarChart3,
  Building2,
  Calculator,
  Captions,
  ClipboardList,
  CreditCard,
  Headphones,
  Landmark,
  LayoutDashboard,
  LifeBuoy,
  ShieldCheck,
  TableProperties,
  Trophy,
} from 'lucide-react';

export type ProjectAction = {
  label: string;
  href: string;
  external?: boolean;
};

export type Project = {
  id: string;
  name: string;
  url: string;
  /** When set, clicking the card uses this URL (SSO launch) instead of url. */
  ssoUrl?: string;
  /** When set, card shows action buttons instead of a single launch link. */
  actions?: ProjectAction[];
  description: string;
  subtitle?: string;
  ctaLabel?: string;
  tag: string;
  color: 'green' | 'blue';
  /** One icon, or two (e.g. transcript → fields). */
  icon: LucideIcon | [LucideIcon, LucideIcon];
  status: 'live' | 'updated' | 'building';
  lastCommit: string;
  lastCommitTime: string;
  /** When `reporting`, shown in the Reporting box—not All Platforms. */
  section?: 'platforms' | 'reporting';
};

export const projects: Project[] = [
  {
    id: 'it-support',
    name: 'IT Support',
    url: '/support',
    description:
      'Submit IT tickets from the Hub — Shape, SSO, dashboards, email, or device issues routed to arashid@questrock.com.',
    tag: 'Internal',
    color: 'green',
    icon: LifeBuoy,
    status: 'live',
    lastCommit: 'Formspree → Systems',
    lastCommitTime: 'Today',
  },
  {
    id: 'shape-crm',
    name: 'Shape CRM',
    url: 'https://secure.setshape.com/login',
    description:
      'Sign in to Shape—prospects, pipeline, notes, and LO assignments. Use after inbound or QuestMail calls to send applications.',
    tag: 'CRM',
    color: 'green',
    icon: Building2,
    status: 'live',
    lastCommit: 'secure.setshape.com',
    lastCommitTime: 'Always on',
  },
  {
    id: 'lendingpad',
    name: 'LendingPad LOS',
    url: 'https://prod.lendingpad.com/questrock-llc/login',
    description:
      'QuestRock loan origination—structure deals, upload docs, track conditions, and move files to closing.',
    tag: 'LOS',
    color: 'blue',
    icon: Landmark,
    status: 'live',
    lastCommit: 'QuestRock LLC portal',
    lastCommitTime: 'Always on',
  },
  {
    id: 'investor-hub',
    name: 'QuestRock Investor Hub',
    url: 'https://qrinvestorhub.vercel.app/investor-hub/apply',
    actions: [
      {
        label: 'Ops',
        href: '/api/launch?appId=investor-hub-ops',
      },
      {
        label: 'My Apply Link',
        href: '/api/investor-hub/my-apply-link',
      },
      {
        label: 'Apply',
        href: 'https://qrinvestorhub.vercel.app/investor-hub/apply',
        external: true,
      },
    ],
    description:
      'Investor intake desk—open Ops with your Hub login to work leads (yours if you’re an LO; all leads for leadership). Use My Apply Link to send a borrower/investor through your attributed form.',
    tag: 'Investor',
    color: 'green',
    icon: ClipboardList,
    status: 'live',
    lastCommit: 'QuestRock Investor Hub',
    lastCommitTime: 'Always on',
  },
  {
    id: 'call-tracker',
    name: 'Call Tracker',
    url: 'https://questrock-inbound-api.vercel.app/call-tracker/',
    ssoUrl: '/api/launch?appId=call-tracker',
    description:
      'Admin live feed of every inbound and QuestMail call—borrower, LO, channel, Shape link, and AI status.',
    tag: 'Reporting',
    color: 'blue',
    icon: Headphones,
    status: 'live',
    lastCommit: 'Admin call tracker desk',
    lastCommitTime: 'Today',
    section: 'reporting',
  },
  {
    id: 'email-campaign-tracker',
    name: 'Email Campaign Tracker',
    url: '/api/launch?appId=email-campaign-tracker',
    ssoUrl: '/api/launch?appId=email-campaign-tracker',
    subtitle: 'Instantly HELOC daily metrics',
    description:
      'Daily Instantly send, reply, and bounce metrics across HELOC campaigns—plus AI recommendations for the week.',
    tag: 'Reporting',
    color: 'green',
    icon: BarChart3,
    status: 'live',
    lastCommit: 'HELOC Instantly dashboard',
    lastCommitTime: 'Today',
    section: 'reporting',
  },
  {
    id: 'mailer-lo-desk',
    name: 'QuestMail LO Desk',
    url: 'https://questrock-inbound-api.vercel.app/mailer-lo/',
    ssoUrl: '/api/launch?appId=mailer-lo-desk',
    description:
      'QuestMail calling desk—search imported mailer leads by offer code, open Shape prospects, read call scripts, and log outcomes. SSO from Intelligence Hub.',
    tag: 'Inbound',
    color: 'green',
    icon: Headphones,
    status: 'live',
    lastCommit: 'Central Hub SSO via hub-sso',
    lastCommitTime: 'Today',
  },
  {
    id: 'shapephonezap',
    name: 'ShapePhoneZap',
    url: 'https://shapephonezap.vercel.app',
    ssoUrl: '/api/launch?appId=shapephonezap',
    description:
      'Turns call transcripts into structured fields—capture what was said on the phone and map it cleanly into the shapes your workflow needs.',
    tag: 'Outreach',
    color: 'green',
    icon: [Captions, TableProperties],
    status: 'live',
    lastCommit: 'Vercel: build into public/ and set outputDirectory',
    lastCommitTime: '4 minutes ago',
  },
  {
    id: 'qr-income-bot',
    name: 'QR Income Bot',
    url: 'https://qr-income-bot.vercel.app',
    ssoUrl: '/api/launch?appId=qr-income-bot',
    description:
      'Calculates and tracks income tied to QR activity—roll up revenue, spot trends, and keep totals current without spreadsheet gymnastics.',
    tag: 'Automation',
    color: 'blue',
    icon: Calculator,
    status: 'live',
    lastCommit: 'chore: remove token from .env.example; document env vars',
    lastCommitTime: 'Apr 5',
  },
  {
    id: 'creditrepair',
    name: 'Credit Repair',
    url: 'https://creditrepairv4.vercel.app',
    ssoUrl: '/api/launch?appId=creditrepair',
    description:
      'Credit repair workspace—review reports, log disputes and outcomes, and guide people step by step from intake to resolution.',
    tag: 'Finance',
    color: 'green',
    icon: CreditCard,
    status: 'live',
    lastCommit: 'fix: clearer integration errors and user sync',
    lastCommitTime: '3 days ago',
  },
  {
    id: 'qrdashboard',
    name: 'QR Dashboard',
    url: 'https://qrdashboard.vercel.app',
    ssoUrl: '/api/launch?appId=qrdashboard',
    description:
      'The wide-angle view—pulls metrics, pipelines, and connected data into one dashboard so anyone can see what is happening at a glance.',
    tag: 'Analytics',
    color: 'blue',
    icon: LayoutDashboard,
    status: 'live',
    lastCommit: 'Multi-user sync, migrations, and tooltips',
    lastCommitTime: 'Mar 29',
  },
  {
    id: 'verificationbot',
    name: 'Verification Bot',
    url: 'https://verificationbot.vercel.app',
    ssoUrl: '/api/launch?appId=verificationbot',
    description:
      'AI-powered loan eligibility pre-check — load a file, pull credit and conditions, and verify against Conforming, FHA, VA, USDA, Jumbo, and Non-QM guidelines in seconds.',
    tag: 'Processing',
    color: 'green',
    icon: ShieldCheck,
    status: 'building',
    lastCommit: 'GPT-4o guideline verification engine',
    lastCommitTime: 'Today',
  },
  {
    id: 'qrscoreboard',
    name: 'QR Scoreboard',
    url: 'https://qrscoreboard.vercel.app',
    ssoUrl: '/api/launch?appId=qrscoreboard',
    description:
      'Live rankings and leaderboards—compare results, celebrate wins, and keep teams aligned on who is moving the needle.',
    tag: 'Performance',
    color: 'blue',
    icon: Trophy,
    status: 'live',
    lastCommit: 'Committed team roster for scoreboard roles',
    lastCommitTime: 'Apr 8',
  },
];
