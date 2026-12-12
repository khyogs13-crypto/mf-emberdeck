// Relics, potions and mystery events for Emberdeck.
export const RELICS = {
  cinderHeart:  {name:"Cinder Heart", icon:"❤️‍🔥", text:"Start every combat with 2 Heat."},
  bronzeBell:   {name:"Bronze Bell", icon:"🔔", text:"+1 Energy on the first turn of combat."},
  whetstone:    {name:"Whetstone", icon:"🪨", text:"Start every combat with 1 Strength."},
  aegisCharm:   {name:"Aegis Charm", icon:"🧿", text:"Half your Block carries into the next turn."},
  coinPurse:    {name:"Coin Purse", icon:"👛", text:"Gain 25% more gold from battles."},
  vampireFang:  {name:"Vampire Fang", icon:"🦷", text:"Heal 2 HP whenever an enemy dies."},
  snakeOil:     {name:"Snake Oil", icon:"🐍", text:"Poison ticks deal +1 damage."},
  featherBoots: {name:"Feather Boots", icon:"🪶", text:"Draw 1 extra card on the first turn."},
  bloodVial:    {name:"Blood Vial", icon:"🩸", text:"Heal 2 HP at the start of combat."},
  luckyClover:  {name:"Lucky Clover", icon:"🍀", text:"Card rewards offer 4 choices instead of 3."},
  emberIdol:    {name:"Ember Idol", icon:"🗿", text:"Ember Bursts deal +6 damage."},
  merchantToken:{name:"Merchant Token", icon:"🎟️", text:"Everything in shops costs 20% less."},
  ironBracer:   {name:"Iron Bracer", icon:"⛓️", text:"Gain 6 Block at the start of combat."},
  phoenixDown:  {name:"Phoenix Down", icon:"🦚", text:"Once per run, revive at 30% HP instead of dying."},
};

export const POTIONS = {
  firePotion:   {name:"Fire Potion", icon:"🧨", text:"Deal 20 damage to a random enemy."},
  blockPotion:  {name:"Stone Potion", icon:"🪨", text:"Gain 12 Block."},
  energyPotion: {name:"Spark Potion", icon:"⚡", text:"Gain 2 Energy."},
  venomPotion:  {name:"Venom Potion", icon:"☠️", text:"Apply 8 Poison to ALL enemies."},
  healPotion:   {name:"Ember Tonic", icon:"🍵", text:"Heal 12 HP."},
};

// Each event: art glyph, story, and choices. A choice's `do` is a key main.js resolves,
// so this file stays pure data.
export const EVENTS = [
  {id:"shrine", icon:"⛩️", title:"Shrine of the Ninth Ember",
   body:"A shrine hums with banked fire. An offering bowl waits, already warm.",
   choices:[
     {label:"Offer 40 gold", sub:"The flame brightens your deck: upgrade a random card.", do:"shrineUpgrade", cost:40},
     {label:"Take the ember", sub:"Gain a relic, but the shrine brands you: lose 8 HP.", do:"shrineRelic"},
     {label:"Walk away", sub:"Some fires are best left banked.", do:"leave"}]},
  {id:"gambler", icon:"🎲", title:"The Ash Gambler",
   body:"A figure of packed ash shuffles a deck of blank cards. “One wager, climber?”",
   choices:[
     {label:"Wager 50 gold", sub:"50% chance to win 130 gold. The ash keeps the rest.", do:"gamble", cost:50},
     {label:"Trade a card", sub:"Remove a random card from your deck, gain 60 gold.", do:"tradeCard"},
     {label:"Decline", sub:"The figure shrugs, shedding a little ash.", do:"leave"}]},
  {id:"well", icon:"🕳️", title:"The Listening Well",
   body:"Something below repeats your heartbeat back to you, half a beat late.",
   choices:[
     {label:"Drink deep", sub:"Heal 25% of your max HP. Gain a random card.", do:"wellDrink"},
     {label:"Drop a coin (15 gold)", sub:"The echo teaches you: upgrade a card of your choice.", do:"wellUpgrade", cost:15},
     {label:"Cover your ears and go", sub:"Your heartbeat stays your own.", do:"leave"}]},
  {id:"forge", icon:"⚒️", title:"The Runaway Forge",
   body:"An unattended forge cart rolls in slow circles, tools rattling like teeth.",
   choices:[
     {label:"Work the bellows", sub:"Upgrade a card of your choice. Lose 6 HP to the heat.", do:"forgeUpgrade"},
     {label:"Take the tongs", sub:"Gain +4 max HP and heal 4.", do:"forgeMaxHp"},
     {label:"Let it roll on", sub:"It circles away into the dark.", do:"leave"}]},
  {id:"merchantGhost", icon:"👻", title:"Ghost of a Merchant",
   body:"“Everything must go,” whispers the ghost. “Especially me.”",
   choices:[
     {label:"Buy a mystery bundle (70 gold)", sub:"A relic and a potion, sight unseen.", do:"ghostBundle", cost:70},
     {label:"Sell your weakest card", sub:"Remove a random card, gain 45 gold.", do:"tradeCard45"},
     {label:"Wish it well", sub:"It smiles with too many teeth.", do:"leave"}]},
  {id:"statue", icon:"🗽", title:"Statue of the First Climber",
   body:"The statue's stone deck is fanned in one hand. One card is loose.",
   choices:[
     {label:"Take the loose card", sub:"Add a random rare card to your deck. Lose 5 HP.", do:"statueCard"},
     {label:"Pray", sub:"Heal 12 HP.", do:"statueHeal"},
     {label:"Leave the dead their deck", sub:"Respect costs nothing.", do:"leave"}]},
];
