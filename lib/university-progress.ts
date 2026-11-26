import {
  LO_CERT_COURSES,
  LO_CERT_SEAT,
  emptyProgress,
  isUniversityEquipment,
  type UniversityProgress,
} from '@/lib/university';
import { isOrientationToggleId } from '@/lib/university-orientation';
import type { createSupabaseServerClient } from '@/lib/supabase/server';

type ProgressRow = {
  orientation: string[] | null;
  watched: string[] | null;
  completed: Record<string, { score: number; points: number }> | null;
  certs: string[] | null;
  points_total: number | null;
  equipment?: unknown;
};

type HubDb = Awaited<ReturnType<typeof createSupabaseServerClient>>;

export function rowToProgress(row: ProgressRow | null): UniversityProgress {
  if (!row) return emptyProgress();
  return {
    orientation: row.orientation ?? [],
    watched: row.watched ?? [],
    completed: row.completed ?? {},
    certs: row.certs ?? [],
    pointsTotal: row.points_total ?? 0,
    equipment: isUniversityEquipment(row.equipment) ? row.equipment : null,
  };
}

export function withLoanOfficerCert(progress: UniversityProgress): UniversityProgress {
  const earned = LO_CERT_COURSES.every((id) => (progress.completed[id]?.points ?? 0) > 0);
  const certs = new Set(progress.certs);
  if (earned) certs.add(LO_CERT_SEAT);
  else certs.delete(LO_CERT_SEAT);
  const pointsTotal = Object.values(progress.completed).reduce((sum, item) => sum + (item.points || 0), 0);
  return { ...progress, certs: Array.from(certs), pointsTotal };
}

export async function loadUniversityProgress(
  supabase: HubDb,
  userId: string,
): Promise<UniversityProgress> {
  const { data, error } = await supabase
    .from('university_progress')
    .select('orientation, watched, completed, certs, points_total, equipment')
    .eq('user_id', userId)
    .maybeSingle();
  if (error) throw error;
  return rowToProgress(data as ProgressRow | null);
}

export async function saveUniversityProgress(
  supabase: HubDb,
  userId: string,
  progress: UniversityProgress,
): Promise<UniversityProgress> {
  const next = withLoanOfficerCert(progress);
  const { data, error } = await supabase
    .from('university_progress')
    .upsert(
      {
        user_id: userId,
        orientation: next.orientation,
        watched: next.watched,
        completed: next.completed,
        certs: next.certs,
        points_total: next.pointsTotal,
        equipment: next.equipment ?? {},
      },
      { onConflict: 'user_id' },
    )
    .select('orientation, watched, completed, certs, points_total, equipment')
    .single();
  if (error) throw error;
  return rowToProgress(data as ProgressRow);
}

export function isOrientationItem(id: string): boolean {
  return isOrientationToggleId(id);
}
