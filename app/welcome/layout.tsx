import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Welcome to QuestRock',
  description: 'Get set up, meet the team, start training.',
};

export default function WelcomeLayout({ children }: { children: React.ReactNode }) {
  return children;
}
