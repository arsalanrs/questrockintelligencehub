'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  additionalPortalReferences,
  brokerPartners,
  channelLabel,
  channelProgramsLabel,
  filterRankedPartners,
  INVESTOR_FHA_POLICY,
  isFeaturedNonDelegated,
  isSafeHttpsUrl,
  nonDelegatedPartners,
  otherChannelPartner,
  partnerInitials,
  type RankedPartner,
} from '@/lib/investor-directory';

function AddDetails() {
  return <span className="font-semibold text-green-mid">＋ Add details</span>;
}

function logoSlotClass(large?: boolean) {
  return `flex shrink-0 items-center justify-center overflow-hidden border-r border-[rgba(184,138,68,0.44)] pr-2.5 ${
    large ? 'h-[53px] w-[75px]' : 'h-[47px] w-[63px]'
  }`;
}

function Monogram({ name, large }: { name: string; large?: boolean }) {
  return (
    <span className={`${logoSlotClass(large)} flex-col text-green-mid`} aria-hidden>
      <strong className="text-[19px] tracking-wide">{partnerInitials(name)}</strong>
      <small className="text-[8px] font-normal tracking-[0.1em] text-text-muted">LOGO</small>
    </span>
  );
}

function LogoSlot({ name, src, large }: { name: string; src: string | null; large?: boolean }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return <Monogram name={name} large={large} />;
  return (
    <span className={logoSlotClass(large)} aria-hidden>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt=""
        className="h-full w-full object-contain"
        onError={() => setFailed(true)}
      />
    </span>
  );
}

function PartnerCard({
  partner,
  featured,
  onOpen,
}: {
  partner: RankedPartner;
  featured: boolean;
  onOpen: (partner: RankedPartner, trigger: HTMLButtonElement) => void;
}) {
  const subtitle =
    partner.channel === 'non-delegated' ? partner.internal_name || 'Add details' : null;

  return (
    <button
      type="button"
      onClick={(event) => onOpen(partner, event.currentTarget)}
      aria-label={`Open ${partner.name}, ${partner.channel === 'non-delegated' ? 'Non-Delegated Partners' : 'Broker Partners'}`}
      className={`group relative flex min-h-[80px] w-full items-center gap-3 rounded-[13px] border bg-white px-4 py-3 text-left text-green transition-[border-color,box-shadow,transform] duration-150 hover:-translate-y-0.5 hover:border-green-mid hover:shadow-[0_7px_20px_rgba(26,60,46,0.06)] ${
        featured
          ? 'min-h-[95px] border-[#b88a44] bg-gradient-to-br from-white to-cream pt-6'
          : 'border-[var(--line)]'
      }`}
    >
      <LogoSlot name={partner.name} src={partner.official_logo} />
      <span className="min-w-0 flex-1">
        <strong className="block text-[16px] font-bold leading-snug">{partner.name}</strong>
        {subtitle ? <small className="mt-1 block text-xs text-text-muted">{subtitle}</small> : null}
      </span>
      {featured ? (
        <span className="absolute right-3 top-1.5 rounded-full border border-[#caa974] bg-[#f4e7cf] px-2 py-0.5 text-[10px] font-semibold text-[#63491f]">
          Most used
        </span>
      ) : null}
      <span className="text-2xl font-normal text-green-mid" aria-hidden>
        ›
      </span>
    </button>
  );
}

function ProgramEmpty({ note }: { note: string }) {
  return (
    <div className="mt-3 flex items-center gap-4">
      <div className="flex h-[98px] w-[98px] shrink-0 flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-[#b4c4b8] bg-cream text-green-mid">
        <span className="text-[27px] leading-none">＋</span>
        <strong className="text-xs">Add details</strong>
      </div>
      <p className="max-w-[210px] text-[13px] text-text-muted">{note}</p>
    </div>
  );
}

