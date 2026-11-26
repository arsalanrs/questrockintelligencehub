import { NextResponse } from 'next/server';
import { currentOfficer } from '@/lib/deal-desk-api';
import {
  isOrientationItem,
  loadUniversityProgress,
  saveUniversityProgress,
} from '@/lib/university-progress';
import { getCourse, isUniversityEquipment, scoreQuiz } from '@/lib/university';
import { getHubViewerContext } from '@/lib/hub-viewer-context';
import { canAccessUniversity } from '@/lib/university-access';

export const dynamic = 'force-dynamic';

async function requireUniversityAccess() {
  const { user, supabase } = await currentOfficer();
  if (!user) return { error: NextResponse.json({ error: 'Sign in required.' }, { status: 401 }) };
  const ctx = await getHubViewerContext();
  if (!canAccessUniversity(ctx.viewerRole, ctx.viewerEmail, ctx.resolvedPersona.kind)) {
    return { error: NextResponse.json({ error: 'University is executive-only.' }, { status: 403 }) };
  }
  return { user, supabase };
}

export async function GET() {
  const access = await requireUniversityAccess();
  if ('error' in access) return access.error;
  const { user, supabase } = access;
  try {
    const progress = await loadUniversityProgress(supabase, user.id);
    return NextResponse.json({ progress });
  } catch (error) {
    console.error('[university] load failed:', error instanceof Error ? error.message : error);
    return NextResponse.json({ error: 'Could not load University progress.' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const access = await requireUniversityAccess();
  if ('error' in access) return access.error;
  const { user, supabase } = access;

  let body: {
    type?: string;
    itemId?: string;
    courseId?: string;
    picks?: Record<string, number>;
    equipment?: unknown;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  try {
    const current = await loadUniversityProgress(supabase, user.id);

    if (body.type === 'toggle-orientation') {
      const itemId = String(body.itemId ?? '');
      if (!isOrientationItem(itemId)) {
        return NextResponse.json({ error: 'Unknown orientation step.' }, { status: 400 });
      }
      const orientation = current.orientation.includes(itemId)
        ? current.orientation.filter((id) => id !== itemId)
        : [...current.orientation, itemId];
      const progress = await saveUniversityProgress(supabase, user.id, { ...current, orientation });
      return NextResponse.json({ progress });
    }

    if (body.type === 'submit-equipment') {
      if (!isUniversityEquipment(body.equipment)) {
        return NextResponse.json({ error: 'Tell us what computer you have, or that you need one.' }, { status: 400 });
      }
      const equipment = body.equipment;
      if (equipment.hasComputer) {
        if (!equipment.os || !String(equipment.model ?? '').trim() || !String(equipment.ram ?? '').trim()) {
          return NextResponse.json(
            { error: 'Add the system, the computer name or model, and the RAM.' },
            { status: 400 },
          );
        }
      }
      const cleaned = {
        hasComputer: equipment.hasComputer,
        os: equipment.hasComputer ? equipment.os : '',
        model: equipment.hasComputer ? String(equipment.model ?? '').trim().slice(0, 200) : '',
        processor: equipment.hasComputer ? String(equipment.processor ?? '').trim().slice(0, 200) : '',
        ram: equipment.hasComputer ? String(equipment.ram ?? '').trim().slice(0, 80) : '',
        storage: equipment.hasComputer ? String(equipment.storage ?? '').trim().slice(0, 80) : '',
        notes: String(equipment.notes ?? '').trim().slice(0, 2000),
      };
      const orientation = current.orientation.includes('section-equipment')
        ? current.orientation
        : current.orientation.concat('section-equipment');
      const progress = await saveUniversityProgress(supabase, user.id, {
        ...current,
        equipment: cleaned,
        orientation,
      });
      return NextResponse.json({ progress });
    }

    if (body.type === 'mark-watched') {
      const course = getCourse(String(body.courseId ?? ''));
      if (!course || course.external) {
        return NextResponse.json({ error: 'Unknown lesson.' }, { status: 400 });
      }
      const watched = current.watched.includes(course.id)
        ? current.watched
        : [...current.watched, course.id];
      const progress = await saveUniversityProgress(supabase, user.id, { ...current, watched });
      return NextResponse.json({ progress });
    }

    if (body.type === 'submit-quiz') {
      const course = getCourse(String(body.courseId ?? ''));
      if (!course?.questions?.length) {
        return NextResponse.json({ error: 'Unknown lesson.' }, { status: 400 });
      }
      if (!current.watched.includes(course.id)) {
        return NextResponse.json({ error: 'Watch the lesson to the end first.' }, { status: 400 });
      }
      const picks = body.picks ?? {};
      if (course.questions.some((question) => typeof picks[question.id] !== 'number')) {
        return NextResponse.json({ error: 'Answer every question.' }, { status: 400 });
      }
      const { score, points } = scoreQuiz(course, picks);
      const completed = { ...current.completed, [course.id]: { score, points } };
      const progress = await saveUniversityProgress(supabase, user.id, { ...current, completed });
      return NextResponse.json({ progress });
    }

    return NextResponse.json({ error: 'Unknown action.' }, { status: 400 });
  } catch (error) {
    console.error('[university] save failed:', error instanceof Error ? error.message : error);
    return NextResponse.json({ error: 'Could not save University progress.' }, { status: 500 });
  }
}
