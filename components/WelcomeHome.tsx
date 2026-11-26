'use client';

import { useMemo, useState } from 'react';

type Role = 'lo' | 'processor' | 'closer' | 'staff';
type View =
  | 'welcome'
  | 'setup-role'
  | 'setup-you'
  | 'setup-tools'
  | 'team'
  | 'training'
  | 'house'
  | 'people'
  | 'person'
  | 'recruit'
  | 'awards'
  | 'comp'
  | 'pay'
  | 'pay-sheet';

const TOOLS: Record<string, { name: string; tag: string; blurb: string }> = {
  zoom: { name: 'Zoom', tag: 'Meetings', blurb: 'Install it on your computer and your phone. We connect your QuestRock account after.' },
  outlook: { name: 'Outlook', tag: 'Email', blurb: 'This is your QuestRock inbox. Install it, then sign in with the address we sent you.' },
  onedrive: { name: 'OneDrive', tag: 'Files', blurb: 'Shared files live here. You should not need to email yourself the packet.' },
  m365: { name: 'Microsoft 365', tag: 'Office', blurb: 'Word, Excel, PowerPoint. Same QuestRock email.' },
  acuity: { name: 'Acuity', tag: 'Calendar', blurb: 'The calendar you will use with clients. Open it and sign in.' },
  shape: { name: 'Shape', tag: 'People', blurb: 'Your people live here. Open it, sign in, come back. Shape stays.' },
  lendingpad: { name: 'LendingPad', tag: 'Loan file', blurb: 'The money file. Sign in once so you are not hunting on a live deal.' },
  adp: { name: 'ADP', tag: 'Pay', blurb: 'Pay stubs and tax forms. Bookmark Workforce Now and install the phone app.' },
  kisi: { name: 'KISI', tag: 'Office', blurb: 'Phone only. This unlocks the door.' },
  blinq: { name: 'Blinq', tag: 'Card', blurb: 'Phone only. Your digital card. We finish the profile on Day 1.' },
};

const ROLE_TOOLS: Record<Role, string[]> = {
  lo: ['zoom', 'outlook', 'onedrive', 'm365', 'acuity', 'shape', 'lendingpad', 'adp', 'kisi', 'blinq'],
  processor: ['zoom', 'outlook', 'onedrive', 'm365', 'shape', 'lendingpad', 'adp', 'kisi'],
  closer: ['zoom', 'outlook', 'onedrive', 'm365', 'lendingpad', 'adp', 'kisi'],
  staff: ['zoom', 'outlook', 'onedrive', 'm365', 'adp', 'kisi'],
};

const TEAM = [
  { name: 'Bill Medley', title: 'Managing Partner', line: 'Relationships, not transactions. That is the company we are building.' },
  { name: 'Ray Conway', title: 'Partner & Senior Vice President', line: 'Homeownership with honesty. Growth, and how we treat the client.' },
  { name: 'Kerry Rockey', title: 'Processing Manager', line: 'The file from application to clear-to-close. If a condition is open, you will hear it straight.' },
  { name: 'Steve Metz', title: 'Closing Manager', line: 'The last mile. Precision, then funding.' },
];

const PEOPLE = [
  { id: 'alex', name: 'Alex Rivera', role: 'Loan officer', phone: '(407) 555-0118', email: 'alex.rivera@questrock.com', nmls: '2148901', status: 'Producing', source: 'Referral' },
  { id: 'jordan', name: 'Jordan Hale', role: 'Processor', phone: '(407) 555-0142', email: 'jordan.hale@questrock.com', nmls: '—', status: 'Week one', source: 'Indeed' },
  { id: 'sam', name: 'Sam Patel', role: 'Loan officer', phone: '(813) 555-0190', email: 'sam.patel@questrock.com', nmls: '2481102', status: 'Producing', source: 'LinkedIn' },
];

const PIPE = [
  { name: 'Open LO seat', source: 'LinkedIn', stage: 'Offer' },
  { name: 'Processor seat', source: 'Indeed', stage: 'Screen' },
  { name: 'LO seat', source: 'Instagram', stage: 'Applied' },
];