function ProfileDialog({
  partner,
  onClose,
  onOpenOther,
}: {
  partner: RankedPartner;
  onClose: () => void;
  onOpenOther: (other: RankedPartner) => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const other = otherChannelPartner(partner);
  const httpsPortal = isSafeHttpsUrl(partner.portal_url);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();
    closeRef.current?.focus();
  }, [partner.id]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className="investor-profile w-[min(560px,calc(100%-30px))] max-h-[90dvh] overflow-auto rounded-[19px] border border-[var(--line)] bg-white p-0 text-text-dark shadow-[0_25px_90px_rgba(21,51,39,0.31)] backdrop:bg-[rgba(23,58,44,0.4)] backdrop:backdrop-blur-[2px]"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      onClose={onClose}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <div className="flex items-center gap-4 border-b border-[var(--line)] bg-cream px-6 py-6">
        <LogoSlot name={partner.name} src={partner.official_logo} large />
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-green-mid">{channelLabel(partner.channel)}</p>
          <h2 id={titleId} className="font-display mt-1 text-[27px] font-medium leading-tight text-green">
            {partner.name}
          </h2>
        </div>
        <button
          ref={closeRef}
          type="button"
          className="ml-auto shrink-0 self-start rounded-full border border-[var(--line)] bg-white text-2xl leading-none text-green"
          style={{ width: 38, height: 38 }}
          aria-label="Close profile"
          onClick={onClose}
        >
          ×
        </button>
      </div>
      <div className="px-6 py-5">
        <dl className="m-0">
          {partner.channel === 'non-delegated' ? (
            <div className="grid grid-cols-1 items-baseline gap-1 border-0 py-2 sm:grid-cols-[146px_1fr] sm:gap-2.5">
              <dt className="text-[13px] text-text-muted">QuestRock name</dt>
              <dd className="m-0 text-sm font-semibold text-green">{partner.internal_name || <AddDetails />}</dd>
            </div>
          ) : null}
          <div className="grid grid-cols-1 items-baseline gap-1 py-2 sm:grid-cols-[146px_1fr] sm:gap-2.5">
            <dt className="text-[13px] text-text-muted">Account executive</dt>
            <dd className="m-0 text-sm font-semibold text-green">
              {partner.account_executive || <AddDetails />}
            </dd>
          </div>
          <div className="grid grid-cols-1 items-baseline gap-1 py-2 sm:grid-cols-[146px_1fr] sm:gap-2.5">
            <dt className="text-[13px] text-text-muted">Partner portal</dt>
            <dd className="m-0 text-sm font-semibold text-green">
              {httpsPortal ? (
                <>
                  <a
                    href={partner.portal_url ?? undefined}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="break-all font-semibold text-green-mid no-underline hover:underline"
                  >
                    Open supplied portal ↗
                  </a>
                  {partner.portal_status === 'mapping-to-confirm' ? (
                    <small className="mt-1 block text-[11px] font-normal leading-snug text-text-muted">
                      Rocket Mortgage → Rocket TPO mapping to confirm
                    </small>
                  ) : null}
                </>
              ) : (
                <>
                  <AddDetails />
                  {partner.company_key === 'averra' && partner.channel === 'broker' ? (
                    <small className="mt-1 block text-[11px] font-normal leading-snug text-text-muted">
                      HomePoint portal is supplied for the non-delegated profile. Confirm broker portal separately.
                    </small>
                  ) : null}
                </>
              )}
            </dd>
          </div>
        </dl>

        <div className="mt-3.5 border-t border-[var(--line)] pt-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-green-mid">Program types</p>
          <h3 className="font-display mt-1 text-lg text-green">{channelProgramsLabel(partner.channel)}</h3>
          {partner.programs?.length ? (
            <ul className="mt-3 flex flex-wrap gap-3">
              {partner.programs.map((program) => (
                <li
                  key={program}
                  className="flex h-[98px] w-[98px] flex-col items-center justify-center rounded-xl bg-green-pale text-center text-xs font-semibold text-green-mid"
                >
                  {program}
                </li>
              ))}
            </ul>
          ) : (
            <ProgramEmpty note="No verified programs supplied for this channel." />
          )}
        </div>

        {other ? (
          <div className="mt-4 border-t border-[var(--line)] pt-4">
            <h3 className="font-display text-lg text-green">{channelProgramsLabel(other.channel)}</h3>
            {other.programs?.length ? (
              <ul className="mt-3 flex flex-wrap gap-3">
                {other.programs.map((program) => (
                  <li
                    key={program}
                    className="flex h-[98px] w-[98px] flex-col items-center justify-center rounded-xl bg-green-pale text-center text-xs font-semibold text-green-mid"
                  >
                    {program}
                  </li>
                ))}
              </ul>
            ) : (
              <ProgramEmpty note="Separate program list for the other channel." />
            )}
            <button
              type="button"
              className="mt-4 inline-flex min-h-11 items-center rounded-full border border-[var(--line)] bg-white px-4 text-[13px] font-semibold text-green"
              onClick={() => onOpenOther(other)}
            >
              View other channel profile →
            </button>
          </div>
        ) : null}

        <p className="mt-5 rounded-[5px] border-l-[3px] border-[var(--gold)] bg-cream px-3 py-2.5 text-xs text-green">
          {INVESTOR_FHA_POLICY}
        </p>
      </div>
    </dialog>
  );
}

