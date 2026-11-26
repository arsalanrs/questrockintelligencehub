import { ProjectCard } from '@/components/ProjectCard';
import type { Project } from '@/lib/projects';

type ReportingSectionProps = {
  projects: Project[];
};

export function ReportingSection({ projects }: ReportingSectionProps) {
  if (projects.length === 0) return null;

  return (
    <section className="mx-auto max-w-hub px-6 pb-8 sm:px-12" aria-labelledby="reporting-heading">
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 id="reporting-heading" className="font-display text-[28px] font-medium text-green">
          Reporting
        </h2>
        <span className="h-px flex-1 bg-[var(--line)]" aria-hidden />
      </div>
      <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 lg:grid-cols-3">
        {projects.map((project) => (
          <ProjectCard key={project.id} project={project} />
        ))}
      </div>
    </section>
  );
}
