import writings from './writings.json';

export const tracks = ['旧诗', '小令与中调', '长调'] as const;

function trackFor(work: typeof writings[number]) {
  if (work.kind === '旧体诗') return '旧诗';
  if (work.form === '临江仙') return '小令与中调';
  const notes = new Set(Object.values(work.styles ?? {}).flat());
  const verse = work.text.split(/\n{2,}/).filter((_, i) => !notes.has(i)).join('');
  return (verse.match(/\p{Script=Han}/gu)?.length ?? 0) <= 90 ? '小令与中调' : '长调';
}

const entries = writings.filter(w => w.date.startsWith('2026-') && ['旧体诗', '词'].includes(w.kind));
export const groups = tracks.map(track => entries.filter(w => trackFor(w) === track));