const STARTER_AWARDS = [
  { who: 'Processing', from: 'Leadership', text: 'Cleanest clear-to-close week this quarter.' },
  { who: 'Sales', from: 'The floor', text: 'First conversation to application in one sitting. That is the standard.' },
];

const ROLES: Array<[Role, string, string]> = [
  ['lo', 'Loan officer', 'Convert, serve, ask for the referral.'],
  ['processor', 'Processor', 'Application to clear-to-close.'],
  ['closer', 'Closer', 'Docs out. Money in.'],
  ['staff', 'Staff', 'The house that holds the rest.'],
];

export function WelcomeHome() {
  const [view, setView] = useState<View>('welcome');
  const [role, setRole] = useState<Role | null>(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [nmls, setNmls] = useState('');
  const [toolIndex, setToolIndex] = useState(0);
  const [toolsDone, setToolsDone] = useState<Record<string, boolean>>({});
  const [teamIndex, setTeamIndex] = useState(0);
  const [startedLesson, setStartedLesson] = useState(false);
  const [personId, setPersonId] = useState<string | null>(null);
  const [awards, setAwards] = useState(STARTER_AWARDS);
  const [awardWho, setAwardWho] = useState('');
  const [awardText, setAwardText] = useState('');
  const [sheetIn, setSheetIn] = useState(false);
  const [sheetFile, setSheetFile] = useState('');
  const [sheetAmt, setSheetAmt] = useState('');
  const [sheetDate, setSheetDate] = useState('');

  const toolIds = ROLE_TOOLS[role ?? 'staff'];
  const tool = TOOLS[toolIds[toolIndex] ?? 'zoom'];
  const person = PEOPLE.find((row) => row.id === personId) ?? PEOPLE[0];
  const wide = ['house', 'people', 'recruit', 'awards', 'comp', 'pay', 'pay-sheet'].includes(view);

  const go = (next: View) => {
    if (next === 'setup-tools') setToolIndex(0);
    if (next === 'team') setTeamIndex(0);
    setView(next);
    window.scrollTo(0, 0);
  };

  const lesson = useMemo(
    () =>
      role === 'lo'
        ? { title: 'The 50 / 30 / 20 rule', note: 'Where the money goes. One lesson. Then this seat is certified.' }
        : { title: 'How a file moves', note: 'Shape to LendingPad. One lesson for your seat. More opens after.' },
    [role]
  );

  return (
    <div className="flex min-h-screen flex-col bg-beige text-green">
      <header className="mx-auto flex w-full max-w-[920px] items-baseline justify-between px-6 pt-6 sm:px-8 sm:pt-8">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-green">QuestRock University</p>
        {view !== 'house' ? (
          <button type="button" onClick={() => go('house')} className="text-[13px] text-text-muted hover:text-green">
            People
          </button>
        ) : (
          <span />
        )}
      </header>

      <main className={`mx-auto w-full flex-1 px-6 pb-20 pt-12 sm:px-8 sm:pt-16 ${wide ? 'max-w-[920px]' : 'max-w-[640px]'}`}>
        {view === 'welcome' ? (
          <Screen kicker="Welcome" title="Welcome to QuestRock." lede="We are glad you are here. Three things. Then you are with us.">
            <ol className="mt-10 divide-y divide-[var(--border)] border-y border-[var(--border)]">
              {['Get set up.', 'Meet the team.', 'Start training.'].map((beat, i) => (
                <li key={beat} className="flex items-baseline gap-5 py-5 text-[20px] sm:text-[22px]">
                  <span className="font-display text-lg text-[var(--gold,#b88a44)]">{i + 1}</span>
                  {beat}
                </li>
              ))}
            </ol>
            <Actions>
              <Primary onClick={() => go('setup-role')}>Begin</Primary>
            </Actions>
          </Screen>
        ) : null}

        {view === 'setup-role' ? (
          <Screen kicker="Get set up · 1 of 3" title="What is your seat?" lede="Same welcome. The tools change after this.">
            <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {ROLES.map(([id, label, line]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setRole(id)}
                  className={`rounded-[18px] border bg-white p-5 text-left ${
                    role === id ? 'border-green' : 'border-[var(--border-card)]'
                  }`}
                >
                  <p className="font-medium">{label}</p>
                  <p className="mt-1 text-[13px] text-text-muted">{line}</p>
                </button>
              ))}
            </div>
            <Actions>
              <Ghost onClick={() => go('welcome')}>Back</Ghost>
              <Primary disabled={!role} onClick={() => go('setup-you')}>
                Continue
              </Primary>
            </Actions>
          </Screen>
        ) : null}

        {view === 'setup-you' ? (
          <Screen kicker="Get set up · 2 of 3" title="You." lede="Phone, email, license. This stays on your file.">
            <Field label="Preferred name" value={name} onChange={setName} placeholder="What we should call you" />
            <Field label="Mobile" value={phone} onChange={setPhone} placeholder="(xxx) xxx-xxxx" />
            <Field label="QuestRock email" value={email} onChange={setEmail} placeholder="you@questrock.com" />
            <Field
              label={role === 'lo' ? 'NMLS' : 'License / credential'}
              value={nmls}
              onChange={setNmls}
              placeholder={role === 'lo' ? 'NMLS number' : 'If you have one'}
            />
            <Actions>
              <Ghost onClick={() => go('setup-role')}>Back</Ghost>
              <Primary onClick={() => go('setup-tools')}>Save and continue</Primary>
            </Actions>
          </Screen>
        ) : null}

        {view === 'setup-tools' ? (
          <Screen
            kicker={`Get set up · 3 of 3 · ${toolIndex + 1} of ${toolIds.length}`}
            title={tool.name}
            lede={tool.blurb}
          >
            <p className="mb-6 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--gold,#b88a44)]">{tool.tag}</p>
            <label className="flex items-start gap-3 text-[15px]">
              <input
                type="checkbox"
                className="mt-1"
                checked={Boolean(toolsDone[toolIds[toolIndex]])}
                onChange={(event) =>
                  setToolsDone((prev) => ({ ...prev, [toolIds[toolIndex]]: event.target.checked }))
                }
              />
              I did this.
            </label>
            <Actions>
              <Ghost
                onClick={() => (toolIndex === 0 ? go('setup-you') : setToolIndex((i) => Math.max(0, i - 1)))}
              >
                {toolIndex === 0 ? 'Back' : 'Previous'}
              </Ghost>
              <Primary
                onClick={() =>
                  toolIndex >= toolIds.length - 1 ? go('team') : setToolIndex((i) => i + 1)
                }
              >
                {toolIndex >= toolIds.length - 1 ? 'Meet the team' : 'Next tool'}
              </Primary>
            </Actions>
          </Screen>
        ) : null}

        {view === 'team' ? (
          <Screen kicker={`Meet the team · ${teamIndex + 1} of ${TEAM.length}`} title={TEAM[teamIndex].name} lede={TEAM[teamIndex].line}>
            <p className="-mt-2 text-text-muted">{TEAM[teamIndex].title}</p>
            <div className="mt-6 flex gap-1.5">
              {TEAM.map((member, i) => (
                <i
                  key={member.name}
                  className={`block h-1.5 w-1.5 rounded-full ${i === teamIndex ? 'bg-green' : 'bg-[var(--border)]'}`}
                />
              ))}
            </div>
            <Actions>
              <Ghost onClick={() => (teamIndex === 0 ? go('setup-tools') : setTeamIndex((i) => i - 1))}>
                {teamIndex === 0 ? 'Back' : 'Previous'}
              </Ghost>
              <Primary onClick={() => (teamIndex >= TEAM.length - 1 ? go('training') : setTeamIndex((i) => i + 1))}>
                {teamIndex >= TEAM.length - 1 ? 'Start training' : 'Next'}
              </Primary>
            </Actions>
          </Screen>
        ) : null}

        {view === 'training' ? (
          <Screen kicker="Start training" title={lesson.title} lede={lesson.note}>
            <p className="text-text-muted">The library is here. Not thirty hours on day one. Finish this, then the next one appears.</p>
            <Actions>
              <Ghost onClick={() => go('team')}>Back</Ghost>
              <Primary onClick={() => setStartedLesson(true)}>Mark this started</Primary>
            </Actions>
            {startedLesson ? <p className="mt-8 text-sm font-medium text-green-mid">Started. Your next lesson unlocks when this one is done.</p> : null}
          </Screen>
        ) : null}

        {view === 'house' ? (
          <Screen
            kicker="People"
            title="The house."
            lede="Recruiting, the file, onboarding, training, recognition, compensation, and pay. Breezy and ADP stay until this replaces them."
          >
            <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {[
                ['recruit', 'Recruiting', 'LinkedIn, Indeed, Craigslist, Instagram, Facebook. Breezy is the system today.'],
                ['people', 'People', 'Phone, email, license, seat. One file per person.'],
                ['welcome', 'Onboarding', 'The same three beats every new hire walks.'],
                ['training', 'Training', 'One next lesson. Certification after.'],
                ['awards', 'Recognition', 'A digital tap on the shoulder. Visible to the floor.'],
                ['comp', 'Comp plans', 'Hosted here. They can open their own.'],
                ['pay', 'My Pay', 'Visibility. Commission sheet before the 1st and the 15th. ADP still pays.'],
              ].map(([id, label, line]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => go(id as View)}
                  className="rounded-[18px] border border-[var(--border-card)] bg-white p-5 text-left hover:border-green"
                >
                  <p className="font-medium">{label}</p>
                  <p className="mt-2 text-[13px] leading-6 text-text-muted">{line}</p>
                </button>
              ))}
            </div>
          </Screen>
        ) : null}

        {view === 'people' ? (
          <Screen kicker="People" title="Everyone on the file.">
            <Table
              headers={['Name', 'Seat', 'NMLS', 'Status']}
              rows={PEOPLE.map((row) => [row.name, row.role, row.nmls, row.status])}
              onRow={(i) => {
                setPersonId(PEOPLE[i].id);
                go('person');
              }}
            />
            <Actions>
              <Ghost onClick={() => go('house')}>Back</Ghost>
            </Actions>
          </Screen>
        ) : null}

        {view === 'person' ? (
          <Screen kicker="People · File" title={person.name} lede={`${person.role} · ${person.status}`}>
            <p className="text-text-muted">
              Mobile {person.phone}
              <br />
              Email {person.email}
              <br />
              License {person.nmls}
              <br />
              Source {person.source}
            </p>
            <Actions>
              <Ghost onClick={() => go('people')}>All people</Ghost>
              <Primary onClick={() => go('awards')}>Give recognition</Primary>
            </Actions>
          </Screen>
        ) : null}

        {view === 'recruit' ? (
          <Screen kicker="Recruiting" title="Open seats." lede="Ads go out wherever we find people. The working system today is Breezy.">
            <Table headers={['Seat', 'Where we found them', 'Stage']} rows={PIPE.map((row) => [row.name, row.source, row.stage])} />
            <Actions>
              <Ghost onClick={() => go('house')}>Back</Ghost>
            </Actions>
          </Screen>
        ) : null}

        {view === 'awards' ? (
          <Screen kicker="Recognition" title="On the wall.">
            <div className="mt-6 space-y-3">
              {awards.map((award, i) => (
                <article key={`${award.who}-${i}`} className="border-l-[3px] border-[var(--gold,#b88a44)] bg-white px-5 py-4">
                  <p className="text-sm">
                    <strong>{award.who}</strong>
                    <span className="text-text-muted"> · {award.from}</span>
                  </p>
                  <p className="mt-2 text-[15px]">{award.text}</p>
                </article>
              ))}
            </div>
            <Field label="Who" value={awardWho} onChange={setAwardWho} placeholder="Name or seat" />
            <label className="mt-5 block text-[13px] text-text-muted">The note</label>
            <textarea
              value={awardText}
              onChange={(event) => setAwardText(event.target.value)}
              placeholder="What they did."
              className="mt-2 w-full resize-y border-0 border-b border-[var(--border)] bg-transparent py-2 outline-none focus:border-green"
              rows={3}
            />
            <Actions>
              <Ghost onClick={() => go('house')}>Back</Ghost>
              <Primary
                onClick={() => {
                  if (!awardWho.trim() || !awardText.trim()) return;
                  setAwards((prev) => [{ who: awardWho.trim(), from: 'The floor', text: awardText.trim() }, ...prev]);
                  setAwardWho('');
                  setAwardText('');
                }}
              >
                Post it
              </Primary>
            </Actions>
          </Screen>
        ) : null}

        {view === 'comp' ? (
          <Screen kicker="Comp plans" title="What they signed." lede="Hosted on the person, not in a folder. They can open their own.">
            <Table
              headers={['Person', 'Plan', 'Status']}
              rows={[
                ['Alex Rivera', 'LO 2026', 'Signed'],
                ['Sam Patel', 'LO 2026', 'Signed'],
                ['Jordan Hale', 'Processor 2026', 'Sent'],
              ]}
            />
            <Actions>
              <Ghost onClick={() => go('house')}>Back</Ghost>
            </Actions>
          </Screen>
        ) : null}

        {view === 'pay' ? (
          <Screen
            kicker="My Pay"
            title="What you closed. What you are owed."
            lede="ADP still runs payroll. This is so you and accounting see the same list."
          >
            <p className="mb-4 text-sm font-medium text-green-mid">Commission sheet due before the 1st and the 15th.</p>
            <Table
              headers={['Period', 'Closings', 'Status']}
              rows={[
                ['Oct 1–15', '2', 'Turned in'],
                ['Oct 16–31', '—', 'Open'],
              ]}
            />
            <Actions>
              <Ghost onClick={() => go('house')}>Back</Ghost>
              <Primary onClick={() => go('pay-sheet')}>Fill this period</Primary>
            </Actions>
          </Screen>
        ) : null}

        {view === 'pay-sheet' ? (
          <Screen
            kicker="My Pay · Oct 16–31"
            title="Your closings."
            lede="Turn this in before the 1st. ADP pays from the file we already have."
          >
            <Field label="Borrower / file" value={sheetFile} onChange={setSheetFile} placeholder="Last name · loan number" />
            <Field label="Amount" value={sheetAmt} onChange={setSheetAmt} placeholder="Loan amount" />
            <Field label="Closed" value={sheetDate} onChange={setSheetDate} placeholder="Date" />
            <Actions>
              <Ghost onClick={() => go('pay')}>Back</Ghost>
              <Primary onClick={() => setSheetIn(true)}>Turn in sheet</Primary>
            </Actions>
            {sheetIn ? <p className="mt-6 text-sm font-medium text-green-mid">Sheet in. Accounting can see it.</p> : null}
          </Screen>
        ) : null}
      </main>
    </div>
  );
}

