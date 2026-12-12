// Turn-based card combat: energy, draw/discard/exhaust piles, telegraphed intents,
// statuses (Vulnerable / Weak / Poison / Strength / Thorns) and the Heat meter —
// every Attack stokes Heat, and at 6 the deck erupts in an Ember Burst.
// Async with UI hooks so each hit can animate before the next resolves.
import { FOES } from "./foes.js";
import { cardCost, cardDef, cardFx } from "./cards.js";
import { hasRelic, heal, gainGold } from "./run.js";
import { sfx } from "./audio.js";
import { burstAt, centerOf, floatText, shake, sleep } from "./fx.js";

export const HEAT_MAX = 6;

export function startCombat(run, foeIds) {
  const c = {
    enemies: foeIds.map((id) => {
      const def = FOES[id];
      const hp = run.rng.int(def.hp[0], def.hp[1]);
      return { id, def, hp, maxHp: hp, block: 0, str: 0, vuln: 0, weak: 0, poison: 0,
               intent: null, lastMoves: [], dead: false };
    }),
    drawPile: run.rng.shuffle(run.deck.slice()), hand: [], discard: [], exhausted: [],
    energy: 3, maxEnergy: 3, heat: hasRelic(run, "cinderHeart") ? 2 : 0,
    block: hasRelic(run, "ironBracer") ? 6 : 0,
    str: hasRelic(run, "whetstone") ? 1 : 0,
    vuln: 0, weak: 0, poison: 0, thorns: 0, powers: {}, turn: 1, over: null,
  };
  if (hasRelic(run, "bronzeBell")) c.energy += 1;
  if (hasRelic(run, "bloodVial")) heal(run, 2);
  for (const e of c.enemies) chooseIntent(run, e);
  drawCards(run, c, 5 + (hasRelic(run, "featherBoots") ? 1 : 0));
  return c;
}
function chooseIntent(run, e) {
  let moves = e.def.moves;
  const last = e.lastMoves;
  if (last.length >= 2 && last[last.length - 1] === last[last.length - 2]) {
    const filtered = moves.filter((m) => m !== last[last.length - 1]);
    if (filtered.length) moves = filtered;
  }
  e.intent = run.rng.weighted(moves);
  e.lastMoves.push(e.intent);
}
export function intentText(e) {
  const m = e.intent; if (!m) return "";
  const dmg = Math.max(0, (m.dmg || 0) + e.str);
  const shown = e.weak > 0 ? Math.floor(dmg * 0.75) : dmg;
  switch (m.kind) {
    case "attack": return `🗡️ Hits ${shown}${m.hits > 1 ? "×" + m.hits : ""}`;
    case "attackBlock": return `🗡️ Hits ${shown} · 🛡️ ${m.amt}`;
    case "block": return `🛡️ Blocks ${m.amt}`;
    case "buff": return `💪 +${m.str} Strength`;
    case "debuff": return m.poison ? `☠️ Poisons ${m.poison}` : m.weak ? `🌀 Weakens ${m.weak}` : `🎯 Vulnerable ${m.vuln}`;
    default: return "?";
  }
}
export function drawCards(run, c, n) {
  for (let i = 0; i < n; i++) {
    if (!c.drawPile.length) {
      if (!c.discard.length) return;
      c.drawPile = run.rng.shuffle(c.discard); c.discard = [];
    }
    if (c.hand.length >= 10) return;
    c.hand.push(c.drawPile.pop());
    sfx.draw();
  }
}
const alive = (c) => c.enemies.filter((e) => !e.dead);

