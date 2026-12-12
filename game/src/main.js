// Emberdeck controller: screens (title → map → combat → reward/shop/rest/event →
// boss → victory), input (mouse, touch, keyboard), and wiring to the combat engine.
import { CARDS, makeCard, cardDef, needsTarget } from "./cards.js";
import { ENCOUNTERS } from "./foes.js";
import { RELICS, POTIONS, EVENTS } from "./treasures.js";
import { createRun, genMap, availableNodes, gainGold, heal, addPotion,
         randomRelic, randomPotion, rollCardId, battleRewards, shopStock, runScore } from "./run.js";
import { startCombat, playCard, endTurn, usePotion } from "./combat.js";
import { cardHtml, topbarHtml, mapHtml, combatHtml, esc } from "./render.js";
import { heroSprite } from "./sprites.js";
import { initFx, confetti, sleep } from "./fx.js";
import { sfx, setMuted, isMuted } from "./audio.js";
import { seedFromString } from "./rng.js";

const app = document.getElementById("app");
const params = new URLSearchParams(location.search);
let run = null, combat = null, combatKind = "battle";
let screen = "title";           // title map combat reward shop rest event pick actbreak over victory
let overlay = null;             // deck | pause | pile
let busy = false, selected = null, prevHandUids = new Set();
let reward = null, shop = null, event = null, pickMode = null, pileView = null;
let toastTimer = null, bannerAt = 0, bannerText = "";
let titleSeed = params.get("seed") ? seedFromString(params.get("seed"))
  : Math.floor(Math.random() * 1e9);

const ui = {
  render,
  enemyEl: (i) => document.querySelector(`[data-enemy="${i}"]`),
  playerEl: () => document.querySelector("[data-player]"),
  toast, banner,
};
function toast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg; el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
}
function banner(text) {
  bannerText = text; bannerAt = Date.now();
  const el = document.getElementById("banner");
  if (el) { el.textContent = text; el.classList.remove("show"); void el.offsetWidth; el.classList.add("show"); }
}

