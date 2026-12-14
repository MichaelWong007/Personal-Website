type Entry = { label: string; title: string; date: string; line: string };

export function selectionPoster(entries: Entry[], name: string) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  const rowHeight = 330;
  const footer = 342 + entries.length * rowHeight;
  canvas.height = footer + 288;
  const ctx = canvas.getContext('2d')!;
  const serif = getComputedStyle(document.body).getPropertyValue('--serif');
  const white = '#faf7f3';
  const muted = '#c9c6c9';
  const coral = '#ff878b';
  const left = 80;
  const width = canvas.width - 2 * left;
  const right = left + width;

  ctx.fillStyle = '#08090c';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  function glow(x: number, y: number, color: string) {
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, 1050);
    gradient.addColorStop(0, color);
    gradient.addColorStop(1, '#08090c00');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  glow(0, 0, '#0d226b');
  glow(canvas.width, canvas.height, '#621519');

  function rule(y: number) {
    ctx.fillStyle = '#ffffff50';
    ctx.fillRect(left, y, width, 2);
  }
  function text(value: string, x: number, y: number, size: number, color = white, alignRight = false, maxWidth = width) {
    ctx.fillStyle = color;
    ctx.font = size + 'px ' + serif;
    ctx.textAlign = alignRight ? 'right' : 'left';
    ctx.fillText(value, x, y, maxWidth);
  }

  text('Readers’ Choice', left, 161, 100, white, false, 695);
  text('2026', right, 161, 76, coral, true, 190);
  text('我的年度碘伏诗文', left, 263, 56);
  entries.forEach(({ label, title, date, line }, i) => {
    const top = 342 + i * rowHeight;
    rule(top);
    ctx.fillStyle = coral;
    ctx.fillRect(left, top, 64, 4);
    text('0' + (i + 1) + '   /   ' + label, left, top + 71, 35, coral);
    text(date, right, top + 71, 34, muted, true);

    // Balance unusually long titles over two lines, keeping punctuation with its phrase.
    ctx.font = '54px ' + serif;
    if (ctx.measureText(title).width <= width) {
      text(title, left, top + 172, 54);
    } else {
      const chars = Array.from(title);
      const middle = Math.ceil(chars.length / 2);
      const comma = chars.findIndex((c, index) => c === '，' && Math.abs(index + 1 - middle) <= 3);
      const split = comma >= 0 ? comma + 1 : middle;
      text(chars.slice(0, split).join(''), left, top + 146, 50);
      text(chars.slice(split).join(''), left, top + 211, 50);
    }
    text(line, left, top + 277, 38, muted);
  });

  rule(footer);
  text('评选人　' + (name || '匿名'), left, footer + 99, 39);
  text('二两碘酊　/　碘伏诗文', left, footer + 209, 30, muted);
  text('michaelwong.space/poetry/2026', right, footer + 209, 30, muted, true, 500);
  return canvas.toDataURL('image/png');
}
