import { UniversityProfile } from '@/components/UniversityProfile';
import { UniversityShell } from '@/components/UniversityShell';

export const metadata = {
  title: 'My Profile — QuestRock University',
  description: 'Your saved tools, computer, and team. Edit anytime after you continue.',
};

export default function UniversityProfilePage() {
  return (
    <UniversityShell
      kicker="QuestRock University"
      title="My Profile"
      description="What you already saved stays here. Change a tool or your computer without walking Orientation again."
      backHref="/university"
      backLabel="← QuestRock University"
      showProfile={false}
    >
      <UniversityProfile />
    </UniversityShell>
  );
}
