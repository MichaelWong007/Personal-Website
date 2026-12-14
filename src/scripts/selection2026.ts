import { draw, restore, stage } from './bracket';
import { selectionPoster } from './selectionPoster';

const root = document.querySelector<HTMLElement>('#ballot')!;
const get = <T extends HTMLElement = HTMLElement>(selector: string) => root.querySelector<T>(selector)!;
const tabs = [...root.querySelectorAll<HTMLButtonElement>('[data-ids]')];
const labels = tabs.map(tab => tab.dataset.label!);
const ids: string[][] = tabs.map(tab => JSON.parse(tab.dataset.ids!));
const round = get('#round');
const meter = get<HTMLProgressElement>('progress');
const undo = get<HTMLButtonElement>('#undo');
const next = get<HTMLButtonElement>('#next');
const pair = get('#pair');
const vote = get('#vote');
const choices = [...vote.querySelectorAll('button')];
const results = get('#results');
const form = get<HTMLFormElement>('form');
const name = get<HTMLInputElement>('#name');
const send = get<HTMLButtonElement>('form button[type=submit]');
const message = get('output');
const key = 'poetry-selection-2026';
const warning = () => get('#storage').textContent = '浏览器无法保存进度，请在本页完成评选。';

function read() {
  try { return JSON.parse(localStorage.getItem(key) || '{}') ?? {}; }
  catch { warning(); return {}; }
}

const saved = read();
// The old three-track draw stored 长调 in slot 2. Restore checks each roster
// before reusing votes, so the former combined draw cannot enter either new track.
const threeTracks = saved.brackets?.length === 3;
const priorDraws = threeTracks
  ? [saved.brackets[0], saved.brackets[1], undefined, saved.brackets[2]]
  : saved.brackets;
const brackets = ids.map((group, i) => restore(priorDraws?.[i], group));
const previous = threeTracks && saved.active === 2 ? 3 : saved.active;
let active = Number.isInteger(previous) && tabs[previous] ? previous : 0;
let sent = saved.sent;
let pending = false;
const winners = () => brackets.map(b => stage(b).winner);
const complete = () => winners().every(Boolean);

function save() {
  try { localStorage.setItem(key, JSON.stringify({ brackets, active, sent })); }
  catch { warning(); }
}

function poem(id: string) {
  const source = document.getElementById('work-' + id) as HTMLTemplateElement;
  return source.content.querySelector('article')!.cloneNode(true) as HTMLElement;
}

function receipt(error = '') {
  const submitted = sent === winners().join(',');
  send.disabled = pending || submitted;
  name.disabled = pending;
  get('label').textContent = submitted ? '图片署名' : '署名';
  send.textContent = pending ? '正在提交…' : submitted ? '已提交 ✓' : '提交给作者 →';
  message.textContent = submitted ? '谢谢你的选择。' : error;
}

function render(summary = false, scroll = true) {
  save();
  tabs.forEach((tab, i) => {
    tab.setAttribute('aria-pressed', String(!summary && active === i));
    tab.querySelector('small')!.textContent = stage(brackets[i]).winner
      ? '已选出' : ids[i].length + (i ? ' 阕' : ' 首');
  });
  get('#play').hidden = summary;
  results.hidden = !summary;
  if (summary) {
    results.querySelectorAll<HTMLAnchorElement>('.result').forEach((link, i) => {
      const work = poem(winners()[i]!).querySelector('a')!;
      link.href = work.href;
      link.querySelector('strong')!.textContent = work.textContent;
    });
    receipt();
  } else {
    const bracket = brackets[active];
    const current = stage(bracket);
    meter.max = bracket.order.length - 1;
    meter.value = bracket.votes.length;
    get('#count').textContent = '已选 ' + meter.value + ' / ' + meter.max + ' 场';
    undo.disabled = !meter.value;
    next.hidden = !current.winner;
    vote.hidden = !!current.winner;
    if (current.winner) {
      round.textContent = '年度' + labels[active] + '已选出';
      get('#hint').textContent = '';
      const remaining = brackets.findIndex(b => !stage(b).winner);
      next.textContent = remaining < 0 ? '查看年度榜单与署名 →' : '继续评选' + labels[remaining] + ' →';
      pair.replaceChildren(poem(current.winner));
    } else if (current.pair) {
      const { byes, match, count } = current;
      const title = byes ? '首轮' : ({ 1: '决赛', 2: '半决赛', 4: '八强赛', 8: '十六强赛' } as Record<number,string>)[count];
      round.textContent = labels[active] + ' · ' + title;
      get('#hint').textContent = '第 ' + match + ' / ' + count + ' 场' +
        (byes ? '　' + byes + (active ? ' 阕' : ' 首') + '轮空' : '');
      pair.replaceChildren(...current.pair.map((id, i) => {
        const article = poem(id);
        const label = i ? '乙' : '甲';
        article.querySelector('b')!.textContent = label;
        const title = article.querySelector('h3')!.textContent!;
        choices[i].querySelector('span')!.textContent = title;
        choices[i].setAttribute('aria-label', '选' + label + '《' + title + '》');
        return article;
      }));
    }
  }
  if (scroll) {
    (summary ? get('#results h2') : round).focus({ preventScroll: true });
    root.scrollIntoView({ block: 'start' });
  }
}

tabs.forEach((tab, i) => tab.onclick = () => { active = i; render(); });
choices.forEach((choice, i) => choice.onclick = () => {
  const bracket = brackets[active];
  const id = stage(bracket).pair?.[i];
  if (!id) return;
  bracket.votes.push(id);
  render(complete());
});
next.onclick = () => {
  if (complete()) return render(true);
  active = brackets.findIndex(b => !stage(b).winner);
  render();
};
undo.onclick = () => { brackets[active].votes.pop(); render(); };
get('#reset').onclick = () => {
  if (brackets[active].votes.length && !confirm('清除「' + labels[active] + '」的进度并重新抽签？')) return;
  brackets[active] = draw(ids[active]);
  render();
};

const preview = get<HTMLDialogElement>('dialog');
const poster = preview.querySelector('img')!;
const download = preview.querySelector('a')!;
get('#export').onclick = () => {
  if (!complete()) return;
  const entries = winners().map((id, i) => {
    const work = poem(id!);
    const verse = work.querySelector(':scope > p')!.textContent!.trim();
    return {
      label: labels[i],
      title: work.querySelector('h3')!.textContent!,
      date: work.querySelector('time')!.textContent!,
      line: verse.match(/^[^。！？\n]+[。！？]?/)?.[0] ?? verse.split('\n')[0],
    };
  });
  try {
    download.href = poster.src = selectionPoster(entries, name.value.trim());
    preview.showModal();
  } catch {
    message.textContent = '图片生成失败，请换用系统浏览器重试。';
  }
};
preview.querySelector('button')!.onclick = () => preview.close();
preview.onclose = () => {
  poster.removeAttribute('src');
  download.removeAttribute('href');
};

form.onsubmit = async event => {
  event.preventDefault();
  if (send.disabled || !complete()) return;
  const picks = winners();
  pending = true;
  receipt();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 25000);
  let error = '';
  try {
    const response = await fetch('/api/poetry-2026', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: name.value.trim(), picks }), signal: controller.signal,
    });
    if (!response.ok || !(await response.json()).success) throw new Error();
    sent = picks.join(',');
    save();
  } catch {
    error = '未能确认提交，请稍后重试。你的榜单仍在本页。';
  } finally {
    clearTimeout(timer);
    pending = false;
    receipt(error);
  }
};

root.hidden = false;
render(complete(), false);
