import { notFound } from 'next/navigation';
import { UniversityGate } from '@/components/UniversityGate';
import { UniversityLesson } from '@/components/UniversityLesson';
import { UniversityShell } from '@/components/UniversityShell';
import { getCourse, publicMediaUrl } from '@/lib/university';

type PageProps = {
  params: { courseId: string };
};

export function generateMetadata({ params }: PageProps) {
  const course = getCourse(params.courseId);
  return {
    title: course ? `${course.title} — QuestRock University` : 'Lesson — QuestRock University',
  };
}

export default function UniversityWatchPage({ params }: PageProps) {
  const course = getCourse(params.courseId);
  if (!course || course.external) notFound();

  return (
    <UniversityShell
      backHref="/university/training/sales/loan-officer"
      backLabel="← Back to classes"
    >
      <UniversityGate>
        <UniversityLesson
          course={course}
          youtubeId={course.youtubeId}
          mediaUrl={course.youtubeId ? undefined : publicMediaUrl(course.mediaFile)}
        />
      </UniversityGate>
    </UniversityShell>
  );
}
