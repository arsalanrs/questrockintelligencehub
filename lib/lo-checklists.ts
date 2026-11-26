export const LOAN_PROGRAMS = [
  'Conventional',
  'FHA',
  'VA',
  'USDA',
  'NQM Bank Statement',
  'NQM 1099',
  'NQM Full Doc',
  'NQM No Income Doc',
  'NQM Asset Utilization',
  'DSCR',
] as const;

export const LOAN_PURPOSES = ['Purchase', 'Refinance'] as const;

export type LoanProgram = (typeof LOAN_PROGRAMS)[number];
export type LoanPurpose = (typeof LOAN_PURPOSES)[number];
export type ChecklistAudience = 'lo' | 'processing';

function isNqm(program: LoanProgram) {
  return program.startsWith('NQM') || program === 'DSCR';
}

function unique(items: string[]) {
  const seen = new Set<string>();
  return items.filter((item) => {
    if (seen.has(item)) return false;
    seen.add(item);
    return true;
  });
}

function programDocs(program: LoanProgram, purpose: LoanPurpose, audience: ChecklistAudience): string[] {
  const purchaseAssets =
    purpose === 'Purchase' || program === 'NQM Asset Utilization'
      ? ['2 months asset statements (all pages)']
      : [];
  const processing = audience === 'processing';

  switch (program) {
    case 'Conventional':
      return [
        'Most recent 30 days of paystubs',
        'W-2s for the last 2 years',
        'Most recent 2 years tax returns if self-employed',
        ...purchaseAssets,
      ];
    case 'FHA':
      return [
        ...(processing ? ['FHA case number / CAIVRS screening'] : []),
        'Most recent 30 days of paystubs',
        'W-2s for the last 2 years',
        ...purchaseAssets,
      ];
    case 'VA':
      return [
        ...(processing ? ['Certificate of Eligibility', 'DD-214 or statement of service'] : []),
        'Most recent LES or paystubs',
        ...purchaseAssets,
      ];
    case 'USDA':
      return [
        ...(processing ? ['USDA eligibility / income limit confirmation'] : []),
        'Most recent 30 days of paystubs',
        'W-2s for the last 2 years',
        ...purchaseAssets,
      ];
    case 'NQM Bank Statement':
      return [
        '12 or 24 months personal or business bank statements',
        'Business license or CPA letter if required',
        ...(processing ? ['P&L if overlay asks for it'] : []),
        '2 months reserve statements',
      ];
    case 'NQM 1099':
      return [
        'Most recent 1–2 years 1099s',
        ...(processing ? ['YTD income documentation'] : []),
        ...purchaseAssets,
      ];
    case 'NQM Full Doc':
      return [
        'Most recent 30 days of paystubs',
        '2 years tax returns (personal and business if applicable)',
        'W-2s or K-1s as applicable',
        ...purchaseAssets,
      ];
    case 'NQM No Income Doc':
      return processing
        ? [
            'Credit and asset package per overlay',
            'Occupancy / use of proceeds letter',
            'No income docs unless overlay requires residual income',
            'Reserves per program matrix',
          ]
        : [];
    case 'NQM Asset Utilization':
      return [
        'Asset statements covering the utilization lookback',
        ...(processing ? ['Seasoning / source of large deposits', 'Utilization worksheet'] : []),
        'Reserves after utilization',
      ];
    case 'DSCR':
      return [
        'Executed lease or market rent schedule',
        ...(processing ? ['DSCR worksheet / PITIA calc'] : []),
        'Property insurance and tax estimate',
        'Entity docs if vesting in an LLC',
      ];
    default:
      return [];
  }
}

export function checklistItems(
  program: LoanProgram,
  purpose: LoanPurpose,
  audience: ChecklistAudience = 'lo',
): string[] {
  const processing = audience === 'processing';
  const dscr = program === 'DSCR';
  const items: string[] = ['Borrower government-issued photo ID'];

  if (processing) {
    items.push(
      'Completed 1003 / URLA',
      'Credit report / tri-merge authorization',
      'Title / settlement estimate',
    );
  }

  if (purpose === 'Purchase') {
    items.push('Fully executed purchase contract', 'Earnest money proof');
    if (processing) {
      items.push('HOA docs if applicable');
    }
  } else {
    items.push('Mortgage statement for subject property');
    if (processing) {
      items.push(
        'Refinance authorization',
        'Note / payoff authorization',
        'Purpose of refinance (rate/term or cash-out)',
      );
    }
  }

  if (!dscr) {
    items.push(
      'Mortgage statement for all owned homes with a balance',
      'Homeowners insurance for all owned homes',
    );
  }

  if (isNqm(program) && !dscr) {
    items.push('Business narrative');
  }

  items.push(...programDocs(program, purpose, audience));
  return unique(items);
}
