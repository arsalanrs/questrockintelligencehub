import { UniversityDashboard } from '@/components/UniversityDashboard';
import { UniversityShell } from '@/components/UniversityShell';

export const metadata = {
  title: 'QuestRock University — Intelligence Hub',
  description: 'Your QuestRock orientation, learning, progress and certification.',
};

export default function UniversityHomePage() {
  return (
    <UniversityShell showProfile={false}>
      <UniversityDashboard />
    </UniversityShell>
  );
}
