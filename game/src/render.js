// HTML builders for every Emberdeck screen. Pure string templates; main.js wires events.
import { cardCost, cardDef, cardText } from "./cards.js";
import { RELICS, POTIONS } from "./treasures.js";
import { NODE_META, availableNodes } from "./run.js";
import { HEAT_MAX, intentText } from "./combat.js";
import { foeSprite, heroSprite } from "./sprites.js";
import { isMuted } from "./audio.js";

export const esc = (s) => String(s).replace(/[&<>"]/g, (ch) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));

export function cardHtml(card, { index = null, playable = true, selected = false, dealt = false, attrs = "" } = {}) {
  const def = cardDef(card);
  const rot = index === null ? 0 : (index - 2) * 2.4;
  const lift = index === null ? 0 : Math.abs(index - 2) * 7;
  return `<div class="card ${def.rarity}${card.upgraded ? " upgraded" : ""}${playable ? "" : " unplayable"}${selected ? " selected" : ""}${dealt ? " dealt" : ""}"
    ${attrs} role="button" aria-label="${esc(def.name)}: ${esc(cardText(card).replace(/<[^>]+>/g, ""))}"
    style="transform:rotate(${rot}deg) translateY(${lift}px)">
    <div class="cost">${cardCost(card)}</div>
    <div class="cname">${esc(def.name)}${card.upgraded ? "+" : ""}</div>
    <div class="cart">${def.icon}</div>
    <div class="ctype">${def.type.toUpperCase()} · ${def.rarity.toUpperCase()}</div>
    <div class="ctext">${cardText(card)}</div>
    ${index !== null && index < 9 ? `<div class="keyhint">${index + 1}</div>` : ""}
  </div>`;
}

export function topbarHtml(run) {
  const relics = run.relics.map((id) =>
    `<div class="relic" title="${esc(RELICS[id].name)} — ${esc(RELICS[id].text)}">${RELICS[id].icon}</div>`).join("");
  const potions = run.potions.map((id, i) => id
    ? `<div class="potion" data-potion="${i}" title="${esc(POTIONS[id].name)} — ${esc(POTIONS[id].text)} (click to use in combat)">${POTIONS[id].icon}</div>`
    : `<div class="potion empty" title="Empty potion slot">🧪</div>`).join("");
  return `<div class="topbar">
    <span class="brand">🔥 EMBERDECK</span>
    <span class="stat" title="Health">❤️ ${run.hp}/${run.maxHp}</span>
    <span class="stat" title="Gold">🪙 ${run.gold}</span>
    <span class="stat" title="Act">🗼 Act ${run.act} of 2</span>
    <div class="relicbar">${relics}</div>
    <div class="relicbar">${potions}</div>
    <span class="spacer"></span>
    <button class="iconbtn" data-action="deck" title="View your deck">🃏 Deck (${run.deck.length})</button>
    <button class="iconbtn" data-action="mute" title="Mute (M)">${isMuted() ? "🔇" : "🔊"}</button>
    <button class="iconbtn" data-action="pause" title="Pause / help (Esc)">⏸️</button>
  </div>`;
}

export function mapHtml(run) {
  const open = new Set(availableNodes(run).map((n) => n.id));
  const lines = [];
  for (const row of run.map.rows) for (const node of row) {
    for (const nextId of node.next) {
      const t = run.map.byId[nextId];
      const lit = open.has(nextId) && (run.atNode === node.id || !run.atNode);
      lines.push(`<line x1="${node.x * 100}" y1="${node.y * 100}" x2="${t.x * 100}" y2="${t.y * 100}"
        stroke="${lit ? "#ff9a3d" : "rgba(220,190,160,.28)"}" stroke-width="${lit ? 0.55 : 0.32}"
        stroke-dasharray="1.6 1.1" vector-effect="non-scaling-stroke"/>`);
    }
  }
  const nodes = run.map.rows.flat().map((node) => {
    const meta = NODE_META[node.type];
    const cls = ["node", node.type, node.done ? "done" : "", run.atNode === node.id ? "here" : "",
                 open.has(node.id) ? "open" : ""].join(" ");
    return `<div class="${cls}" style="left:${node.x * 100}%;top:${node.y * 100}%"
      ${open.has(node.id) ? `data-node="${node.id}" role="button"` : ""}
      title="${meta.label}">${meta.icon}<small>${meta.label.toUpperCase()}</small></div>`;
  }).join("");
  const actName = run.act === 1 ? "Act I — The Ashen Stairs" : "Act II — The Crown Heights";
  return `<div class="mapwrap">
    <div class="maphead"><h2>${actName}</h2>
      <p>Choose a glowing path. Every step up is a step you cannot take back.</p></div>
    <div class="mapboard"><svg class="edges" viewBox="0 0 100 100" preserveAspectRatio="none">${lines.join("")}</svg>${nodes}</div>
    <div class="legend"><span>⚔️ Battle</span><span>💀 Elite (relic!)</span><span>❓ Mystery</span>
      <span>🏕️ Rest / upgrade</span><span>🛒 Shop</span><span>👑 Boss</span></div>
  </div>`;
}

function statusChips(o, isPlayer) {
  const chips = [];
  if (o.str) chips.push(`<span class="chip str" title="Strength: attacks deal +${o.str}">💪 ${o.str}</span>`);
  if (o.vuln) chips.push(`<span class="chip vuln" title="Vulnerable: takes 50% more attack damage">🎯 ${o.vuln}</span>`);
  if (o.weak) chips.push(`<span class="chip weak" title="Weak: attacks deal 25% less">🌀 ${o.weak}</span>`);
  if (o.poison) chips.push(`<span class="chip poison" title="Poison: takes ${o.poison} damage each turn, ignoring Block">☠️ ${o.poison}</span>`);
  if (isPlayer && o.thorns) chips.push(`<span class="chip thorns" title="Thorns">🌹 ${o.thorns}</span>`);
  return `<div class="statusrow">${chips.join("")}</div>`;
}
function hpBar(hp, maxHp, cls = "") {
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  return `<div class="hpbar ${cls}"><div class="fill" style="width:${pct}%"></div>
    <div class="num">❤️ ${hp} / ${maxHp}</div></div>`;
}

export function combatHtml(run, c, { selected = null, busy = false, dealt = new Set(), hint = "" } = {}) {
  const targeting = selected !== null;
  const enemies = c.enemies.map((e, i) => {
    const calm = e.intent && e.intent.kind !== "attack" && e.intent.kind !== "attackBlock";
    return `<div class="fighter enemy${e.dead ? " dead" : ""}${targeting && !e.dead ? " targetable" : ""}" data-enemy="${i}">
      ${e.dead ? "" : `<div class="intent${calm ? " calm" : ""}" title="What this foe will do next">${intentText(e)}</div>`}
      <div class="sprite">${foeSprite(e.def, e.def.boss ? 224 : e.def.elite ? 198 : 174)}</div>
      ${e.block > 0 ? `<div class="blockchip">🛡️ ${e.block}</div>` : ""}
      <div class="nameplate"><div class="nm">${esc(e.def.name)}${e.def.elite ? " 💀" : ""}${e.def.boss ? " 👑" : ""}</div>
      ${hpBar(e.hp, e.maxHp)}${statusChips(e, false)}</div>
    </div>`;
  }).join("");
  const hand = c.hand.map((card, i) => cardHtml(card, {
    index: i, playable: cardCost(card) <= c.energy && !busy,
    selected: selected === i, dealt: dealt.has(card.uid), attrs: `data-hand="${i}"`,
  })).join("");
  const heatPct = Math.min(100, (c.heat / HEAT_MAX) * 100);
  return `<div class="combat">
    <div class="turnbanner" id="banner"></div>
    <div class="arena">
      <div class="fighter" data-player="1">
        <div class="sprite">${heroSprite(188)}</div>
        ${c.block > 0 ? `<div class="blockchip">🛡️ ${c.block}</div>` : ""}
        <div class="nameplate"><div class="nm">The Ember Climber</div>
        ${hpBar(run.hp, run.maxHp, "player")}${statusChips(c, true)}</div>
      </div>
      <div class="enemies">${enemies}</div>
    </div>
    <div class="handzone">
      <div class="heatwrap">
        <span class="heatlabel">🔥 HEAT ${c.heat}/${HEAT_MAX}</span>
        <div class="heatbar${c.heat >= HEAT_MAX - 1 ? " full" : ""}"><div class="fill" style="width:${heatPct}%"></div></div>
        <span class="heatlabel" style="color:var(--ink-dim);letter-spacing:0">full Heat = Ember Burst (10 dmg to ALL, draw 1)</span>
      </div>
      <div class="handrow">
        <div class="energyorb"><div>${c.energy}/${c.maxEnergy}<small>ENERGY</small></div></div>
        <button class="pilebtn" data-action="drawpile" title="Cards left in your draw pile"><span class="big">🂠 ${c.drawPile.length}</span>DRAW</button>
        <div class="hand">${hand || `<div style="color:var(--ink-dim);font-weight:800;padding-bottom:80px">No cards in hand — end your turn.</div>`}</div>
        <button class="pilebtn" data-action="discardpile" title="Discard + exhaust piles"><span class="big">🗑️ ${c.discard.length}</span>DISCARD</button>
        <button class="endturn" data-action="endturn" ${busy || c.over ? "disabled" : ""}>End Turn ⏭️</button>
      </div>
      <div class="hintline">${hint}</div>
    </div>
  </div>`;
}
