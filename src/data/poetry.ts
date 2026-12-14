import { getCollection } from 'astro:content';
import writings from './writings.json';
import essays from './essays.json';

const key = (title: string) => title.replace(/[\s\u200b]/g, '').replace(/•/g, '·');
export const issues = (await getCollection('poetry'))
  .sort((a, b) => b.data.date.getTime() - a.data.date.getTime())
  .map(entry => ({
    title: entry.data.title,
    href: '/poetry/' + entry.slug + '/',
    anchors: Array.from(entry.body.matchAll(/<PoemLayout\b[^>]*?title="([^"]+)"/g),
      match => match[1].replace(/\u200b/g, '').trim()),
  }));

const proseTopics: Record<string, string> = {
  '2026-10-19': '路途中的随笔',
  '2026-10-18': '辞旧迎新',
  '2026-10-16': '路途中的随笔',
  '2026-04-13': '思绪无边荡漾',
  '2026-04-06': '路途中的随笔',
  '2026-03-27': '路途中的随笔',
};

interface Writing {
  slug: string;
  title: string;
  date: string;
  kind: string;
  text: string;
  dateline?: string;
  form?: string;
  styles?: Record<string, number[] | undefined>;
  topic?: string;
  opening?: string;
  subtitle?: string;
}

const entries: Writing[] = [
  ...writings.map(w => ({ ...w, topic: proseTopics[w.slug] })),
  ...essays.map(({ paragraphs, ...w }) => ({ ...w, text: paragraphs.join('\n\n') })),
];

export const works = entries.sort((a, b) => b.date.localeCompare(a.date)).map(work => {
  const issue = issues.find(item => item.anchors.some(title => key(title) === key(work.title)));
  const anchor = issue?.anchors.find(title => key(title) === key(work.title));
  const blocks = work.text.split(/\n{2,}/).map((text, index) => ({
    text,
    style: Object.entries(work.styles ?? {}).find(([, indices]) => indices?.includes(index))?.[0],
    id: 'part-' + (index + 1),
  }));
  return {
    ...work,
    href: '/poetry/works/' + work.slug + '/',
    issue: issue && anchor ? { title: issue.title, href: issue.href + '#' + encodeURIComponent(anchor) } : null,
    blocks,
    firstLine: work.opening ?? work.subtitle ?? (blocks.find(block => !block.style)?.text ?? work.text).split('\n')[0].trim(),
  };
});