async function damageEnemy(run, c, ui, e, raw, { ignoreBlock = false, kind = "dmg" } = {}) {
  if (e.dead) return 0;
  let dmg = Math.max(0, Math.floor(raw));
  if (!ignoreBlock && e.block > 0) {
    const absorbed = Math.min(e.block, dmg);
    e.block -= absorbed; dmg -= absorbed;
    if (absorbed > 0 && dmg === 0) {
      const p = centerOf(ui.enemyEl(c.enemies.indexOf(e)));
      floatText(p.x, p.y - 60, "Blocked", "block"); sfx.block();
    }
  }
  e.hp -= dmg;
  ui.render();
  const el = ui.enemyEl(c.enemies.indexOf(e));
  const p = centerOf(el);
  if (dmg > 0) {
    floatText(p.x, p.y - 70, String(dmg), kind === "poison" ? "poison" : dmg >= 16 ? "big" : "dmg");
    burstAt(p.x, p.y, { count: Math.min(40, 12 + dmg), hue: kind === "poison" ? 120 : 26 });
    if (el) { el.classList.add("hit", "flash"); setTimeout(() => el.classList.remove("flash"), 130); }
    if (dmg >= 16) { sfx.bigHit(); shake(0.42); await sleep(150); } // hit-stop on big hits
    else sfx.hit();
  }
  if (e.hp <= 0 && !e.dead) {
    e.dead = true; e.hp = 0; run.stats.kills++;
    if (hasRelic(run, "vampireFang")) heal(run, 2);
    sfx.death(); burstAt(p.x, p.y, { count: 46, hue: 20, speed: 420 });
    ui.render(); await sleep(320);
  }
  if (!alive(c).length && !c.over) c.over = "win";
  return dmg;
}
async function damagePlayer(run, c, ui, raw) {
  let dmg = Math.max(0, Math.floor(raw));
  if (c.block > 0) {
    const absorbed = Math.min(c.block, dmg);
    c.block -= absorbed; dmg -= absorbed;
    if (absorbed > 0 && dmg === 0) {
      const p = centerOf(ui.playerEl());
      floatText(p.x, p.y - 80, "Blocked", "block"); sfx.block(); ui.render(); return 0;
    }
  }
  run.hp -= dmg;
  ui.render();
  const el = ui.playerEl(), p = centerOf(el);
  if (dmg > 0) {
    floatText(p.x, p.y - 90, "-" + dmg, "hurt");
    burstAt(p.x, p.y, { count: 20, hue: 350 });
    if (el) { el.classList.add("hit", "flash"); setTimeout(() => el.classList.remove("flash"), 130); }
    sfx.hurt(); shake(Math.min(0.65, 0.18 + dmg * 0.02));
  }
  if (run.hp <= 0) {
    if (hasRelic(run, "phoenixDown") && !run.phoenixUsed) {
      run.phoenixUsed = true;
      run.hp = Math.max(1, Math.floor(run.maxHp * 0.3));
      ui.toast("🦚 Phoenix Down! You rise from the ashes at " + run.hp + " HP.");
      sfx.power(); burstAt(p.x, p.y, { count: 60, hue: 45, speed: 460 }); ui.render();
    } else { run.hp = 0; c.over = "lose"; }
  }
  return dmg;
}
export async function gainHeat(run, c, ui, n) {
  if (c.over) return;
  c.heat += n;
  ui.render();
  while (c.heat >= HEAT_MAX && !c.over) {
    c.heat -= HEAT_MAX;
    run.stats.bursts++;
    const dmg = 10 + (hasRelic(run, "emberIdol") ? 6 : 0) + (c.powers.burstBonus ? 8 : 0);
    ui.banner("🔥 EMBER BURST 🔥");
    sfx.burst(); shake(0.75);
    const mid = { x: innerWidth / 2, y: innerHeight * 0.36 };
    burstAt(mid.x, mid.y, { count: 90, hue: 30, speed: 560, size: 5 });
    await sleep(420);
    for (const e of alive(c)) await damageEnemy(run, c, ui, e, dmg);
    drawCards(run, c, 1 + (c.powers.burstBonus ? 1 : 0));
    ui.render();
  }
}
function applyPoison(run, c, e, amount) {
  e.poison += amount + (c.powers.poisonBonus ? 2 : 0);
  sfx.poison();
  const p = centerOf(document.querySelector(`[data-enemy="${c.enemies.indexOf(e)}"]`));
  floatText(p.x, p.y - 110, "☠️ +" + (amount + (c.powers.poisonBonus ? 2 : 0)), "poison");
}

