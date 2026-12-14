import memoirContents from './memoir-toc.json';
import dengfengContents from './dengfeng-toc.json';

export const memoir = {
  title: '走过人生的复平面',
  subtitle: '个人信息学奥林匹克生涯回顾',
  pdf: '/memoir.pdf',
  reader: '/archive/memoir-reader/',
  back: '/archive/memoir/',
  pageOffset: 13,
  contents: memoirContents,
};

export const dengfeng = {
  title: '登峰集',
  subtitle: '王重阳高中诗词文选',
  pdf: '/dengfeng.pdf',
  reader: '/poetry/dengfeng/',
  back: '/archive/years/2024/',
  pageOffset: 6,
  // Measured in PDF points. The first title on the third contents page wraps.
  printedContents: [
    { page: 4, start: 0, count: 23, top: 95, wrap: 0 },
    { page: 5, start: 23, count: 25, top: 53, wrap: 0 },
    { page: 6, start: 48, count: 9, top: 53, wrap: 18 },
  ],
  cover: '/images/covers/dengfeng.jpg',
  contents: dengfengContents,
};

export type Book = typeof memoir | typeof dengfeng;
