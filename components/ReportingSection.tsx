import { ProjectCard } from '@/components/ProjectCard';
import type { Project } from '@/lib/projects';

type ReportingSectionProps = {
  projects: Project[];
};

export function ReportingSection({ projects }: ReportingSectionProps) {
  if (projects.length === 0) return null;

  return (
    <section className="mx-auto max-w-hub px-6 pb-10 sm:px-12" aria-labelledby="reporting-heading">
      <div className="rounded-[20px] border border-[var(--border-card)] bg-[var(--white)] p-6 shadow-[0_8px_32px_rgba(26,60,46,0.06)] sm:p-8">
        <div className="mb-6 flex items-center gap-4">
          <h2
            id="reporting-heading"
            className="whitespace-nowrap font-display text-lg font-medium text-text-dark sm:text-xl"
          >
            Reporting
          </h2>
          <div className="h-px flex-1 bg-[var(--border)]" />
        </div>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      </div>
    </section>
  );
}