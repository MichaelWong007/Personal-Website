export type Bracket = { order: string[]; votes: string[] };

export function draw(ids: string[]): Bracket {
  const order = [...ids];
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return { order, votes: [] };
}

// Replay decisions so that undoing a final also restores the preceding bracket.
export function stage({ order, votes }: Bracket) {
  const size = 2 ** Math.ceil(Math.log2(order.length));
  const byes = size - order.length;
  let pool = order.slice(byes);
  let next = order.slice(0, byes);
  let cursor = 0;
  while (pool.length > 1) {
    const roundByes = next.length;
    for (let i = 0; i < pool.length; i += 2) {
      const pair = pool.slice(i, i + 2);
      if (cursor === votes.length) {
        return { pair, byes: roundByes, match: i / 2 + 1, count: pool.length / 2 };
      }
      const pick = votes[cursor++];
      if (!pair.includes(pick)) throw new Error('Invalid vote');
      next.push(pick);
    }
    pool = next;
    next = [];
  }
  if (cursor !== votes.length) throw new Error('Extra votes');
  return { winner: pool[0] };
}

export function restore(saved: Bracket, ids: string[]) {
  try {
    if (Array.isArray(saved?.order) && Array.isArray(saved.votes) &&
        saved.order.length === ids.length && ids.every(id => saved.order.includes(id))) {
      stage(saved);
      return saved;
    }
  } catch { /* A damaged draw should not affect the other tracks. */ }
  return draw(ids);
}
