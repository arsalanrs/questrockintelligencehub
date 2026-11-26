export type ActivityDot = 'green' | 'blue' | 'amber';

export type ActivityEntry = {
  id: string;
  dot: ActivityDot;
  title: string;
  commit: string;
  time: string;
};

/** Five most recent activity lines (QR Disposition excluded). */
export const recentActivity: ActivityEntry[] = [
  {
    id: 'call-tracker',
    dot: 'blue',
    title: 'Call Tracker',
    commit: ' — admin live feed of inbound and QuestMail calls',
    time: 'Today · main',
  },
  {
    id: 'mailer-lo-desk',
    dot: 'green',
    title: 'QuestMail LO Desk',
    commit: ' — Central Hub SSO via hub-sso',
    time: 'Today · main',
  },
  {
    id: 'creditrepair',
    dot: 'blue',
    title: 'Credit Repair',
    commit: ' — clearer integration errors and user sync',
    time: '3 days ago · main',
  },
  {
    id: 'qr-income-bot',
    dot: 'green',
    title: 'QR Income Bot',
    commit: ' — remove token from .env.example',
    time: 'Apr 5 · main',
  },
  {
    id: 'verificationbot',
    dot: 'green',
    title: 'Verification Bot',
    commit: ' — GPT-4o guideline verification engine',
    time: 'Today · main',
  },
];
