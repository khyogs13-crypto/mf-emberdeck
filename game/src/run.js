// Run state: the climber, their deck/relics/gold, and the branching tower map.
import { makeRng } from "./rng.js";
import { CARDS, POOL, STARTER_DECK, makeCard } from "./cards.js";
import { RELICS, POTIONS } from "./treasures.js";

export const NODE_META = {
  battle: { icon: "⚔️", label: "Battle" },
  elite:  { icon: "💀", label: "Elite" },
  event:  { icon: "❓", label: "Mystery" },
  rest:   { icon: "🏕️", label: "Rest" },
  shop:   { icon: "🛒", label: "Shop" },
  boss:   { icon: "👑", label: "Boss" },
};
const ROW_TYPES = [
  ["battle"],
  ["battle", "battle", "event"],
  ["battle", "shop", "event", "battle"],
  ["elite", "battle", "event", "battle"],
  ["battle", "rest", "battle", "elite"],
  ["shop", "battle", "event", "battle"],
  ["elite", "battle", "rest", "battle"],
  ["rest", "shop", "rest"],
  ["boss"],
];

export function genMap(rng, act) {
  const rows = ROW_TYPES.map((rowTypes, row) => {
    const types = row === 0 || row === ROW_TYPES.length - 1 ? rowTypes : rng.shuffle(rowTypes);
    const cols = types.length;
    return types.map((type, col) => ({
      id: `${act}-${row}-${col}`, row, col, type, done: false, next: [],
      x: cols === 1 ? 0.5 : 0.14 + (0.72 * col) / (cols - 1) + (rng.next() - 0.5) * 0.045,
      y: 0.945 - row * 0.111,
    }));
  });
  for (let row = 0; row < rows.length - 1; row++) {
    const cur = rows[row], nxt = rows[row + 1];
    for (const node of cur) {
      const sorted = nxt.slice().sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.next.push(sorted[0].id);
      if (sorted[1] && rng.chance(0.55)) node.next.push(sorted[1].id);
    }
    for (const target of nxt) { // every node reachable from somewhere
      if (!cur.some((n) => n.next.includes(target.id))) {
        const nearest = cur.slice().sort((a, b) => Math.abs(a.x - target.x) - Math.abs(b.x - target.x))[0];
        nearest.next.push(target.id);
      }
    }
  }
  return { act, rows, byId: Object.fromEntries(rows.flat().map((n) => [n.id, n])) };
}

export function createRun(seed) {
  const rng = makeRng(seed);
  const run = {
    seed, rng, act: 1, hp: 80, maxHp: 80, gold: 99,
    deck: STARTER_DECK.map((id) => makeCard(id)),
    relics: ["cinderHeart"], potions: [null, null],
    map: null, atNode: null, phoenixUsed: false,
    stats: { kills: 0, cardsPlayed: 0, goldEarned: 0, bursts: 0, floors: 0, elites: 0 },
  };
  run.map = genMap(rng, 1);
  return run;
}
export const hasRelic = (run, id) => run.relics.includes(id);
export function availableNodes(run) {
  if (!run.atNode) return run.map.rows[0];
  return run.map.byId[run.atNode].next.map((id) => run.map.byId[id]);
}
export function gainGold(run, amount) {
  run.gold += amount; run.stats.goldEarned += amount;
}
export function heal(run, amount) {
  const before = run.hp;
  run.hp = Math.min(run.maxHp, run.hp + amount);
  return run.hp - before;
}
export function randomRelic(run) {
  const unowned = Object.keys(RELICS).filter((id) => !run.relics.includes(id));
  return unowned.length ? run.rng.pick(unowned) : null;
}
export function randomPotion(run) { return run.rng.pick(Object.keys(POTIONS)); }
export function addPotion(run, id) {
  const slot = run.potions.indexOf(null);
  if (slot === -1) return false;
  run.potions[slot] = id; return true;
}
export function rollCardId(run, kind) {
  const roll = run.rng.next();
  const rarity = kind === "elite" || kind === "boss"
    ? (roll < 0.35 ? "rare" : roll < 0.8 ? "uncommon" : "common")
    : (roll < 0.1 ? "rare" : roll < 0.4 ? "uncommon" : "common");
  return run.rng.pick(POOL.filter((id) => CARDS[id].rarity === rarity));
}
export function battleRewards(run, kind) {
  const base = kind === "boss" ? run.rng.int(90, 120)
    : kind === "elite" ? run.rng.int(55, 80) : run.rng.int(18, 34);
  const gold = Math.round(base * (hasRelic(run, "coinPurse") ? 1.25 : 1));
  const choices = hasRelic(run, "luckyClover") ? 4 : 3;
  const cards = [];
  while (cards.length < choices) {
    const id = rollCardId(run, kind);
    if (!cards.includes(id)) cards.push(id);
  }
  return {
    gold, cards,
    relic: kind === "battle" ? (run.rng.chance(0.12) ? randomRelic(run) : null) : randomRelic(run),
    potion: run.rng.chance(0.35) ? randomPotion(run) : null,
  };
}
export function shopStock(run) {
  const price = (lo, hi) => Math.round(run.rng.int(lo, hi) * (hasRelic(run, "merchantToken") ? 0.8 : 1));
  const cards = [];
  while (cards.length < 4) {
    const id = rollCardId(run, "shop");
    if (cards.some((c) => c.id === id)) continue;
    const r = CARDS[id].rarity;
    cards.push({ id, price: price(r === "rare" ? 130 : r === "uncommon" ? 72 : 45,
                                   r === "rare" ? 165 : r === "uncommon" ? 95 : 62), sold: false });
  }
  const relics = [];
  for (let i = 0; i < 2; i++) {
    const id = randomRelic(run);
    if (id && !relics.some((r) => r.id === id)) relics.push({ id, price: price(145, 195), sold: false });
  }
  return { cards, relics,
    potion: { id: randomPotion(run), price: price(45, 60), sold: false },
    removePrice: price(75, 75), removed: false };
}
export function runScore(run, victory) {
  const s = run.stats;
  return s.floors * 100 + s.kills * 25 + s.elites * 150 + s.bursts * 40 +
    s.goldEarned + run.deck.length * 10 + (victory ? 1000 + run.hp * 8 : 0);
}