// ---------------------------------------------------------------- screens
function titleHtml() {
  return `<div class="screen">
    <div class="hero-figure">${heroSprite(168)}</div>
    <h1 class="title">EMBERDECK</h1>
    <p class="subtitle">A roguelike deckbuilder up a burning tower. Every Attack stokes your
      <b>Heat</b> — at full Heat your deck <b>erupts</b>: 10 damage to every foe and a fresh card.
      Build poison, block, exhaust or burst synergies across <b>two acts</b> and take the Cinder Crown.</p>
    <button class="bigbtn" data-action="begin">🔥 Begin the Climb</button>
    <div class="howto">
      <div class="tip"><span class="glyph">🃏</span><b>Play cards, read intents</b>
        Click a card (or press 1–9), then click a foe. The badge above each enemy shows exactly
        what it will do next turn. E ends your turn.</div>
      <div class="tip"><span class="glyph">🌡️</span><b>Stoke the Heat</b>
        Attacks add Heat. Fill all 6 pips and the Ember Burst fires on its own —
        chain cheap attacks to erupt twice in a turn.</div>
      <div class="tip"><span class="glyph">🗼</span><b>Choose your path</b>
        Elites drop relics, rests heal or upgrade, shops thin your deck.
        Death is permanent; the tower reshuffles every run.</div>
    </div>
    <div class="seedline">RUN SEED ${titleSeed} · SOUND ON FOR FULL CRACKLE 🔊 · M MUTES · ESC PAUSES</div>
  </div>`;
}
function rewardHtml() {
  const cards = reward.cards.map((id, i) =>
    cardHtml(makeCard(id), { attrs: `data-reward-card="${i}"` })).join("");
  return `<div class="screen"><div class="panel">
    <h2>${combatKind === "boss" ? "👑 Boss Felled!" : combatKind === "elite" ? "💀 Elite Slain!" : "⚔️ Victory!"}</h2>
    <p class="lootline">🪙 +${reward.gold} gold${reward.relic ? ` &nbsp;·&nbsp; ${RELICS[reward.relic].icon} ${esc(RELICS[reward.relic].name)}` : ""}${reward.potionNote ? ` &nbsp;·&nbsp; ${reward.potionNote}` : ""}</p>
    ${reward.relic ? `<p>${esc(RELICS[reward.relic].text)}</p>` : ""}
    <p>Choose a card to add to your deck — or skip and keep it lean.</p>
    <div class="choices">${cards}</div>
    <button class="ghostbtn" data-action="skip-reward">Skip card →</button>
  </div></div>`;
}
function shopHtml() {
  const cards = shop.cards.map((item, i) => `<div class="shopitem${item.sold ? " soldout" : ""}">
      ${cardHtml(makeCard(item.id), { attrs: `data-shop-card="${i}"` })}
      <span class="price${run.gold < item.price ? " cant" : ""}">🪙 ${item.price}</span></div>`).join("");
  const relics = shop.relics.map((item, i) => `<div class="shopitem${item.sold ? " soldout" : ""}">
      <div class="reliccard" data-shop-relic="${i}"><div class="glyph">${RELICS[item.id].icon}</div>
      <b>${esc(RELICS[item.id].name)}</b><span>${esc(RELICS[item.id].text)}</span></div>
      <span class="price${run.gold < item.price ? " cant" : ""}">🪙 ${item.price}</span></div>`).join("");
  const potion = shop.potion.sold ? "" : `<div class="shopitem">
      <div class="reliccard" data-shop-potion="1"><div class="glyph">${POTIONS[shop.potion.id].icon}</div>
      <b>${esc(POTIONS[shop.potion.id].name)}</b><span>${esc(POTIONS[shop.potion.id].text)}</span></div>
      <span class="price${run.gold < shop.potion.price ? " cant" : ""}">🪙 ${shop.potion.price}</span></div>`;
  return `<div class="screen"><div class="panel" style="max-width:min(1080px,97vw)">
    <h2>🛒 The Ember Merchant</h2>
    <p>“Cards, relics, tonics — and I buy back your regrets.” You have <b>🪙 ${run.gold}</b>.</p>
    <div class="shopgrid">${cards}${relics}${potion}</div>
    <div>
      <button class="ghostbtn" data-action="shop-remove" ${shop.removed ? "disabled style='opacity:.4'" : ""}>
        🗑️ Remove a card from your deck — 🪙 ${shop.removePrice}</button>
      <button class="bigbtn" data-action="leave-shop" style="margin-left:14px">Leave →</button>
    </div>
  </div></div>`;
}
function restHtml() {
  const healAmt = Math.floor(run.maxHp * 0.3);
  return `<div class="screen"><div class="panel">
    <div class="eventart">🏕️</div>
    <h2>A Quiet Landing</h2>
    <p>The fire here is banked and kind. Rest, or hammer one card into something sharper.</p>
    <button class="choicebtn" data-action="rest-heal">😴 Rest<small>Heal ${healAmt} HP (30% of max). You are at ${run.hp}/${run.maxHp}.</small></button>
    <button class="choicebtn" data-action="rest-upgrade">🔨 Smith<small>Upgrade a card in your deck, permanently.</small></button>
  </div></div>`;
}
function eventHtml() {
  const choices = event.choices.map((ch, i) => {
    const cant = ch.cost && run.gold < ch.cost;
    return `<button class="choicebtn" data-event-choice="${i}" ${cant ? "disabled style='opacity:.45'" : ""}>
      ${esc(ch.label)}${cant ? " (not enough gold)" : ""}<small>${esc(ch.sub)}</small></button>`;
  }).join("");
  return `<div class="screen"><div class="panel">
    <div class="eventart">${event.icon}</div>
    <h2>${esc(event.title)}</h2><p>${esc(event.body)}</p>${choices}
  </div></div>`;
}
function pickHtml() {
  const title = pickMode.kind === "upgrade" ? "🔨 Choose a card to upgrade" : "🗑️ Choose a card to remove";
  const cards = run.deck.map((card, i) => {
    const dis = pickMode.kind === "upgrade" && card.upgraded;
    return `<div style="${dis ? "opacity:.35;pointer-events:none" : ""}">${cardHtml(card, { attrs: `data-pick="${i}"` })}</div>`;
  }).join("");
  return `<div class="screen"><div class="panel" style="max-width:min(1080px,97vw)">
    <h2>${title}</h2><div class="deckgrid">${cards}</div>
    <button class="ghostbtn" data-action="pick-cancel">← Back</button>
  </div></div>`;
}
function actBreakHtml() {
  return `<div class="screen"><div class="panel">
    <div class="eventart">👑</div>
    <h2>The Kiln King Crumbles</h2>
    <p>Act I is yours. The tower breathes in, and the stairs above glow hotter.
       You recover <b>${Math.floor(run.maxHp * 0.3)} HP</b> on the landing.</p>
    <p class="lootline">🗼 Act II — The Crown Heights</p>
    <button class="bigbtn" data-action="act2">Climb On 🔥</button>
  </div></div>`;
}
function endHtml(victory) {
  const s = run.stats;
  return `<div class="screen"><div class="panel">
    <div class="eventart">${victory ? "👑" : "💀"}</div>
    <h2 class="${victory ? "victory-title" : ""}" style="font-size:48px">${victory ? "THE CINDER CROWN IS YOURS" : "THE TOWER KEEPS YOU"}</h2>
    <p>${victory
      ? "The Vessel of the First Flame gutters out. Below, the whole tower exhales — and every ember in it knows your name."
      : "Your deck scatters into ash on the stairs. Somewhere above, the Crown waits for the next climber."}</p>
    <div class="summary">
      <span>🏆 Score</span><b>${runScore(run, victory)}</b>
      <span>🗼 Floors climbed</span><b>${s.floors}</b>
      <span>⚔️ Foes felled</span><b>${s.kills} (${s.elites} elites)</b>
      <span>🔥 Ember Bursts</span><b>${s.bursts}</b>
      <span>🃏 Cards played</span><b>${s.cardsPlayed}</b>
      <span>🪙 Gold earned</span><b>${s.goldEarned}</b>
      <span>🎴 Final deck</span><b>${run.deck.length} cards · ${run.relics.length} relics</b>
      <span>🌱 Run seed</span><b>${run.seed}</b>
    </div>
    <button class="bigbtn" data-action="again">🔥 Climb Again</button>
    <button class="ghostbtn" data-action="to-title" style="margin-left:12px">Title</button>
  </div></div>`;
}
function overlayHtml() {
  if (!overlay) return "";
  if (overlay === "deck") {
    const cards = run.deck.map((card) => cardHtml(card)).join("");
    return `<div class="overlay"><div class="panel" style="max-width:min(1080px,97vw)">
      <h2>🃏 Your Deck (${run.deck.length})</h2><div class="deckgrid">${cards}</div>
      <button class="bigbtn" data-action="close-overlay">Close</button></div></div>`;
  }
  if (overlay === "pile") {
    const names = pileView.cards.map((card) =>
      `<div>${cardDef(card).icon} ${esc(cardDef(card).name)}${card.upgraded ? "+" : ""}</div>`).join("")
      || "<div>(empty)</div>";
    return `<div class="overlay"><div class="panel"><h2>${pileView.title}</h2>
      <div style="text-align:left;font-size:18px;line-height:1.7;max-height:50vh;overflow:auto">${names}</div>
      <button class="bigbtn" data-action="close-overlay">Close</button></div></div>`;
  }
  return `<div class="overlay"><div class="panel">
    <h2>⏸️ Paused</h2>
    <p style="text-align:left">🃏 Click a card or press <b>1–9</b>, then click a foe to aim it.<br>
    ⏭️ <b>E</b> or Enter ends your turn. <b>Esc</b> cancels targeting / pauses. <b>M</b> mutes. <b>D</b> shows your deck.<br>
    🔥 Attacks stoke <b>Heat</b>; at 6 it erupts for 10 damage to ALL foes and draws a card.<br>
    🎯 Vulnerable foes take +50% attack damage. 🌀 Weak foes deal −25%. ☠️ Poison ignores Block.</p>
    <button class="bigbtn" data-action="close-overlay">▶️ Resume</button>
    <button class="ghostbtn" data-action="again" style="margin-left:12px">↻ Abandon &amp; restart</button>
  </div></div>`;
}
function combatHint() {
  if (busy) return "…";
  if (selected !== null) return "🎯 Now click a foe to strike — or press <b>Esc</b> to cancel.";
  if (combat && combat.turn === 1 && run.stats.floors <= 1)
    return "👆 Click a card to play it. Attacks stoke <b>Heat</b> — fill it for an Ember Burst! Then <b>End Turn</b>.";
  return "Keys <b>1–9</b> play cards · <b>E</b> ends turn · intent badges show each foe's next move.";
}

