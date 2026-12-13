import { getCollection } from 'astro:content';
import writings from './writings.json';

const key = (title: string) => title.replace(/[\s\u200b]/g, '').replace(/•/g, '·');
export const issues = (await getCollection('poetry'))
  .sort((a, b) => b.data.date.getTime() - a.data.date.getTime())
  .map(entry => ({
    title: entry.data.title,
    href: '/poetry/' + entry.slug + '/',
    anchors: Array.from(entry.body.matchAll(/<PoemLayout\b[^>]*?title="([^"]+)"/g),
      match => match[1].replace(/\u200b/g, '').trim()),
  }));

export const works = writings.map(work => {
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
    firstLine: (blocks.find(block => !block.style)?.text ?? work.text).split('\n')[0].trim(),
  };
});
