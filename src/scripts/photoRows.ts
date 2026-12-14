interface Frame {
  width: number;
  height: number;
}

const ratio = (frame: Frame) => frame.width / frame.height;

// Choose row breaks for a whole date at once, so a portrait isn't stranded
// at the end. Each column holds one photo or two stacked landscapes.
export function photoRows<T extends Frame>(photos: T[]) {
  type Column = { items: T[]; aspect: number };
  const rows: Column[][] = [];
  const cost = new Array<number>(photos.length + 1).fill(Infinity);
  cost[photos.length] = 0;

  for (let i = photos.length - 1; i >= 0; i--) {
    const consider = (columns: Column[], penalty: number) => {
      const end = i + columns.reduce((sum, col) => sum + col.items.length, 0);
      if (penalty + cost[end] < cost[i]) {
        cost[i] = penalty + cost[end];
        rows[i] = columns;
      }
    };

    const columns: Column[] = [];
    let width = 0;
    for (const photo of photos.slice(i, i + 3)) {
      const aspect = ratio(photo);
      // Give panoramas a full line.
      if (aspect >= 2.15 && columns.length) break;
      columns.push({ items: [photo], aspect });
      width += aspect;
      consider([...columns], 0.2 + (width - 2.45) ** 2);
      if (aspect >= 2.15) break;
    }

    if (columns.length === 3) {
      const [a, b, c] = columns;
      const stacked = (x: Column, y: Column) => ({
        items: [...x.items, ...y.items],
        aspect: 1 / (1 / x.aspect + 1 / y.aspect),
      });
      if (a.aspect < 1 && b.aspect > 1 && c.aspect > 1) consider([a, stacked(b, c)], 0.55);
      if (a.aspect > 1 && b.aspect > 1 && c.aspect < 1) consider([stacked(a, b), c], 0.55);
    }
  }

  const result: Column[][] = [];
  for (let i = 0; i < photos.length;) {
    result.push(rows[i]);
    for (const column of rows[i]) i += column.items.length;
  }
  return result;
}
