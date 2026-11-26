import { HubSidebarPanel } from '@/components/HubSidebarPanel';

type HeroProps = {
  projectCount: number;
  liveDeployCount: number;
};

export function Hero({ projectCount, liveDeployCount }: HeroProps) {
  return (
    <section id="overview" className="mx-auto max-w-hub px-6 pb-6 pt-8 sm:px-12 sm:pt-10">
      <div className="grid items-center gap-8 rounded-[22px] bg-green px-6 py-8 text-white sm:px-8 sm:py-9 lg:grid-cols-[1.3fr_1fr] lg:gap-8">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#d1dfd4]">Central command</p>
          <h1 className="font-display mt-3 text-[clamp(2rem,4vw,3rem)] font-medium leading-[1.12] tracking-tight text-white">
            All your tools,
            <br />
            one destination.
          </h1>
          <p className="mt-3 max-w-[580px] text-[15px] font-light leading-relaxed text-[#d1dfd4]">
            The Questrock Intelligence Hub brings platforms, dashboards, and automation together in
            one simple place—so anyone can find what they need and move work forward.
          </p>
          <div className="mt-6 flex flex-wrap gap-6 border-t border-white/20 pt-5 sm:gap-8">
            <div>
              <strong className="block font-display text-[32px] font-medium leading-none">{projectCount}</strong>
              <span className="mt-1.5 block text-[11px] uppercase tracking-[0.07em] text-[#d5e2d8]">Projects</span>
            </div>
            <div>
              <strong className="block font-display text-[32px] font-medium leading-none">{liveDeployCount}</strong>
              <span className="mt-1.5 block text-[11px] uppercase tracking-[0.07em] text-[#d5e2d8]">Live</span>
            </div>
            <div>
              <strong className="block font-display text-[32px] font-medium leading-none">∞</strong>
              <span className="mt-1.5 block text-[11px] uppercase tracking-[0.07em] text-[#d5e2d8]">Possibilities</span>
            </div>
          </div>
        </div>
        <HubSidebarPanel />
      </div>
    </section>
  );
}
