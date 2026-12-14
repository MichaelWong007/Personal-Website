import workerUrl from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url';

const el = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const button = (id: string) => el<HTMLButtonElement>(id);
const reader = el('reader');
const message = el('message');
const status = el('status');
const controls = el<HTMLFieldSetElement>('controls');
const toc = el('toc');
const search = el('search');
const pageInput = el<HTMLInputElement>('page');
const mode = el<HTMLSelectElement>('mode');
const scale = el<HTMLSelectElement>('scale');
const viewport = el<HTMLDivElement>('viewport');
const pages = el<HTMLDivElement>('pages');
const entries = Array.from(toc.querySelectorAll<HTMLAnchorElement>('a[data-page]'));
const query = el<HTMLInputElement>('query');
const filter = el<HTMLInputElement>('filter');
const pdf = reader.dataset.pdf!;
const key = 'reader:' + pdf;

function showError(error: unknown) {
  console.error(error);
  message.textContent = '此页暂时无法显示，请重试或打开原文件。';
  status.hidden = false;
  button('retry').hidden = false;
}
button('retry').onclick = () => location.reload();

function togglePanel(panel: HTMLElement, toggle: string, open: boolean) {
  panel.hidden = !open;
  button(toggle).setAttribute('aria-expanded', String(open));
}
function showToc(open: boolean) {
  togglePanel(toc, 'toc-toggle', open);
  if (open) toc.querySelector('[aria-current]')?.scrollIntoView({block: 'center'});
}
button('toc-toggle').onclick = () => showToc(toc.hidden);
button('toc-close').onclick = () => showToc(false);
const narrow = matchMedia('(max-width: 960px)');
viewport.addEventListener('pointerdown', () => {
  if (narrow.matches) showToc(false);
});
filter.oninput = () => {
  const text = filter.value.trim().toLowerCase();
  for (const entry of entries) {
    entry.hidden = !entry.querySelector('span')!.textContent!.toLowerCase().includes(text);
  }
  el('empty').hidden = entries.some(entry => !entry.hidden);
};

const full = button('full');
full.hidden = !document.fullscreenEnabled;
full.onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await reader.requestFullscreen();
  } catch { full.hidden = true; }
};
document.addEventListener('fullscreenchange', () => {
  full.title = document.fullscreenElement ? '退出全屏' : '全屏';
  full.setAttribute('aria-label', full.title);
});