function render() {
  let html = "";
  if (screen === "title") html = titleHtml();
  else {
    html = topbarHtml(run);
    if (screen === "map") html += mapHtml(run);
    else if (screen === "combat") {
      const dealt = new Set(combat.hand.filter((cd) => !prevHandUids.has(cd.uid)).map((cd) => cd.uid));
      html += combatHtml(run, combat, { selected, busy, dealt, hint: combatHint() });
      prevHandUids = new Set(combat.hand.map((cd) => cd.uid));
    }
    else if (screen === "reward") html += rewardHtml();
    else if (screen === "shop") html += shopHtml();
    else if (screen === "rest") html += restHtml();
    else if (screen === "event") html += eventHtml();
    else if (screen === "pick") html += pickHtml();
    else if (screen === "actbreak") html += actBreakHtml();
    else if (screen === "over") html += endHtml(false);
    else if (screen === "victory") html += endHtml(true);
  }
  app.innerHTML = html + overlayHtml();
  if (Date.now() - bannerAt < 1100) { // keep a fresh banner across re-renders
    const el = document.getElementById("banner");
    if (el) { el.textContent = bannerText; el.classList.add("show"); }
  }
}

// ---------------------------------------------------------------- flow
function beginRun(seed = titleSeed, quiet = false) {
  run = createRun(seed);
  combat = null; selected = null; busy = false; overlay = null;
  screen = "map";
  if (!quiet) sfx.power();
  render();
  if (!quiet) toast("🗼 Act I — choose your first path up the Ashen Stairs.");
}
function enterNode(node) {
  run.atNode = node.id; node.done = true; run.stats.floors++;
  sfx.click();
  if (node.type === "battle" || node.type === "elite" || node.type === "boss") {
    combatKind = node.type;
    if (node.type === "elite") run.stats.elites++;
    const foeIds = run.rng.pick(ENCOUNTERS[run.act][node.type]);
    combat = startCombat(run, foeIds);
    selected = null; prevHandUids = new Set();
    screen = "combat"; render();
    banner(node.type === "boss" ? "👑 BOSS" : node.type === "elite" ? "💀 ELITE" : "⚔️ BATTLE");
  } else if (node.type === "shop") { shop = shopStock(run); screen = "shop"; render(); }
  else if (node.type === "rest") { screen = "rest"; render(); }
  else { event = run.rng.pick(EVENTS); screen = "event"; render(); }
}
async function afterCombat() {
  await sleep(750);
  if (combat.over === "lose") {
    screen = "over"; sfx.defeat(); render(); return;
  }
  sfx.victory();
  reward = battleRewards(run, combatKind);
  gainGold(run, reward.gold);
  if (reward.relic) run.relics.push(reward.relic);
  reward.potionNote = null;
  if (reward.potion) {
    reward.potionNote = addPotion(run, reward.potion)
      ? `${POTIONS[reward.potion].icon} ${POTIONS[reward.potion].name}` : "🧪 Potion slots full";
  }
  screen = "reward"; render();
}
function finishReward() {
  reward = null;
  if (combatKind === "boss" && run.act === 2) {
    screen = "victory"; sfx.victory(); confetti(); render(); return;
  }
  if (combatKind === "boss" && run.act === 1) { screen = "actbreak"; render(); return; }
  screen = "map"; render();
}
async function tryPlayCard(index, targetIndex = null) {
  if (busy || screen !== "combat" || !combat || combat.over) return;
  const card = combat.hand[index];
  if (!card) return;
  const aliveCount = combat.enemies.filter((e) => !e.dead).length;
  if (needsTarget(card) && targetIndex === null && aliveCount > 1) {
    selected = selected === index ? null : index;
    sfx.click(); render(); return;
  }
  if (targetIndex === null) {
    const first = combat.enemies.findIndex((e) => !e.dead);
    targetIndex = first === -1 ? null : first;
  }
  selected = null; busy = true;
  const el = document.querySelector(`[data-hand="${index}"]`);
  if (el) el.classList.add("played");
  await sleep(240);
  const played = await playCard(run, combat, ui, index, targetIndex);
  busy = false; render();
  if (played && combat.over) afterCombat();
}
async function doEndTurn() {
  if (busy || screen !== "combat" || !combat || combat.over) return;
  selected = null; busy = true; render();
  await endTurn(run, combat, ui);
  busy = false; render();
  if (combat.over) afterCombat();
}
function openPick(kind, returnScreen, onDone) {
  pickMode = { kind, returnScreen, onDone };
  screen = "pick"; render();
}
function resolveEvent(choice) {
  if (choice.cost) run.gold -= choice.cost;
  const backToMap = () => { event = null; screen = "map"; render(); };
  switch (choice.do) {
    case "leave": toast("You move on, embers undisturbed."); backToMap(); break;
    case "shrineUpgrade": {
      const cands = run.deck.filter((c) => !c.upgraded);
      if (cands.length) { const c = run.rng.pick(cands); c.upgraded = true;
        toast(`🔥 The shrine upgrades ${cardDef(c).name}!`); }
      sfx.power(); backToMap(); break; }
    case "shrineRelic": {
      run.hp = Math.max(1, run.hp - 8);
      const id = randomRelic(run);
      if (id) { run.relics.push(id); toast(`${RELICS[id].icon} Gained ${RELICS[id].name}! (-8 HP)`); }
      sfx.power(); backToMap(); break; }
    case "gamble":
      if (run.rng.chance(0.5)) { gainGold(run, 130); toast("🎲 The ash laughs — you win 130 gold!"); sfx.gold(); }
      else { toast("🎲 The ash keeps your 50 gold. It always wins eventually."); sfx.death(); }
      backToMap(); break;
    case "tradeCard": case "tradeCard45": {
      const gold = choice.do === "tradeCard" ? 60 : 45;
      if (run.deck.length > 5) {
        const [gone] = run.deck.splice(Math.floor(run.rng.next() * run.deck.length), 1);
        gainGold(run, gold); toast(`Traded ${cardDef(gone).name} for ${gold} gold.`); sfx.gold();
      } else toast("Your deck is too thin to trade from.");
      backToMap(); break; }
    case "wellDrink": {
      const healed = heal(run, Math.floor(run.maxHp * 0.25));
      const id = rollCardId(run, "battle");
      run.deck.push(makeCard(id));
      toast(`💧 Healed ${healed} HP and learned ${CARDS[id].name}.`); sfx.heal(); backToMap(); break; }
    case "wellUpgrade": case "forgeUpgrade": {
      if (choice.do === "forgeUpgrade") run.hp = Math.max(1, run.hp - 6);
      event = null;
      openPick("upgrade", "map", backToMap); break; }
    case "forgeMaxHp":
      run.maxHp += 4; heal(run, 4); toast("⚒️ +4 max HP. The tongs are yours."); sfx.power(); backToMap(); break;
    case "ghostBundle": {
      const id = randomRelic(run);
      if (id) run.relics.push(id);
      const pot = randomPotion(run);
      const got = addPotion(run, pot);
      toast(`👻 Bundle: ${id ? RELICS[id].name : "no relic left"}${got ? " + " + POTIONS[pot].name : ""}.`);
      sfx.power(); backToMap(); break; }
    case "statueCard": {
      run.hp = Math.max(1, run.hp - 5);
      const rares = Object.keys(CARDS).filter((id) => CARDS[id].rarity === "rare");
      const id = run.rng.pick(rares);
      run.deck.push(makeCard(id));
      toast(`🗽 Took ${CARDS[id].name} from the statue's hand. (-5 HP)`); sfx.power(); backToMap(); break; }
    case "statueHeal": heal(run, 12); toast("🙏 Healed 12 HP."); sfx.heal(); backToMap(); break;
    default: backToMap();
  }
}