export function InvestorDirectory({ initialProfileId }: { initialProfileId?: string }) {
  const [query, setQuery] = useState('');
  const [openPartner, setOpenPartner] = useState<RankedPartner | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const searchId = useId();

  useEffect(() => {
    if (!initialProfileId) return;
    const match = filterRankedPartners('').find((partner) => partner.id === initialProfileId);
    if (match) setOpenPartner(match);
  }, [initialProfileId]);

  const visible = useMemo(() => filterRankedPartners(query), [query]);
  const visibleNd = visible.filter((p) => p.channel === 'non-delegated');
  const visibleBr = visible.filter((p) => p.channel === 'broker');
  const noResults = visible.length === 0;

  function openProfile(partner: RankedPartner, trigger?: HTMLButtonElement) {
    if (trigger) triggerRef.current = trigger;
    setOpenPartner(partner);
  }

  function closeProfile() {
    setOpenPartner(null);
    triggerRef.current?.focus();
  }

  return (
    <div>
      <section className="px-0 pb-5 pt-3 text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-green-mid">QUESTROCK · PARTNER DIRECTORY</p>
        <div className="mt-2.5 flex items-center justify-center gap-6">
          <span className="hidden h-px w-[14%] bg-[var(--gold)] sm:block" aria-hidden />
          <h2 className="font-display text-[clamp(32px,4vw,46px)] font-medium leading-tight text-green">QuestRock Investors</h2>
          <span className="hidden h-px w-[14%] bg-[var(--gold)] sm:block" aria-hidden />
        </div>
        <p className="mt-2 text-[15px] text-text-muted">Partner directory for loan officers and processing</p>
      </section>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <label
          htmlFor={searchId}
          className="flex min-w-[260px] max-w-[440px] flex-1 items-center gap-2.5 rounded-xl border border-[var(--line)] bg-white px-3.5 py-2.5 focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[var(--gold)]"
        >
          <span className="text-2xl leading-none text-green" aria-hidden>
            ⌕
          </span>
          <input
            id={searchId}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search investor or QuestRock name…"
            className="min-w-0 flex-1 border-0 bg-transparent text-[15px] text-green outline-none"
          />
          {query ? (
            <button
              type="button"
              aria-label="Clear search"
              className="border-0 bg-transparent text-xl text-green-mid"
              onClick={() => setQuery('')}
            >
              ×
            </button>
          ) : null}
        </label>
        <div className="flex items-center gap-2.5 rounded-[10px] border border-[#dfd5c1] bg-cream px-3 py-2 text-xs text-green">
          <b className="text-[#775827]">FHA</b>
          <span>All FHA loans are brokered.</span>
        </div>
      </div>

      {noResults ? (
        <div className="rounded-[18px] border border-[var(--line)] bg-white p-6">
          <h3 className="font-display text-2xl text-green">No partners match your search.</h3>
          <p className="mt-2 text-sm text-text-muted">Try another company or internal name.</p>
        </div>
      ) : null}

      {visibleNd.length ? (
        <section className="mb-9" aria-labelledby="nd-heading">
          <div className="mb-1.5 flex items-center gap-3.5">
            <h3 id="nd-heading" className="font-display text-[26px] text-green">
              Non-Delegated Partners
            </h3>
            <span className="h-px flex-1 bg-[rgba(184,138,68,0.5)]" aria-hidden />
            <span className="hidden text-xs text-text-muted sm:inline">
              {visibleNd.length} partner{visibleNd.length === 1 ? '' : 's'}
            </span>
          </div>
          <p className="mb-3.5 text-[13px] text-text-muted">
            Select a partner to view contacts, portal access and channel-specific programs.
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {visibleNd.map((partner) => (
              <PartnerCard
                key={partner.id}
                partner={partner}
                featured={isFeaturedNonDelegated(partner)}
                onOpen={openProfile}
              />
            ))}
          </div>
        </section>
      ) : null}

      {visibleBr.length ? (
        <section className="mb-9" aria-labelledby="br-heading">
          <div className="mb-1.5 flex items-center gap-3.5">
            <h3 id="br-heading" className="font-display text-[26px] text-green">
              Broker Partners
            </h3>
            <span className="h-px flex-1 bg-[rgba(184,138,68,0.5)]" aria-hidden />
            <span className="hidden text-xs text-text-muted sm:inline">
              {visibleBr.length} partner{visibleBr.length === 1 ? '' : 's'}
            </span>
          </div>
          <p className="mb-3.5 text-[13px] text-text-muted">Regular company names for brokered files and disclosures.</p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {visibleBr.map((partner) => (
              <PartnerCard key={partner.id} partner={partner} featured={false} onOpen={openProfile} />
            ))}
          </div>
        </section>
      ) : null}

      <section className="mb-4">
          <details className="rounded-[13px] border border-[var(--line)] bg-cream p-4">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-semibold text-green [&::-webkit-details-marker]:hidden">
              Additional portal references
              <span className="text-xs font-normal text-text-muted">4 supplied · channel pending</span>
            </summary>
            <p className="my-3 text-[13px] text-text-muted">These are not assigned to a channel or ranking until confirmed.</p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {additionalPortalReferences.map((ref) => (
                <a
                  key={ref.name}
                  href={ref.portal_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 rounded-xl border border-[var(--line)] bg-white p-4 text-green no-underline hover:border-green-mid"
                >
                  <LogoSlot name={ref.name} src={ref.official_logo ?? null} />
                  <span className="flex min-w-0 flex-col gap-1.5">
                  <strong>{ref.name}</strong>
                  <small className="text-xs text-green-mid">Open supplied portal ↗</small>
                  </span>
                </a>
              ))}
            </div>
          </details>
        </section>

      {openPartner ? (
        <ProfileDialog
          partner={openPartner}
          onClose={closeProfile}
          onOpenOther={(other) => setOpenPartner(other)}
        />
      ) : null}

      <p className="sr-only">
        Ranked directory has {nonDelegatedPartners.length} non-delegated and {brokerPartners.length} broker partners.
      </p>
    </div>
  );
}
