'use client';

import {
  DEAL_DESK_REASON_LABEL,
  DEAL_DESK_REASONS,
  DEAL_DESK_TRACK_LABEL,
  DEAL_DESK_TRACK_TURN_TIME,
  DEAL_DESK_TRACKS,
  type DealDeskReason,
  type DealDeskTrack,
} from '@/lib/deal-desk';
import { Mic, Square, Zap } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

type SpeechResultEvent = {
  resultIndex: number;
  results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }>;
};

type SpeechRecognitionLike = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechResultEvent) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

type FormState = 'idle' | 'submitting' | 'error';

type DealDeskFormProps = {
  officerName: string;
  officerEmail: string;
  onSubmitted: () => void;
};

function speechRecognitionCtor(): (new () => SpeechRecognitionLike) | null {
  if (typeof window === 'undefined') return null;
  const w = window as Window & {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function DealDeskForm({ officerName, officerEmail, onSubmitted }: DealDeskFormProps) {
  const [state, setState] = useState<FormState>('idle');
  const [error, setError] = useState('');
  const [details, setDetails] = useState('');
  const [reason, setReason] = useState<DealDeskReason | ''>('');
  const [track, setTrack] = useState<DealDeskTrack | ''>('');
  const [interim, setInterim] = useState('');
  const [listening, setListening] = useState(false);
  const [canDictate, setCanDictate] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const detailsRef = useRef(details);
  detailsRef.current = details;

  useEffect(() => {
    setCanDictate(Boolean(speechRecognitionCtor()));
    return () => recognitionRef.current?.stop();
  }, []);

  function appendTranscript(chunk: string) {
    const text = chunk.trim();
    if (!text) return;
    setDetails((prev) => {
      const spacer = prev && !/\s$/.test(prev) ? ' ' : '';
      return `${prev}${spacer}${text}`;
    });
  }

  function stopDictation() {
    recognitionRef.current?.stop();
    recognitionRef.current = null;
    setListening(false);
    setInterim('');
  }

  function startDictation() {
    const Ctor = speechRecognitionCtor();
    if (!Ctor) return;
    stopDictation();

    const recognition = new Ctor();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';
    recognition.onresult = (event) => {
      let finalChunk = '';
      let preview = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0]?.transcript ?? '';
        if (event.results[i].isFinal) finalChunk += transcript;
        else preview += transcript;
      }
      if (finalChunk) appendTranscript(finalChunk);
      setInterim(preview.trim());
    };
    recognition.onerror = (event) => {
      if (event.error === 'not-allowed') {
        setError('Microphone access was blocked. You can still type the request.');
      }
      setListening(false);
      setInterim('');
    };
    recognition.onend = () => {
      setListening(false);
      setInterim('');
    };
    recognitionRef.current = recognition;
    recognition.start();
    setListening(true);
    setError('');
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState('submitting');
    setError('');
    stopDictation();

    const form = e.currentTarget;
    const fd = new FormData(form);
    const payload = {
      borrowerName: String(fd.get('borrowerName') ?? ''),
      lendingpadLoanNumber: String(fd.get('lendingpadLoanNumber') ?? ''),
      shapeId: String(fd.get('shapeId') ?? ''),
      requestDetails: detailsRef.current,
      reason,
      track,
    };

    if (!payload.reason) {
      setState('error');
      setError('Choose a reason for the Deal Desk request.');
      return;
    }
    if (!payload.track) {
      setState('error');
      setError('Choose Express Track or Strategy Track.');
      return;
    }
    if (!payload.lendingpadLoanNumber.trim() && !payload.shapeId.trim()) {
      setState('error');
      setError('Enter a LendingPad loan number or a Shape ID.');
      return;
    }

    try {
      const res = await fetch('/api/deal-desk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
      form.reset();
      setDetails('');
      setReason('');
      setTrack('');
      setState('idle');
      onSubmitted();
    } catch (err) {
      setState('error');
      setError(err instanceof Error ? err.message : 'Could not submit the request.');
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div className="rounded-lg border border-[var(--border)] bg-cream px-4 py-3 text-sm text-text-dark">
        <p>
          <span className="text-text-muted">Submitting loan officer</span>
          <span className="mt-0.5 block font-medium">
            {officerName}
            {officerEmail ? <span className="font-normal text-text-muted"> · {officerEmail}</span> : null}
          </span>
        </p>
        <p className="mt-2 text-xs text-text-muted">Date and time are recorded automatically when you submit.</p>
      </div>

      <fieldset>
        <legend className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-text-muted">
          Track *
        </legend>
        <div className="flex flex-wrap gap-2">
          {DEAL_DESK_TRACKS.map((value) => {
            const selected = track === value;
            const express = value === 'express';
            return (
              <button
                key={value}
                type="button"
                onClick={() => setTrack(value)}
                aria-pressed={selected}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition ${
                  express
                    ? selected
                      ? 'bg-[#d9f2df] text-[#2d6a4f] ring-2 ring-[#2d6a4f]/30'
                      : 'bg-[#eaf7ef] text-[#2d6a4f] hover:bg-[#d9f2df]'
                    : selected
                      ? 'bg-[#ece6f8] text-[#5b4a8a] ring-2 ring-[#5b4a8a]/30'
                      : 'bg-[#f3eefb] text-[#5b4a8a] hover:bg-[#ece6f8]'
                }`}
              >
                {express ? (
                  <Zap className="h-3.5 w-3.5" fill="currentColor" strokeWidth={0} />
                ) : (
                  <span className="text-[11px] leading-none">◇</span>
                )}
                {DEAL_DESK_TRACK_LABEL[value]}
                <span className="text-[11px] font-normal opacity-70">{DEAL_DESK_TRACK_TURN_TIME[value]}</span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <label className="block">
        <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-text-muted">
          Borrower name *
        </span>
        <input
          name="borrowerName"
          required
          maxLength={200}
          autoComplete="name"
          className="w-full rounded-lg border border-[var(--border-card)] bg-white px-3 py-2.5 text-sm outline-none ring-green-mid/30 focus:ring-2"
        />
      </label>

      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-text-muted">
            LendingPad loan number
          </span>
          <input
            name="lendingpadLoanNumber"
            maxLength={120}
            placeholder="If you have one"
            className="w-full rounded-lg border border-[var(--border-card)] bg-white px-3 py-2.5 text-sm outline-none ring-green-mid/30 focus:ring-2"
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-text-muted">
            Shape ID
          </span>
          <input
            name="shapeId"
            maxLength={120}
            placeholder="Opens Shape from the queue"
            className="w-full rounded-lg border border-[var(--border-card)] bg-white px-3 py-2.5 text-sm outline-none ring-green-mid/30 focus:ring-2"
          />
        </label>
      </div>
      <p className="text-xs text-text-muted">Enter a LendingPad loan number, a Shape ID, or both.</p>

      <label className="block">
        <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-text-muted">
          Reason for Deal Desk *
        </span>
        <select
          name="reason"
          required
          value={reason}
          onChange={(event) => setReason(event.target.value as DealDeskReason | '')}
          className="w-full rounded-lg border border-[var(--border-card)] bg-white px-3 py-2.5 text-sm outline-none ring-green-mid/30 focus:ring-2"
        >
          <option value="" disabled>
            Select a reason…
          </option>
          {DEAL_DESK_REASONS.map((value) => (
            <option key={value} value={value}>
              {DEAL_DESK_REASON_LABEL[value]}
            </option>
          ))}
        </select>
      </label>

      <div>
        <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-text-muted">
          What do you need help with? *
        </span>
        <div className="relative">
          <textarea
            name="requestDetails"
            required
            rows={6}
            maxLength={8000}
            value={details}
            onChange={(event) => setDetails(event.target.value)}
            placeholder="Describe the scenario. Use the microphone to dictate, then edit the text before you submit."
            className="w-full resize-y rounded-lg border border-[var(--border-card)] bg-white px-3 py-2.5 pr-14 text-sm outline-none ring-green-mid/30 focus:ring-2"
          />
          <button
            type="button"
            onClick={listening ? stopDictation : startDictation}
            disabled={!canDictate || state === 'submitting'}
            aria-pressed={listening}
            aria-label={listening ? 'Stop voice dictation' : 'Dictate request'}
            title={
              canDictate
                ? listening
                  ? 'Stop dictation'
                  : 'Dictate into this field'
                : 'Voice dictation works in Chrome and Edge'
            }
            className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border transition ${
              listening
                ? 'border-red-200 bg-red-50 text-red-700'
                : 'border-[var(--border-card)] bg-white text-green hover:bg-green-pale'
            } disabled:cursor-not-allowed disabled:opacity-40`}
          >
            {listening ? <Square className="h-3.5 w-3.5" fill="currentColor" /> : <Mic className="h-4 w-4" />}
          </button>
        </div>
        {listening ? (
          <p className="mt-1.5 text-xs text-green-mid" aria-live="polite">
            Listening{interim ? `: ${interim}` : '…'}
          </p>
        ) : null}
      </div>

      {error ? (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={state === 'submitting'}
        className="rounded-lg bg-green px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-green-mid disabled:opacity-60"
      >
        {state === 'submitting' ? 'Sending…' : 'Submit Deal Desk request'}
      </button>
    </form>
  );
}
