/**
 * YouTube video IDs — hosted lessons (no Supabase / local .mp4).
 * Playlists (QuestRock):
 * - Sales Process: https://www.youtube.com/playlist?list=PLl-JcYlQiSVC0HyYKAeUqEuU-LeAZ3KtQ
 * - Sales Principles: https://www.youtube.com/playlist?list=PLl-JcYlQiSVCCpMNKYEvGCzHNN2dVDTgS
 * - First Call: https://www.youtube.com/playlist?list=PLl-JcYlQiSVAnh_yectYq6yRvmoQA8oTE
 * - Selling vs Closing: https://www.youtube.com/playlist?list=PLl-JcYlQiSVA_Bo6nJW9Xu3O71eaTQa3j
 */
export const UNIVERSITY_YOUTUBE_IDS: Record<string, string> = {
  'lo-knowing-numbers': '9Ni-MHVFhHg',
  'lo-healthy-pipeline': '8CGmmdwsmP4',
  'lo-sales-principles-1': 'txOzYdQ7ZAM',
  'lo-sales-principles-2': 'REIIiAxSBBU',
  'lo-sales-principles-3': 'wmiuqdtU1Cw',
  'lo-sales-principles-4': 'WPP4hCQ_8X8',
  'lo-sales-principles-5': 'AkrwfjAChT4',
  'lo-beyond-wow': 'SwXGtKVwBgo',
  'lo-sales-process-1': 'HaidI_Zjfms',
  'lo-sales-process-2': 'Cfd7hHLaUUw',
  'lo-sales-process-3': 'aZkT8Csirvg',
  'lo-sales-process-4': 'DSKVh98tWlw',
  'lo-sales-process-5': 'n4nM2jqoHiE',
  'lo-first-call-shopper': 'HezwqSJp1gA',
  'lo-first-call-rate-1': 'vSI94bDOM14',
  'lo-first-call-rate-2': 'TNtXKj5ENOI',
  'lo-first-call-smoke-1': 'bQFGhpmUn3g',
  'lo-first-call-smoke-2': 'a4bO-WzKg4U',
  'lo-selling-vs-closing-1': 'OvdCmYn4xYM',
  'lo-selling-vs-closing-2': 'NXkx5wruoPY',
  'lo-selling-vs-closing-3': 'pDxhmoRrexk',
  'lo-intro-sales-angles': 'R1oYdb0H83Y',
};

export function youtubeEmbedUrl(videoId: string): string {
  const id = videoId.trim();
  if (!id) return '';
  return `https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1`;
}

export function resolveCourseYoutubeId(courseId: string, fromCourse?: string): string | undefined {
  const id = fromCourse?.trim() || UNIVERSITY_YOUTUBE_IDS[courseId]?.trim();
  return id || undefined;
}