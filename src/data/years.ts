import videos from './videos.json';
import essay2025 from './years/2025.json';
import { dengfeng } from './books';

const films = videos.flatMap(group => group.items);

function review(year: string, bvid: string, essay?: typeof essay2025) {
  const film = films.find(item => item.bvid === bvid);
  if (!film) throw new Error(`Missing annual film for ${year}`);
  return {
    year, film, essay,
    book: undefined,
    title: essay?.title.replace(/^年度总结｜/, '') ?? film.title,
    cover: `/images/video/${bvid}.webp`,
    href: `/archive/years/${year}/`,
  };
}

export const reviews = [
  review('2025', 'BV12ziMBsECB', essay2025),
  {
    year: '2024', title: dengfeng.title, href: dengfeng.back, cover: dengfeng.cover,
    book: dengfeng, film: undefined, essay: undefined,
  },
  review('2023', 'BV1xc411k79U'),
  review('2022', 'BV1bG4y1m7FL'),
];
