import writings from './writings.json';

export const tracks = ['旧诗', '小令', '中调', '长调'] as const;

// Classify each tune once, including all of its metrical variants.
type CiTrack = Exclude<typeof tracks[number], '旧诗'>;
const tuneTracks: Record<string, CiTrack> = {
  南乡子: '小令', 虞美人: '小令', 临江仙: '小令', 菩萨蛮: '小令',
  西江月: '小令', 诉衷情令: '小令', 玉楼春: '小令', 相见欢: '小令',
  鹊桥仙: '小令', 点绛唇: '小令', 忆秦娥: '小令',
  定风波: '中调', 唐多令: '中调', 一剪梅: '中调', 喝火令: '中调',
  汉宫春: '长调', 水调歌头: '长调', 念奴娇: '长调', 满江红: '长调',
  八声甘州: '长调', 望海潮: '长调', 兰陵王: '长调', 沁园春: '长调', 贺新郎: '长调',
};

function trackFor(work: typeof writings[number]) {
  if (work.kind === '旧体诗') return '旧诗';
  if (!work.form || !Object.hasOwn(tuneTracks, work.form)) {
    throw new Error('请为 2026 年度评选指定词牌分组：' + work.title);
  }
  return tuneTracks[work.form];
}

const entries = writings.filter(w => w.date.startsWith('2026-') && ['旧体诗', '词'].includes(w.kind));
export const groups = tracks.map(track => entries.filter(w => trackFor(w) === track));
