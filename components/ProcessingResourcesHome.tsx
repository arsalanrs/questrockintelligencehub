'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Building2, ClipboardList, Landmark } from 'lucide-react';
import { InvestorDirectory } from '@/components/InvestorDirectory';
import { LoanSubmissionChecklist } from '@/components/LoanSubmissionChecklist';
import { TitleInsurancePanel } from '@/components/TitleInsurancePanel';

const tabs = [
  { id: 'checklists', label: 'Checklists', icon: ClipboardList },
  { id: 'title', label: 'Title & Insurance', icon: Landmark },
  { id: 'investors', label: 'QuestRock Investors', icon: Building2 },
] as const;

type TabId = (typeof tabs)[number]['id'];

function resolveTab(value?: string): TabId {
  if (value === 'title' || value === 'investors' || value === 'checklists') return value;
  return 'checklists';
}

export function ProcessingResourcesHome({
  initialTab,
  initialProfileId,
}: {
  initialTab?: string;
  initialProfileId?: string;
}) {
  const [tab, setTab] = useState<TabId>(() =>
    initialProfileId ? 'investors' : resolveTab(initialTab),
  );

  return (
    <div>
      <div className="mb-6 flex flex-wrap gap-2">
        {tabs.map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold ${
                active
                  ? 'bg-green text-white'
                  : 'border border-[var(--line)] bg-white text-green hover:bg-green-pale'
              }`}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </button>
          );
        })}
      </div>

      {tab === 'checklists' ? (
        <>
          <p className="mb-4 max-w-2xl text-left text-sm leading-tight text-text-muted">
            Full processing list. Loan officers see a shorter version under LO Resources.
          </p>
          <LoanSubmissionChecklist audience="processing" />
        </>
      ) : null}

      {tab === 'title' ? (
        <>
          <p className="mb-4 max-w-2xl text-left text-sm leading-tight text-text-muted">
            Select a lender to copy the loss payee / mortgagee clause and title insured name.
          </p>
          <TitleInsurancePanel />
        </>
      ) : null}

      {tab === 'investors' ? <InvestorDirectory initialProfileId={initialProfileId} /> : null}

      {tab !== 'investors' ? (
        <p className="mt-8 text-sm text-text-muted">
          LO view:{' '}
          <Link href="/tools/lo-resources/checklists" className="font-medium text-green-mid no-underline hover:underline">
            LO Resources checklists
          </Link>
        </p>
      ) : null}
    </div>
  );
}
