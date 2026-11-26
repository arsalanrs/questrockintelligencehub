import { UniversityOrientation } from '@/components/UniversityOrientation';
import { UniversityShell } from '@/components/UniversityShell';

export const metadata = {
  title: 'Orientation — QuestRock University',
  description: 'Set up your tools, meet the team, and get ready for Day 1.',
};

export default function UniversityOrientationPage() {
  return (
    <UniversityShell backHref="/university" backLabel="← QuestRock University">
      <UniversityOrientation />
    </UniversityShell>
  );
}