export async function playCard(run, c, ui, handIndex, targetIndex) {
  const card = c.hand[handIndex];
  if (!card || c.over) return false;
  const cost = cardCost(card);
  if (cost > c.energy) { ui.toast("Not enough Energy!"); return false; }
  const def = cardDef(card), fx = cardFx(card);
  c.energy -= cost;
  c.hand.splice(handIndex, 1);
  run.stats.cardsPlayed++;
  sfx.card(); sfx.resetCombo();
  const target = targetIndex != null ? c.enemies[targetIndex] : alive(c)[0];
  const targets = fx.aoe ? alive(c) : target && !target.dead ? [target] : [];

  if (fx.power) {
    c.powers[fx.power] = true;
    if (fx.thorns) c.thorns += fx.thorns;
    sfx.power(); ui.toast(def.icon + " " + def.name + " is in play!");
    ui.render(); await sleep(280);
  }
  if (fx.special === "catalyst") {
    for (const e of alive(c)) if (e.poison > 0) e.poison *= 2;
    sfx.poison(); ui.render(); await sleep(300);
  }
  if (fx.dmg !== undefined || fx.special === "bodySlam" || fx.special === "heatScaling") {
    let base = fx.special === "bodySlam" ? c.block
      : fx.dmg + c.str + (fx.special === "heatScaling" ? c.heat * 2 : 0);
    if (c.weak > 0) base = Math.floor(base * 0.75);
    for (let hit = 0; hit < (fx.hits || 1); hit++) {
      for (const e of targets.slice()) {
        if (e.dead) continue;
        let dmg = base;
        if (fx.special === "execution" && e.vuln > 0) dmg += 14;
        if (e.vuln > 0) dmg = Math.floor(dmg * 1.5);
        await damageEnemy(run, c, ui, e, dmg);
        if (c.over) break;
      }
      if (c.over) break;
      await sleep(190);
    }
  }
  if (!c.over) {
    for (const e of targets) {
      if (e.dead) continue;
      if (fx.poison) applyPoison(run, c, e, fx.poison);
      if (fx.vuln) e.vuln += fx.vuln;
      if (fx.weak) e.weak += fx.weak;
    }
    if (fx.block) {
      c.block += fx.block; sfx.block();
      const p = centerOf(ui.playerEl());
      floatText(p.x, p.y - 90, "🛡️ +" + fx.block, "block");
    }
    if (fx.str) c.str += fx.str;
    if (fx.heal) {
      const healed = heal(run, fx.heal); sfx.heal();
      const p = centerOf(ui.playerEl());
      floatText(p.x, p.y - 90, "+" + healed + " HP", "heal");
    }
    if (fx.gold) { gainGold(run, fx.gold); sfx.gold(); ui.toast("🪙 Stole " + fx.gold + " gold!"); }
    if (fx.energy) c.energy += fx.energy;
    if (fx.draw) drawCards(run, c, fx.draw);
    if (fx.discardDraw && c.hand.length) {
      const idx = Math.floor(run.rng.next() * c.hand.length);
      c.discard.push(c.hand.splice(idx, 1)[0]);
    }
    ui.render();
    const heatGain = (def.type === "Attack" ? 1 : 0) + (fx.heat || 0);
    if (heatGain) await gainHeat(run, c, ui, heatGain);
  }
  if (fx.exhaust || def.type === "Power") c.exhausted.push(card);
  else c.discard.push(card);
  ui.render();
  return true;
}