// ---------------------------------------------------------------- input
app.addEventListener("click", async (ev) => {
  const t = ev.target.closest("[data-action],[data-node],[data-hand],[data-enemy],[data-reward-card]," +
    "[data-shop-card],[data-shop-relic],[data-shop-potion],[data-event-choice],[data-pick],[data-potion]");
  if (!t) return;
  const d = t.dataset;
  if (d.node) {
    const node = availableNodes(run).find((n) => n.id === d.node);
    if (node && !busy) enterNode(node);
    return;
  }
  if (d.hand !== undefined) { tryPlayCard(Number(d.hand)); return; }
  if (d.enemy !== undefined) {
    if (selected !== null) tryPlayCard(selected, Number(d.enemy));
    return;
  }
  if (d.rewardCard !== undefined) {
    const id = reward.cards[Number(d.rewardCard)];
    run.deck.push(makeCard(id));
    toast(`🃏 Added ${CARDS[id].name} to your deck.`);
    sfx.card(); finishReward(); return;
  }
  if (d.shopCard !== undefined) {
    const item = shop.cards[Number(d.shopCard)];
    if (!item.sold && run.gold >= item.price) {
      run.gold -= item.price; item.sold = true;
      run.deck.push(makeCard(item.id)); sfx.gold();
      toast(`🃏 Bought ${CARDS[item.id].name}.`);
    } else if (!item.sold) toast("Not enough gold!");
    render(); return;
  }
  if (d.shopRelic !== undefined) {
    const item = shop.relics[Number(d.shopRelic)];
    if (!item.sold && run.gold >= item.price) {
      run.gold -= item.price; item.sold = true;
      run.relics.push(item.id); sfx.power();
      toast(`${RELICS[item.id].icon} ${RELICS[item.id].name} is yours!`);
    } else if (!item.sold) toast("Not enough gold!");
    render(); return;
  }
  if (d.shopPotion !== undefined) {
    const item = shop.potion;
    if (!item.sold && run.gold >= item.price) {
      if (addPotion(run, item.id)) {
        run.gold -= item.price; item.sold = true; sfx.gold();
        toast(`${POTIONS[item.id].icon} Bought ${POTIONS[item.id].name}.`);
      } else toast("Potion slots are full!");
    } else if (!item.sold) toast("Not enough gold!");
    render(); return;
  }
  if (d.eventChoice !== undefined) { resolveEvent(event.choices[Number(d.eventChoice)]); return; }
  if (d.pick !== undefined) {
    const card = run.deck[Number(d.pick)];
    if (pickMode.kind === "upgrade") {
      card.upgraded = true; sfx.power();
      toast(`🔨 Upgraded ${cardDef(card).name}+!`);
    } else {
      run.deck.splice(Number(d.pick), 1); sfx.card();
      toast(`🗑️ Removed ${cardDef(card).name} from your deck.`);
    }
    const done = pickMode.onDone; pickMode = null;
    done(); return;
  }
  if (d.potion !== undefined) {
    const slot = Number(d.potion);
    if (screen === "combat" && combat && !busy) {
      busy = true; render();
      await usePotion(run, combat, ui, slot);
      busy = false; render();
      if (combat.over) afterCombat();
    } else if (run.potions[slot] === "healPotion") {
      run.potions[slot] = null; heal(run, 12); sfx.heal(); render();
    } else toast("🧪 Potions are for combat — click one during a fight.");
    return;
  }
  switch (d.action) {
    case "begin": beginRun(); break;
    case "again":
      titleSeed = Math.floor(Math.random() * 1e9); overlay = null; beginRun(titleSeed); break;
    case "to-title": screen = "title"; overlay = null; render(); break;
    case "endturn": doEndTurn(); break;
    case "skip-reward": finishReward(); break;
    case "leave-shop": shop = null; screen = "map"; sfx.click(); render(); break;
    case "shop-remove":
      if (shop.removed) break;
      if (run.gold < shop.removePrice) { toast("Not enough gold!"); break; }
      if (run.deck.length <= 5) { toast("Your deck is too thin already."); break; }
      run.gold -= shop.removePrice; shop.removed = true;
      openPick("remove", "shop", () => { screen = "shop"; render(); });
      break;
    case "rest-heal": {
      const healed = heal(run, Math.floor(run.maxHp * 0.3));
      toast(`😴 Rested. Healed ${healed} HP.`); sfx.heal();
      screen = "map"; render(); break; }
    case "rest-upgrade": openPick("upgrade", "map", () => { screen = "map"; render(); }); break;
    case "act2":
      run.act = 2; heal(run, Math.floor(run.maxHp * 0.3));
      run.map = genMap(run.rng, 2); run.atNode = null;
      screen = "map"; sfx.power(); render();
      toast("🗼 Act II — the Crown Heights. The Vessel of the First Flame waits above.");
      break;
    case "deck": overlay = "deck"; sfx.click(); render(); break;
    case "drawpile":
      pileView = { title: "🂠 Draw Pile (shuffled order hidden)",
        cards: combat.drawPile.slice().sort((a, b) => cardDef(a).name.localeCompare(cardDef(b).name)) };
      overlay = "pile"; render(); break;
    case "discardpile":
      pileView = { title: "🗑️ Discard + Exhaust",
        cards: combat.discard.concat(combat.exhausted) };
      overlay = "pile"; render(); break;
    case "pause": overlay = "pause"; render(); break;
    case "close-overlay": overlay = null; render(); break;
    case "mute": setMuted(!isMuted()); render(); if (!isMuted()) sfx.click(); break;
    case "pick-cancel": {
      const back = pickMode.returnScreen; pickMode = null;
      screen = back === "shop" ? "shop" : "map"; render(); break; }
  }
});
addEventListener("keydown", (ev) => {
  const key = ev.key.toLowerCase();
  if (key === "m") { setMuted(!isMuted()); render(); return; }
  if (key === "escape") {
    if (overlay) { overlay = null; render(); }
    else if (selected !== null) { selected = null; render(); }
    else if (screen !== "title") { overlay = "pause"; render(); }
    return;
  }
  if (overlay) return;
  if (key === "d" && run) { overlay = "deck"; render(); return; }
  if (screen === "title" && (key === "enter" || key === " ")) { beginRun(); return; }
  if (screen !== "combat") return;
  if (/^[1-9]$/.test(key)) tryPlayCard(Number(key) - 1);
  else if (key === "e" || key === "enter") doEndTurn();
});

