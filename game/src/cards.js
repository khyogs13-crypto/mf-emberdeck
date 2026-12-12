// Card pool for Emberdeck. Effects are plain data; combat.js interprets them.
// fx keys: dmg hits aoe block draw energy poison vuln weak str heal heat exhaust
//          discardDraw thorns maxhp gold burstBonus, plus `special` for one-off rules.
// `up` overrides fx values when the card is upgraded at a rest site or by an event.
export const CARDS = {
  // ---- starter deck ----
  strike:  {name:"Ember Strike", cost:1, type:"Attack", rarity:"starter", icon:"🗡️",
    text:"Deal <b>6</b> damage.", fx:{dmg:6}, up:{dmg:9}, upText:"Deal <b>9</b> damage."},
  defend:  {name:"Ashen Guard", cost:1, type:"Skill", rarity:"starter", icon:"🛡️",
    text:"Gain <b>5</b> Block.", fx:{block:5}, up:{block:8}, upText:"Gain <b>8</b> Block."},
  kindle:  {name:"Kindle", cost:0, type:"Skill", rarity:"starter", icon:"🔥",
    text:"Gain <b>2 Heat</b>. Draw <b>1</b> card.", fx:{heat:2,draw:1},
    up:{heat:3,draw:1}, upText:"Gain <b>3 Heat</b>. Draw <b>1</b> card."},

  // ---- common ----
  jab:     {name:"Quick Jab", cost:0, type:"Attack", rarity:"common", icon:"👊",
    text:"Deal <b>4</b> damage.", fx:{dmg:4}, up:{dmg:6}, upText:"Deal <b>6</b> damage."},
  heavyswing:{name:"Heavy Swing", cost:2, type:"Attack", rarity:"common", icon:"🪓",
    text:"Deal <b>14</b> damage.", fx:{dmg:14}, up:{dmg:19}, upText:"Deal <b>19</b> damage."},
  emberToss:{name:"Ember Toss", cost:1, type:"Attack", rarity:"common", icon:"☄️",
    text:"Deal <b>7</b> damage. Gain <b>1</b> extra Heat.", fx:{dmg:7,heat:1},
    up:{dmg:10,heat:1}, upText:"Deal <b>10</b> damage. Gain <b>1</b> extra Heat."},
  venomDart:{name:"Venom Dart", cost:1, type:"Attack", rarity:"common", icon:"🎯",
    text:"Deal <b>3</b> damage. Apply <b>4 Poison</b>.", fx:{dmg:3,poison:4},
    up:{dmg:5,poison:6}, upText:"Deal <b>5</b> damage. Apply <b>6 Poison</b>."},
  shove:   {name:"Shove", cost:1, type:"Attack", rarity:"common", icon:"💨",
    text:"Deal <b>5</b> damage. Apply <b>1 Vulnerable</b>.", fx:{dmg:5,vuln:1},
    up:{dmg:7,vuln:2}, upText:"Deal <b>7</b> damage. Apply <b>2 Vulnerable</b>."},
  trip:    {name:"Tripwire", cost:1, type:"Skill", rarity:"common", icon:"🪢",
    text:"Apply <b>2 Weak</b>. Gain <b>4</b> Block.", fx:{weak:2,block:4,target:true},
    up:{weak:3,block:6}, upText:"Apply <b>3 Weak</b>. Gain <b>6</b> Block."},
  sweep:   {name:"Cinder Sweep", cost:1, type:"Attack", rarity:"common", icon:"🌪️",
    text:"Deal <b>5</b> damage to <b>ALL</b> enemies.", fx:{dmg:5,aoe:true},
    up:{dmg:8}, upText:"Deal <b>8</b> damage to <b>ALL</b> enemies."},
  ironskin:{name:"Iron Skin", cost:1, type:"Skill", rarity:"common", icon:"🧱",
    text:"Gain <b>9</b> Block. Exhaust.", fx:{block:9,exhaust:true},
    up:{block:13}, upText:"Gain <b>13</b> Block. Exhaust."},
  focus:   {name:"Focus", cost:1, type:"Skill", rarity:"common", icon:"🧭",
    text:"Draw <b>2</b> cards. Discard <b>1</b> at random.", fx:{draw:2,discardDraw:1},
    up:{draw:3,discardDraw:1}, upText:"Draw <b>3</b> cards. Discard <b>1</b> at random."},
  venomBlade:{name:"Venom Blade", cost:1, type:"Attack", rarity:"common", icon:"🐍",
    text:"Deal <b>6</b> damage. Apply <b>3 Poison</b>.", fx:{dmg:6,poison:3},
    up:{dmg:8,poison:5}, upText:"Deal <b>8</b> damage. Apply <b>5 Poison</b>."},
  secondWind:{name:"Second Wind", cost:1, type:"Skill", rarity:"common", icon:"🍃",
    text:"Heal <b>4</b> HP. Gain <b>4</b> Block.", fx:{heal:4,block:4},
    up:{heal:7,block:6}, upText:"Heal <b>7</b> HP. Gain <b>6</b> Block."},
  pickpocket:{name:"Pickpocket", cost:0, type:"Attack", rarity:"common", icon:"🪙",
    text:"Deal <b>3</b> damage. Steal <b>8</b> gold.", fx:{dmg:3,gold:8},
    up:{dmg:5,gold:14}, upText:"Deal <b>5</b> damage. Steal <b>14</b> gold."},

  // ---- uncommon ----
  flurry:  {name:"Flurry", cost:2, type:"Attack", rarity:"uncommon", icon:"⚔️",
    text:"Deal <b>4</b> damage <b>3</b> times.", fx:{dmg:4,hits:3},
    up:{dmg:5,hits:3}, upText:"Deal <b>5</b> damage <b>3</b> times."},
  bulwark: {name:"Bulwark", cost:2, type:"Skill", rarity:"uncommon", icon:"🏰",
    text:"Gain <b>14</b> Block.", fx:{block:14}, up:{block:19}, upText:"Gain <b>19</b> Block."},
  toxicCloud:{name:"Toxic Cloud", cost:2, type:"Skill", rarity:"uncommon", icon:"☠️",
    text:"Apply <b>5 Poison</b> to <b>ALL</b> enemies.", fx:{poison:5,aoe:true},
    up:{poison:8}, upText:"Apply <b>8 Poison</b> to <b>ALL</b> enemies."},
  trance:  {name:"Battle Trance", cost:0, type:"Skill", rarity:"uncommon", icon:"👁️",
    text:"Draw <b>3</b> cards. Exhaust.", fx:{draw:3,exhaust:true},
    up:{draw:4}, upText:"Draw <b>4</b> cards. Exhaust."},
  adrenaline:{name:"Adrenaline", cost:0, type:"Skill", rarity:"uncommon", icon:"⚡",
    text:"Gain <b>2</b> Energy. Exhaust.", fx:{energy:2,exhaust:true},
    up:{energy:2,draw:1}, upText:"Gain <b>2</b> Energy. Draw <b>1</b>. Exhaust."},
  uppercut:{name:"Uppercut", cost:2, type:"Attack", rarity:"uncommon", icon:"🥊",
    text:"Deal <b>12</b> damage. Apply <b>2 Vulnerable</b> and <b>1 Weak</b>.",
    fx:{dmg:12,vuln:2,weak:1}, up:{dmg:15,vuln:3,weak:2},
    upText:"Deal <b>15</b> damage. Apply <b>3 Vulnerable</b> and <b>2 Weak</b>."},
  siphon:  {name:"Siphon", cost:1, type:"Attack", rarity:"uncommon", icon:"🩸",
    text:"Deal <b>8</b> damage. Heal <b>4</b> HP.", fx:{dmg:8,heal:4},
    up:{dmg:11,heal:6}, upText:"Deal <b>11</b> damage. Heal <b>6</b> HP."},
  mirrorGuard:{name:"Mirror Guard", cost:1, type:"Skill", rarity:"uncommon", icon:"🪞",
    text:"Gain <b>6</b> Block. Draw <b>1</b> card.", fx:{block:6,draw:1},
    up:{block:9,draw:1}, upText:"Gain <b>9</b> Block. Draw <b>1</b> card."},
  emberAura:{name:"Ember Aura", cost:1, type:"Power", rarity:"uncommon", icon:"🌋",
    text:"<b>Power:</b> at the start of your turn, gain <b>1 Heat</b>.", fx:{power:"heatPerTurn"},
    up:{cost:0}, upText:"<b>Power:</b> at the start of your turn, gain <b>1 Heat</b>."},
  thornmail:{name:"Thornmail", cost:1, type:"Power", rarity:"uncommon", icon:"🌹",
    text:"<b>Power:</b> gain <b>3 Thorns</b> — attackers take 3 damage.", fx:{power:"thorns",thorns:3},
    up:{thorns:5}, upText:"<b>Power:</b> gain <b>5 Thorns</b> — attackers take 5 damage."},
  venomMastery:{name:"Venom Mastery", cost:1, type:"Power", rarity:"uncommon", icon:"🧪",
    text:"<b>Power:</b> your Poison applies <b>+2</b> more.", fx:{power:"poisonBonus"},
    up:{cost:0}, upText:"<b>Power:</b> your Poison applies <b>+2</b> more."},
  bodySlam:{name:"Body Slam", cost:1, type:"Attack", rarity:"uncommon", icon:"💥",
    text:"Deal damage equal to your <b>Block</b>.", fx:{special:"bodySlam"},
    up:{cost:0}, upText:"Deal damage equal to your <b>Block</b>."},
  heatWave:{name:"Heat Wave", cost:1, type:"Attack", rarity:"uncommon", icon:"♨️",
    text:"Deal <b>4</b> damage plus <b>2</b> per Heat you have.", fx:{dmg:4,special:"heatScaling"},
    up:{dmg:6}, upText:"Deal <b>6</b> damage plus <b>2</b> per Heat you have."},

  // ---- rare ----
  inferno: {name:"Inferno", cost:3, type:"Attack", rarity:"rare", icon:"🌟",
    text:"Deal <b>18</b> damage to <b>ALL</b> enemies. Gain <b>2 Heat</b>.",
    fx:{dmg:18,aoe:true,heat:2}, up:{dmg:24}, upText:"Deal <b>24</b> damage to <b>ALL</b> enemies. Gain <b>2 Heat</b>."},
  execution:{name:"Execution", cost:2, type:"Attack", rarity:"rare", icon:"🪓",
    text:"Deal <b>20</b> damage. If the target is Vulnerable, deal <b>14</b> more.",
    fx:{dmg:20,special:"execution"}, up:{dmg:26},
    upText:"Deal <b>26</b> damage. If the target is Vulnerable, deal <b>14</b> more."},
  phoenix: {name:"Phoenix Feather", cost:1, type:"Skill", rarity:"rare", icon:"🪶",
    text:"Heal <b>14</b> HP. Gain <b>3 Heat</b>. Exhaust.", fx:{heal:14,heat:3,exhaust:true},
    up:{heal:20,heat:3}, upText:"Heal <b>20</b> HP. Gain <b>3 Heat</b>. Exhaust."},
  catalyst:{name:"Catalyst", cost:1, type:"Skill", rarity:"rare", icon:"⚗️",
    text:"<b>Double</b> every enemy's Poison. Exhaust.", fx:{special:"catalyst",exhaust:true},
    up:{cost:0}, upText:"<b>Double</b> every enemy's Poison. Exhaust."},
  juggernaut:{name:"Juggernaut", cost:2, type:"Skill", rarity:"rare", icon:"🦏",
    text:"Gain <b>16</b> Block and <b>2 Strength</b>.", fx:{block:16,str:2},
    up:{block:20,str:3}, upText:"Gain <b>20</b> Block and <b>3 Strength</b>."},
  timeSpiral:{name:"Time Spiral", cost:2, type:"Skill", rarity:"rare", icon:"🌀",
    text:"Draw <b>5</b> cards. Gain <b>2</b> Energy. Exhaust.", fx:{draw:5,energy:2,exhaust:true},
    up:{cost:1}, upText:"Draw <b>5</b> cards. Gain <b>2</b> Energy. Exhaust."},
  furnaceHeart:{name:"Furnace Heart", cost:2, type:"Power", rarity:"rare", icon:"❤️‍🔥",
    text:"<b>Power:</b> your Ember Bursts deal <b>+8</b> damage and draw <b>1</b> extra card.",
    fx:{power:"burstBonus"}, up:{cost:1},
    upText:"<b>Power:</b> your Ember Bursts deal <b>+8</b> damage and draw <b>1</b> extra card."},
  wildfire:{name:"Wildfire", cost:2, type:"Attack", rarity:"rare", icon:"🔆",
    text:"Deal <b>9</b> damage to <b>ALL</b> enemies. Apply <b>2 Vulnerable</b> to all.",
    fx:{dmg:9,aoe:true,vuln:2}, up:{dmg:12,vuln:3},
    upText:"Deal <b>12</b> damage to <b>ALL</b> enemies. Apply <b>3 Vulnerable</b> to all."},
};

export const STARTER_DECK = [
  "strike","strike","strike","strike","strike",
  "defend","defend","defend","defend","kindle",
];
export const POOL = Object.keys(CARDS).filter((id) => CARDS[id].rarity !== "starter");

// One physical copy of a card in a deck/hand. uid keeps copies distinct.
let nextUid = 1;
export function makeCard(id, upgraded = false) {
  return { uid: nextUid++, id, upgraded };
}
export function cardDef(card) { return CARDS[card.id]; }
export function cardCost(card) {
  const def = CARDS[card.id];
  return card.upgraded && def.up && def.up.cost !== undefined ? def.up.cost : def.cost;
}
export function cardFx(card) {
  const def = CARDS[card.id];
  return card.upgraded && def.up ? { ...def.fx, ...def.up } : def.fx;
}
export function cardText(card) {
  const def = CARDS[card.id];
  return card.upgraded && def.upText ? def.upText : def.text;
}
export function needsTarget(card) {
  const def = CARDS[card.id];
  const fx = cardFx(card);
  if (fx.aoe) return false;
  return def.type === "Attack" || fx.target === true;
}
