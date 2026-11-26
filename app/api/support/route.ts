import { NextResponse } from 'next/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';

const DEFAULT_NOTIFY = 'arashid@questrock.com';
const DEFAULT_CC = 'concierge@questrock.com';
const MAX_FILE_BYTES = 10 * 1024 * 1024;
const BUCKET = 'it-support-docs';
const ALLOWED_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];
const ALLOWED_EXT = new Set(['.pdf', '.doc', '.docx']);

function extOf(name: string) {
  const i = name.lastIndexOf('.');
  return i >= 0 ? name.slice(i).toLowerCase() : '';
}

function safeFileName(name: string) {
  return name.replace(/[^\w.\- ()]+/g, '_').slice(0, 120) || 'document.pdf';
}

async function storeDocument(file: File) {
  const admin = createSupabaseAdminClient();
  if (!admin) {
    throw new Error('Document storage is not configured.');
  }

  const path = `${new Date().toISOString().slice(0, 10)}/${Date.now()}-${safeFileName(file.name)}`;
  const bytes = Buffer.from(await file.arrayBuffer());

  const uploadOnce = () =>
    admin.storage.from(BUCKET).upload(path, bytes, {
      contentType: file.type || 'application/octet-stream',
      upsert: false,
    });

  let { error } = await uploadOnce();
  if (error && /bucket|not found/i.test(error.message)) {
    await admin.storage.createBucket(BUCKET, {
      public: false,
      fileSizeLimit: `${MAX_FILE_BYTES}`,
      allowedMimeTypes: ALLOWED_TYPES,
    });
    ({ error } = await uploadOnce());
  }
  if (error) {
    throw new Error(error.message || 'Could not store the document.');
  }

  const { data, error: signError } = await admin.storage
    .from(BUCKET)
    .createSignedUrl(path, 60 * 60 * 24 * 14);
  if (signError || !data?.signedUrl) {
    throw new Error(signError?.message || 'Could not create a download link.');
  }

  return {
    name: file.name,
    sizeKb: Math.round(file.size / 1024),
    path,
    url: data.signedUrl,
  };
}

export async function POST(request: Request) {
  const endpoint =
    process.env.FORMSPREE_IT_SUPPORT_ENDPOINT?.trim() ||
    'https://formspree.io/f/xzdnbzky';
  const notify = process.env.IT_SUPPORT_NOTIFY_EMAIL?.trim() || DEFAULT_NOTIFY;
  const cc = process.env.IT_SUPPORT_CC_EMAIL?.trim() || DEFAULT_CC;

  const contentType = request.headers.get('content-type') || '';
  let name = '';
  let email = '';
  let department = '';
  let priority = 'normal';
  let subject = '';
  let description = '';
  let requestType = 'it_support';
  let file: File | null = null;

  try {
    if (contentType.includes('multipart/form-data')) {
      const fd = await request.formData();
      name = String(fd.get('name') ?? '').trim();
      email = String(fd.get('email') ?? '').trim();
      department = String(fd.get('department') ?? '').trim();
      priority = String(fd.get('priority') ?? 'normal').trim();
      subject = String(fd.get('subject') ?? '').trim();
      description = String(fd.get('description') ?? '').trim();
      requestType = String(fd.get('requestType') ?? 'it_support').trim() || 'it_support';
      const uploaded = fd.get('document');
      if (uploaded instanceof File && uploaded.size > 0) file = uploaded;
    } else {
      const body = (await request.json()) as Record<string, string>;
      name = String(body.name ?? '').trim();
      email = String(body.email ?? '').trim();
      department = String(body.department ?? '').trim();
      priority = String(body.priority ?? 'normal').trim();
      subject = String(body.subject ?? '').trim();
      description = String(body.description ?? '').trim();
      requestType = String(body.requestType ?? 'it_support').trim() || 'it_support';
    }
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const isRebrand = requestType === 'document_rebrand';
  if (!name || !email || !subject || !description) {
    return NextResponse.json(
      { error: 'Name, email, subject, and description are required.' },
      { status: 400 },
    );
  }
  if (isRebrand && !file) {
    return NextResponse.json(
      { error: 'Upload the document that needs to be rebranded or rewritten.' },
      { status: 400 },
    );
  }
  if (file) {
    const ext = extOf(file.name);
    if (file.size > MAX_FILE_BYTES) {
      return NextResponse.json({ error: 'File must be 10 MB or smaller.' }, { status: 400 });
    }
    if (!ALLOWED_EXT.has(ext) && !ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json({ error: 'Upload a PDF or Word file (.pdf, .doc, .docx).' }, { status: 400 });
    }
  }

  let stored: { name: string; sizeKb: number; url: string; path: string } | null = null;
  try {
    if (file) stored = await storeDocument(file);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Could not store the document.' },
      { status: 502 },
    );
  }

  const kindLabel = isRebrand ? 'Document rebrand' : 'IT Support';
  const ticketSubject = `[${kindLabel} · ${priority.toUpperCase()}] ${subject}`;
  const message = [
    `Submitted from QuestRock Intelligence Hub — ${kindLabel}`,
    ``,
    `Request type: ${isRebrand ? 'Rebrand / rewrite document' : 'IT support'}`,
    `Name: ${name}`,
    `Email: ${email}`,
    `Department: ${department || '—'}`,
    `Priority: ${priority}`,
    `Subject: ${subject}`,
    stored ? `Attachment: ${stored.name} (${stored.sizeKb} KB)` : '',
    stored ? `Download (14 days): ${stored.url}` : '',
    ``,
    isRebrand ? `What needs to change:` : `Description:`,
    description,
    ``,
    `—`,
    `Reply to the submitter. Notify: ${notify}. CC: ${cc}.`,
  ]
    .filter((line) => line !== '')
    .join('\n');

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      _subject: ticketSubject,
      _replyto: email,
      _cc: [cc, notify].filter(Boolean).join(','),
      name,
      email,
      department,
      priority,
      request_type: requestType,
      subject,
      message,
      document_name: stored?.name ?? '',
      document_url: stored?.url ?? '',
      notify_to: notify,
    }),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => res.statusText);
    console.error('[it-support] Formspree error:', res.status, text);
    return NextResponse.json({ error: `Could not send the ticket email (${res.status}).` }, { status: 502 });
  }

  return NextResponse.json({ ok: true });
}