async function openBook() {
  // The viewer reads the PDF.js global during module initialization.
  const { getDocument, GlobalWorkerOptions } = await import('pdfjs-dist/legacy/build/pdf.mjs');
  GlobalWorkerOptions.workerSrc = workerUrl;
  const { PDFViewer, PDFLinkService, PDFFindController, EventBus, ScrollMode, FindState, LinkTarget } =
    await import('pdfjs-dist/legacy/web/pdf_viewer.mjs');

  const eventBus = new EventBus();
  const linkService = new PDFLinkService({ eventBus, externalLinkTarget: LinkTarget.BLANK, ignoreDestinationZoom: true });
  const findController = new PDFFindController({ eventBus, linkService });
  const viewer = new PDFViewer({
    container: viewport, viewer: pages, eventBus, linkService, findController,
    removePageBorders: true, enableAutoLinking: false,
  });
  linkService.setViewer(viewer);
  const assets = new URL('/pdfjs/', location.href).href;
  const loading = getDocument({
    url: pdf, isEvalSupported: false, useWorkerFetch: true, wasmUrl: assets, iccUrl: assets,
  });
  loading.onProgress = ({loaded, total}: {loaded: number; total: number}) => {
    if (!button('retry').hidden) return;
    if (total) message.textContent = '正在打开书籍　' + Math.min(100, Math.round(loaded / total * 100)) + '%';
  };
  const doc = await loading.promise;
  const count = doc.numPages;
  // Both editions have uniform interior pages. The memoir starts with a
  // landscape jacket, so use the interior width for the continuous column.
  const [cover, interior] = await Promise.all([1, Math.min(2, count)].map(async n =>
    (await doc.getPage(n)).getViewport({scale: 96 / 72})
  ));
  pages.style.setProperty('--cover-ratio', String(interior.width / cover.width));
  el('total').textContent = String(count);
  const hashPage = () => Number(new URLSearchParams(location.hash.slice(1)).get('page'));
  let resume = 1;
  try {
    resume = Number(localStorage.getItem(key)) || 1;
    if (localStorage.getItem(key + ':mode') === 'scroll') mode.value = 'scroll';
  } catch { /* Reading also works without storage. */ }

  function go(n: number) {
    if (!Number.isInteger(n)) return;
    viewer.currentPageNumber = Math.max(1, Math.min(n, count));
  }
  function turn(step: number) { go(viewer.currentPageNumber + step); }
  function updatePage(n: number) {
    if (document.activeElement !== pageInput) pageInput.value = String(n);
    button('prev').disabled = n === 1;
    button('next').disabled = n === count;
    el('progress').style.width = (n / count * 100) + '%';
    const section = entries.filter(a => Number(a.dataset.page) <= n).at(-1)?.dataset.page;
    for (const entry of entries) {
      if (section === entry.dataset.page) entry.setAttribute('aria-current', 'location');
      else entry.removeAttribute('aria-current');
    }
    try { localStorage.setItem(key, String(n)); } catch {}
    if (hashPage() && hashPage() !== n) history.replaceState(history.state, '', '#page=' + n);
  }
  function setMode() {
    const n = viewer.currentPageNumber;
    const single = mode.value === 'single';
    pages.classList.toggle('single', single);
    viewer.scrollMode = single ? ScrollMode.PAGE : ScrollMode.VERTICAL;
    refit();
    go(n);
    try { localStorage.setItem(key + ':mode', mode.value); } catch {}
  }
  mode.onchange = setMode;
  button('prev').onclick = () => turn(-1);
  button('next').onclick = () => turn(1);
  pageInput.onfocus = () => pageInput.select();
  pageInput.onblur = () => {
    if (/^\d+$/.test(pageInput.value.trim())) go(Number(pageInput.value));
    pageInput.value = String(viewer.currentPageNumber);
  };
  pageInput.onkeydown = e => {
    if (e.key === 'Escape') pageInput.value = String(viewer.currentPageNumber);
    if (e.key === 'Enter' || e.key === 'Escape') pageInput.blur();
  };
  for (const entry of entries) {
    entry.onclick = e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      if (narrow.matches) showToc(false);
      if (controls.disabled) location.hash = entry.hash;
      else go(Number(entry.dataset.page));
    };
  }
  window.addEventListener('hashchange', () => {
    if (hashPage() && !controls.disabled) go(hashPage());
  });

  function zoom(factor: number) {
    const ratio = Math.max(.25, Math.min(5, viewer.currentScale * factor));
    const custom = scale.querySelector<HTMLOptionElement>('[value=custom]')!;
    custom.textContent = Math.round(ratio * 100) + '%';
    scale.value = String(ratio);
    if (!scale.value) scale.value = 'custom';
    viewer.currentScale = ratio;
  }
  scale.onchange = () => {
    if (Number(scale.value)) viewer.currentScale = Number(scale.value);
    else refit();
  };
  button('minus').onclick = () => zoom(1 / 1.2);
  button('plus').onclick = () => zoom(1.2);
  eventBus.on('scalechanging', ({scale: ratio}: {scale: number}) => {
    button('minus').disabled = ratio <= .25;
    button('plus').disabled = ratio >= 5;
  });
  function refit() {
    if (scale.value !== 'page-fit' && scale.value !== 'page-width') return;
    const n = viewer.currentPageNumber;
    const sheet = mode.value === 'single' && n === 1 ? cover : interior;
    const width = viewport.clientWidth / sheet.width;
    const ratio = scale.value === 'page-fit' ? Math.min(width, viewport.clientHeight / sheet.height) : width;
    if (ratio <= 0 || Math.abs(viewer.currentScale - ratio) < .00001) return;
    viewer.currentScale = ratio;
    if (viewer.currentPageNumber !== n) go(n);
  }
  eventBus.on('pagesinit', () => {
    const start = hashPage() || resume;
    setMode();
    go(start);
    refit();
    go(start);
    updatePage(viewer.currentPageNumber);
    controls.disabled = false;
    new ResizeObserver(refit).observe(viewport);
  });
  eventBus.on('pagechanging', ({pageNumber, previous}: {pageNumber: number; previous: number}) => {
    updatePage(pageNumber);
    if (mode.value === 'single' && (pageNumber === 1 || previous === 1)) {
      requestAnimationFrame(() => {
        if (viewer.currentPageNumber !== pageNumber) return;
        viewer.update();
        refit();
      });
    }
  });
  eventBus.on('pagerendered', ({pageNumber, error}: {pageNumber: number; error?: unknown}) => {
    // The original poetry collection has no link annotations. Restore these
    // targets when PDF.js recycles a page or rebuilds it after zooming.
    const links = el<HTMLTemplateElement>('printed-' + pageNumber);
    if (links && !error) {
      const sheet = viewer.getPageView(pageNumber - 1).div;
      if (!sheet.querySelector('.printed-links')) sheet.append(links.content.cloneNode(true));
    }
    if (pageNumber !== viewer.currentPageNumber) return;
    if (error) return showError(error);
    status.hidden = true;
    button('find-toggle').disabled = false;
  });

  function showSearch(open: boolean) {
    togglePanel(search, 'find-toggle', open);
    if (open) {
      if (narrow.matches) showToc(false);
      query.focus();
      query.select();
      if (query.value) find();
    } else {
      eventBus.dispatch('findbarclose', {source: reader});
      viewport.focus();
    }
  }
  function find(again = false, previous = false) {
    eventBus.dispatch('find', {
      source: reader, query: query.value, type: again ? 'again' : '',
      caseSensitive: false, entireWord: false, highlightAll: true,
      findPrevious: previous, matchDiacritics: false,
    });
  }
  button('find-toggle').onclick = () => showSearch(search.hidden);
  button('find-close').onclick = () => showSearch(false);
  button('find-prev').onclick = () => find(true, true);
  search.onsubmit = e => { e.preventDefault(); find(true); };
  query.oninput = e => { if (!(e as InputEvent).isComposing) find(); };
  query.addEventListener('compositionend', () => find());
  function updateMatches({state, matchesCount}: {state?: number; matchesCount: {current: number; total: number}}) {
    el('matches').textContent = !query.value ? '' : state === FindState.PENDING ? '查找中'
      : state === FindState.NOT_FOUND ? '未找到' : matchesCount.current + ' / ' + matchesCount.total;
  }
  eventBus.on('updatefindcontrolstate', updateMatches);
  eventBus.on('updatefindmatchescount', updateMatches);

  document.addEventListener('keydown', e => {
    if (e.isComposing || e.altKey || controls.disabled) return;
    if (e.ctrlKey || e.metaKey) {
      if (e.key.toLowerCase() === 'f' && !button('find-toggle').disabled) {
        e.preventDefault();
        showSearch(true);
      }
      return;
    }
    if (e.key === 'Escape') {
      if (!toc.hidden) showToc(false);
      else if (!search.hidden) showSearch(false);
      return;
    }
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
    switch (e.key) {
      case 'ArrowLeft': turn(-1); break;
      case 'ArrowRight': turn(1); break;
      case 'PageDown': case 'PageUp':
        if (mode.value !== 'single') return;
        turn(e.key === 'PageDown' ? 1 : -1); break;
      case 'Home': go(1); break;
      case 'End': go(count); break;
      case '+': case '=': zoom(1.2); break;
      case '-': zoom(1 / 1.2); break;
      case '0': scale.value = 'page-fit'; refit(); break;
      default: return;
    }
    e.preventDefault();
  });
  let startTouch: Touch | undefined;
  viewport.addEventListener('touchstart', e => {
    startTouch = e.touches.length === 1 ? e.touches[0] : undefined;
  }, {passive: true});
  viewport.addEventListener('touchend', e => {
    if (!startTouch || mode.value !== 'single' || viewport.scrollWidth > viewport.clientWidth + 2 ||
        window.visualViewport?.scale !== 1 || window.getSelection()?.toString()) return;
    const dx = e.changedTouches[0].clientX - startTouch.clientX;
    const dy = e.changedTouches[0].clientY - startTouch.clientY;
    if (Math.abs(dx) > Math.max(55, Math.abs(dy) * 2)) turn(dx < 0 ? 1 : -1);
    startTouch = undefined;
  }, {passive: true});

  linkService.setDocument(doc);
  viewer.setDocument(doc);
  viewer.pagesPromise?.catch(showError);
}
openBook().catch(showError);