function Screen({
  kicker,
  title,
  lede,
  children,
}: {
  kicker: string;
  title: string;
  lede?: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-green-mid">{kicker}</p>
      <h1 className="font-display mt-3 text-[2.25rem] font-medium leading-[1.08] text-green sm:text-5xl">{title}</h1>
      {lede ? <p className="mt-4 max-w-[34em] text-lg font-light leading-relaxed text-text-muted">{lede}</p> : null}
      <div className="mt-2">{children}</div>
    </section>
  );
}

function Actions({ children }: { children: React.ReactNode }) {
  return <div className="mt-10 flex flex-wrap items-center gap-3">{children}</div>;
}

function Primary({
  children,
  onClick,
  disabled,
}: {
  children: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="inline-flex min-h-11 items-center rounded-[14px] bg-green px-5 text-sm font-medium text-white disabled:opacity-40"
    >
      {children}
    </button>
  );
}

function Ghost({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="text-sm text-text-muted hover:text-green">
      {children}
    </button>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) {
  return (
    <label className="mt-5 block">
      <span className="text-[13px] text-text-muted">{label}</span>
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="mt-1 w-full border-0 border-b border-[var(--border)] bg-transparent py-2.5 outline-none focus:border-green"
      />
    </label>
  );
}

function Table({
  headers,
  rows,
  onRow,
}: {
  headers: string[];
  rows: string[][];
  onRow?: (index: number) => void;
}) {
  return (
    <div className="mt-8 overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr>
            {headers.map((header) => (
              <th key={header} className="border-b border-[var(--border)] py-2 pr-4 text-[11px] font-semibold uppercase tracking-[0.08em] text-text-muted">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr
              key={row.join('-')}
              onClick={onRow ? () => onRow(i) : undefined}
              className={onRow ? 'cursor-pointer hover:text-green-mid' : undefined}
            >
              {row.map((cell) => (
                <td key={cell} className="border-b border-[var(--border)] py-3 pr-4">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
