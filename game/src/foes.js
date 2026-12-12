// Enemy roster for Emberdeck. Each foe has a move list; combat.js picks the next
// intent from it (weighted, never the same big move three times in a row).
// move: {kind:"attack", dmg, hits} | {kind:"block", amt} | {kind:"buff", str}
//       {kind:"debuff", weak|vuln|poison} | {kind:"attackBlock", dmg, amt}
export const FOES = {
  ashRat:      {name:"Ash Rat", hp:[26,32], hue:28, shape:"rat", act:1,
    moves:[{kind:"attack",dmg:5,w:3},{kind:"attack",dmg:4,hits:2,w:2},{kind:"block",amt:6,w:1}]},
  cinderImp:   {name:"Cinder Imp", hp:[22,28], hue:16, shape:"imp", act:1,
    moves:[{kind:"attack",dmg:4,w:3},{kind:"buff",str:2,w:1},{kind:"attack",dmg:3,hits:2,w:2}]},
  hollowHusk:  {name:"Hollow Husk", hp:[38,46], hue:265, shape:"husk", act:1,
    moves:[{kind:"attack",dmg:10,w:3},{kind:"debuff",weak:2,w:1},{kind:"block",amt:9,w:1}]},
  venomSkitter:{name:"Venom Skitter", hp:[24,30], hue:120, shape:"spider", act:1,
    moves:[{kind:"attack",dmg:5,w:2},{kind:"debuff",poison:3,w:2},{kind:"attack",dmg:7,w:2}]},
  pyreAcolyte: {name:"Pyre Acolyte", hp:[30,36], hue:350, shape:"acolyte", act:1,
    moves:[{kind:"buff",str:3,w:1},{kind:"attack",dmg:7,w:3},{kind:"attackBlock",dmg:5,amt:6,w:2}]},
  slagHound:   {name:"Slag Hound", hp:[34,42], hue:36, shape:"hound", act:1,
    moves:[{kind:"attack",dmg:6,w:3},{kind:"attack",dmg:4,hits:2,w:2},{kind:"debuff",vuln:1,w:1}]},
  bruteGolem:  {name:"Brute Golem", hp:[84,92], hue:210, shape:"golem", act:1, elite:true,
    moves:[{kind:"attack",dmg:14,w:3},{kind:"block",amt:14,w:1},{kind:"attack",dmg:8,hits:2,w:2},{kind:"buff",str:2,w:1}]},
  mirrorWraith:{name:"Mirror Wraith", hp:[62,70], hue:190, shape:"wraith", act:1, elite:true,
    moves:[{kind:"attack",dmg:9,w:3},{kind:"debuff",weak:2,w:1},{kind:"attackBlock",dmg:7,amt:10,w:2}]},
  kilnKing:    {name:"The Kiln King", hp:[126,126], hue:8, shape:"king", act:1, boss:true,
    moves:[{kind:"attack",dmg:13,w:3},{kind:"attack",dmg:6,hits:3,w:2},{kind:"buff",str:3,w:1},
           {kind:"attackBlock",dmg:9,amt:12,w:2},{kind:"debuff",vuln:2,w:1}]},

  obsidianKnight:{name:"Obsidian Knight", hp:[56,66], hue:250, shape:"knight", act:2,
    moves:[{kind:"attack",dmg:12,w:3},{kind:"attackBlock",dmg:8,amt:10,w:2},{kind:"buff",str:2,w:1}]},
  ashenSerpent:{name:"Ashen Serpent", hp:[48,56], hue:95, shape:"serpent", act:2,
    moves:[{kind:"debuff",poison:4,w:2},{kind:"attack",dmg:8,hits:2,w:2},{kind:"attack",dmg:13,w:2}]},
  furnaceDjinn:{name:"Furnace Djinn", hp:[52,60], hue:24, shape:"djinn", act:2,
    moves:[{kind:"attack",dmg:11,w:3},{kind:"debuff",weak:2,w:1},{kind:"attack",dmg:6,hits:3,w:2}]},
  graveBell:   {name:"Grave Bell", hp:[64,74], hue:45, shape:"bell", act:2,
    moves:[{kind:"attack",dmg:15,w:2},{kind:"block",amt:16,w:1},{kind:"debuff",vuln:2,w:1},{kind:"attack",dmg:9,w:2}]},
  thornStag:   {name:"Thorn Stag", hp:[58,68], hue:140, shape:"stag", act:2,
    moves:[{kind:"attack",dmg:8,hits:2,w:3},{kind:"buff",str:3,w:1},{kind:"attack",dmg:14,w:2}]},
  crownSentinel:{name:"Crown Sentinel", hp:[112,124], hue:275, shape:"sentinel", act:2, elite:true,
    moves:[{kind:"attack",dmg:15,w:3},{kind:"attackBlock",dmg:12,amt:14,w:2},{kind:"buff",str:2,w:1},{kind:"debuff",weak:2,w:1}]},
  firstFlame:  {name:"Vessel of the First Flame", hp:[182,182], hue:0, shape:"vessel", act:2, boss:true,
    moves:[{kind:"attack",dmg:15,w:3},{kind:"attack",dmg:8,hits:3,w:2},{kind:"buff",str:3,w:1},
           {kind:"attackBlock",dmg:12,amt:16,w:2},{kind:"debuff",vuln:2,w:1},{kind:"debuff",poison:4,w:1}]},
};

// Encounter tables per act: list of foe-id groups.
export const ENCOUNTERS = {
  1: { battle: [["ashRat","ashRat"],["cinderImp","ashRat"],["hollowHusk"],["venomSkitter","cinderImp"],
                 ["pyreAcolyte","ashRat"],["slagHound"],["hollowHusk","cinderImp"],["venomSkitter","venomSkitter"]],
       elite: [["bruteGolem"],["mirrorWraith"]], boss: [["kilnKing"]] },
  2: { battle: [["obsidianKnight"],["ashenSerpent","cinderImp"],["furnaceDjinn"],["graveBell"],
                 ["thornStag","venomSkitter"],["obsidianKnight","pyreAcolyte"],["ashenSerpent","ashenSerpent"]],
       elite: [["crownSentinel"],["furnaceDjinn","obsidianKnight"]], boss: [["firstFlame"]] },
};