// ---------------------------------------------------------------- boot / staged shots
initFx();
const shot = params.get("shot");
if (shot === "cover" || shot === "combat") {
  beginRun(20261212, true);
  run.act = 1; run.hp = 64; run.gold = 143;
  run.relics.push("emberIdol", "whetstone");
  run.potions = ["firePotion", "venomPotion"];
  run.deck.push(makeCard("flurry"), makeCard("inferno"), makeCard("toxicCloud"));
  combatKind = "elite";
  combat = startCombat(run, ["pyreAcolyte", "slagHound", "venomSkitter"]);
  combat.heat = 4; combat.block = 9; combat.str = 1;
  combat.enemies[0].poison = 6; combat.enemies[1].vuln = 2; combat.enemies[1].hp -= 14;
  combat.hand = [makeCard("flurry"), makeCard("venomBlade", true), makeCard("inferno"),
                 makeCard("bulwark"), makeCard("kindle", true)];
  prevHandUids = new Set(combat.hand.map((c) => c.uid));
  screen = "combat"; render();
} else if (shot === "map") {
  beginRun(20261212, true);
  run.gold = 121; run.hp = 71;
  const rows = run.map.rows;
  rows[0][0].done = true; rows[1][1].done = true; rows[2][0].done = true;
  run.atNode = rows[2][0].id; run.stats.floors = 3;
  run.relics.push("luckyClover"); run.potions = ["healPotion", null];
  screen = "map"; render();
} else if (shot === "reward") {
  beginRun(20261212, true);
  combatKind = "elite";
  reward = { gold: 68, cards: ["inferno", "thornmail", "adrenaline"],
             relic: "emberIdol", potionNote: "🧨 Fire Potion" };
  run.relics.push("emberIdol"); run.gold += 68;
  screen = "reward"; render();
} else {
  render();
}
// Small read-only hook for automated play-testing.
window.__emberdeck = {
  state: () => ({ screen, overlay, busy,
    hp: run?.hp, maxHp: run?.maxHp, gold: run?.gold, act: run?.act,
    deck: run?.deck.length, relics: run?.relics.length,
    hand: combat?.hand.map((c) => c.id), energy: combat?.energy, heat: combat?.heat,
    enemies: combat?.enemies.map((e) => ({ name: e.def.name, hp: e.hp, dead: e.dead })),
    over: combat?.over, floors: run?.stats.floors, kills: run?.stats.kills }),
  begin: (seed) => beginRun(seed ?? 12345),
};
