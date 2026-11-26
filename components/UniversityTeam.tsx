'use client';

import { useState } from 'react';
import { Check } from 'lucide-react';
import { orientationTeam } from '@/lib/university-orientation';

export function UniversityTeam() {
  const [index, setIndex] = useState(0);
  const member = orientationTeam[index];
  const last = index === orientationTeam.length - 1;

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-2">
        {orientationTeam.map((person, personIndex) => (
          <button
            key={person.id}
            type="button"
            onClick={() => setIndex(personIndex)}
            className={`min-h-10 rounded-full px-3 text-sm ${
              personIndex === index
                ? 'bg-green text-white'
                : 'border border-[var(--border-card)] bg-white text-green'
            }`}
          >
            {person.firstName}
          </button>
        ))}
      </div>

      <article className="rounded-[18px] border border-[var(--border-card)] bg-white px-5 py-6 sm:px-8 sm:py-8">
        <p className="font-display text-4xl font-medium tracking-tight text-green sm:text-5xl">
          {member.firstName.toUpperCase()}
        </p>
        <p className="font-display mt-1 text-3xl italic text-green-mid">{member.lastName}</p>
        <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-green-mid">
          {member.title}
        </p>
        <p className="mt-1 text-sm text-text-muted">{member.credential}</p>

        <section className="mt-8">
          <h3 className="font-display text-2xl text-green">What I Believe</h3>
          <p className="mt-1 text-sm font-medium text-green-mid">{member.believeKicker}</p>
          <p className="mt-3 text-sm font-light leading-relaxed text-text-muted">{member.believe}</p>
        </section>

        <section className="mt-8">
          <h3 className="font-display text-2xl text-green">What I Do</h3>
          <p className="mt-1 text-sm font-medium text-green-mid">{member.doKicker}</p>
          <p className="mt-3 text-sm font-light leading-relaxed text-text-muted">{member.doIntro}</p>
          <ul className="mt-4 grid list-none grid-cols-1 gap-2 p-0 sm:grid-cols-2">
            {member.doItems.map((item) => (
              <li key={item} className="flex items-start gap-2 text-sm text-green">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-green-light" strokeWidth={2.5} />
                <span className="font-light">{item}</span>
              </li>
            ))}
          </ul>
          <p className="mt-5 rounded-[14px] bg-green-pale px-4 py-3 text-sm leading-relaxed text-green">
            {member.pull}
          </p>
        </section>

        <section className="mt-8">
          <h3 className="font-display text-2xl text-green">About Me</h3>
          <ul className="mt-3 grid list-disc grid-cols-1 gap-2 pl-5 sm:grid-cols-2">
            {member.about.map((item) => (
              <li key={item} className="text-sm font-light leading-relaxed text-text-muted">
                {item}
              </li>
            ))}
          </ul>
        </section>
      </article>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="m-0 text-sm text-text-muted">
          {index + 1} of {orientationTeam.length}
          {last ? '' : ` · Next ${orientationTeam[index + 1].firstName}`}
        </p>
        <div className="flex gap-2">
          {index > 0 ? (
            <button
              type="button"
              onClick={() => setIndex((current) => current - 1)}
              className="inline-flex min-h-11 items-center rounded-[14px] border border-[var(--border-card)] bg-white px-4 text-sm font-medium text-green-mid"
            >
              Previous
            </button>
          ) : null}
          {!last ? (
            <button
              type="button"
              onClick={() => setIndex((current) => current + 1)}
              className="inline-flex min-h-11 items-center rounded-[14px] bg-green px-5 text-sm font-medium text-white hover:bg-green-mid"
            >
              Next
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