export async function usePotion(run, c, ui, slot) {
  const id = run.potions[slot];
  if (!id || !c || c.over) return false;
  run.potions[slot] = null;
  sfx.power();
  if (id === "firePotion") {
    const e = alive(c)[Math.floor(run.rng.next() * alive(c).length)];
    if (e) await damageEnemy(run, c, ui, e, 20);
  } else if (id === "blockPotion") { c.block += 12; sfx.block(); }
  else if (id === "energyPotion") c.energy += 2;
  else if (id === "venomPotion") for (const e of alive(c)) applyPoison(run, c, e, 8);
  else if (id === "healPotion") { heal(run, 12); sfx.heal(); }
  ui.render();
  return true;
}

export async function endTurn(run, c, ui) {
  if (c.over) return;
  sfx.endTurn();
  c.discard.push(...c.hand); c.hand = [];
  if (c.weak > 0) c.weak--;
  if (c.vuln > 0) c.vuln--;
  ui.render(); ui.banner("ENEMY TURN");
  await sleep(620);
  for (const e of c.enemies) {
    if (e.dead || c.over) continue;
    if (e.poison > 0) { // poison ticks before the foe acts, ignoring Block
      const tick = e.poison + (hasRelic(run, "snakeOil") ? 1 : 0);
      e.poison = Math.max(0, e.poison - 1);
      await damageEnemy(run, c, ui, e, tick, { ignoreBlock: true, kind: "poison" });
      await sleep(260);
      if (e.dead || c.over) continue;
    }
    e.block = 0;
    const m = e.intent;
    const el = ui.enemyEl(c.enemies.indexOf(e));
    if (el) { el.style.transform = "translateX(-26px) scale(1.05)"; setTimeout(() => el.style.transform = "", 240); }
    if (m.kind === "attack" || m.kind === "attackBlock") {
      for (let hit = 0; hit < (m.hits || 1); hit++) {
        let dmg = Math.max(0, m.dmg + e.str);
        if (e.weak > 0) dmg = Math.floor(dmg * 0.75);
        if (c.vuln > 0) dmg = Math.floor(dmg * 1.5);
        await damagePlayer(run, c, ui, dmg);
        if (c.thorns > 0 && !e.dead) await damageEnemy(run, c, ui, e, c.thorns);
        if (c.over) break;
        await sleep(300);
      }
      if (m.kind === "attackBlock" && !e.dead) e.block += m.amt;
    } else if (m.kind === "block") { e.block += m.amt; sfx.block(); }
    else if (m.kind === "buff") { e.str += m.str; sfx.power(); ui.toast(e.def.name + " gains " + m.str + " Strength!"); }
    else if (m.kind === "debuff") {
      if (m.weak) c.weak += m.weak;
      if (m.vuln) c.vuln += m.vuln;
      if (m.poison) c.poison += m.poison;
      sfx.poison();
      ui.toast(e.def.name + " afflicts you: " + intentText(e).replace(/^[^\s]+\s/, ""));
    }
    if (!e.dead) chooseIntent(run, e);
    ui.render();
    await sleep(340);
  }
  for (const e of c.enemies) { if (e.vuln > 0) e.vuln--; if (e.weak > 0) e.weak--; }
  if (c.over) { ui.render(); return; }
  // ---- new player turn ----
  c.turn++;
  c.energy = c.maxEnergy;
  c.block = hasRelic(run, "aegisCharm") ? Math.floor(c.block / 2) : 0;
  if (c.poison > 0) {
    const tick = c.poison; c.poison = Math.max(0, c.poison - 1);
    run.hp -= tick;
    const p = centerOf(ui.playerEl());
    floatText(p.x, p.y - 90, "☠️ -" + tick, "poison"); sfx.poison();
    if (run.hp <= 0) {
      run.hp = 0;
      if (hasRelic(run, "phoenixDown") && !run.phoenixUsed) {
        run.phoenixUsed = true; run.hp = Math.max(1, Math.floor(run.maxHp * 0.3));
        ui.toast("🦚 Phoenix Down! You rise from the ashes.");
      } else c.over = "lose";
    }
  }
  if (c.powers.heatPerTurn && !c.over) await gainHeat(run, c, ui, 1);
  drawCards(run, c, 5);
  ui.banner("YOUR TURN");
  ui.render();
}
