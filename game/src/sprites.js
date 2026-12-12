// Original SVG creature sprites, generated from a shape name + hue so every foe
// looks distinct without any image files. The hero is a hooded ember-climber.
function eyes(x, y, gap, r, color = "#ffe9a8") {
  return `<circle cx="${x - gap}" cy="${y}" r="${r}" fill="${color}"/>
          <circle cx="${x + gap}" cy="${y}" r="${r}" fill="${color}"/>
          <circle cx="${x - gap}" cy="${y}" r="${r * 0.45}" fill="#160a10"/>
          <circle cx="${x + gap}" cy="${y}" r="${r * 0.45}" fill="#160a10"/>`;
}
function body(shape, c, dark, light) {
  switch (shape) {
    case "rat": return `<ellipse cx="100" cy="132" rx="62" ry="40" fill="${c}"/>
      <circle cx="152" cy="112" r="27" fill="${c}"/><circle cx="138" cy="86" r="13" fill="${dark}"/>
      <circle cx="138" cy="86" r="7" fill="#e8a0a8"/><path d="M42 140 Q2 150 6 104" stroke="${dark}" stroke-width="9" fill="none" stroke-linecap="round"/>
      ${eyes(156, 106, 11, 5.5)}<path d="M168 122 l16 5 l-15 7z" fill="${light}"/>`;
    case "imp": return `<ellipse cx="100" cy="126" rx="44" ry="52" fill="${c}"/>
      <path d="M66 62 Q44 22 30 34 Q48 74 62 82z" fill="${dark}"/><path d="M134 62 Q156 22 170 34 Q152 74 138 82z" fill="${dark}"/>
      <circle cx="100" cy="76" r="36" fill="${c}"/>${eyes(100, 72, 14, 7, "#fff2b0")}
      <path d="M82 96 Q100 110 118 96 L110 108 L100 100 L90 108z" fill="#fff"/>
      <path d="M58 130 Q24 150 34 176" stroke="${c}" stroke-width="15" fill="none" stroke-linecap="round"/>
      <path d="M142 130 Q176 150 166 176" stroke="${c}" stroke-width="15" fill="none" stroke-linecap="round"/>`;
    case "husk": return `<path d="M58 186 L66 84 Q100 44 134 84 L142 186 Q100 168 58 186z" fill="${c}"/>
      <ellipse cx="100" cy="92" rx="27" ry="32" fill="${dark}"/>${eyes(100, 88, 11, 5, "#c9b8ff")}
      <ellipse cx="100" cy="116" rx="8" ry="13" fill="#0d0614"/>
      <path d="M64 120 Q30 140 38 172" stroke="${c}" stroke-width="14" fill="none" stroke-linecap="round"/>
      <path d="M136 120 Q170 140 162 172" stroke="${c}" stroke-width="14" fill="none" stroke-linecap="round"/>`;
    case "spider": return `<ellipse cx="100" cy="128" rx="46" ry="40" fill="${c}"/>
      <circle cx="100" cy="92" r="26" fill="${dark}"/>${eyes(100, 88, 10, 5, "#b6ffb6")}
      ${[0, 1, 2, 3].map((i) => `<path d="M${62 - i * 2} ${116 + i * 14} Q${16 - i * 3} ${104 + i * 20} ${10 + i * 6} ${152 + i * 12}" stroke="${dark}" stroke-width="8" fill="none" stroke-linecap="round"/>
      <path d="M${138 + i * 2} ${116 + i * 14} Q${184 + i * 3} ${104 + i * 20} ${190 - i * 6} ${152 + i * 12}" stroke="${dark}" stroke-width="8" fill="none" stroke-linecap="round"/>`).join("")}
      <path d="M88 108 l5 16 l6-14zM104 110 l6 14 l5-16z" fill="#eaffea"/>`;
    case "acolyte": return `<path d="M62 188 L74 96 Q100 70 126 96 L138 188z" fill="${c}"/>
      <path d="M70 92 Q100 34 130 92 Q100 74 70 92z" fill="${dark}"/><circle cx="100" cy="88" r="24" fill="#e8c39a"/>
      ${eyes(100, 86, 9, 4.5, "#ff9a5c")}<circle cx="100" cy="128" r="13" fill="#ffb347"/>
      <circle cx="100" cy="128" r="7" fill="#fff0c0"/>`;
    case "hound": return `<ellipse cx="96" cy="128" rx="60" ry="38" fill="${c}"/>
      <circle cx="150" cy="104" r="28" fill="${c}"/><path d="M132 82 L122 46 L150 68z" fill="${dark}"/>
      <path d="M158 80 L162 42 L178 70z" fill="${dark}"/>${eyes(152, 100, 11, 5.5, "#ffd166")}
      <path d="M166 118 l22 8 l-20 9z" fill="${dark}"/><path d="M40 118 Q8 96 20 66" stroke="${c}" stroke-width="13" fill="none" stroke-linecap="round"/>
      <path d="M64 160 v28 M128 160 v28" stroke="${dark}" stroke-width="13" stroke-linecap="round"/>`;
    case "golem": return `<rect x="52" y="76" width="96" height="102" rx="20" fill="${c}"/>
      <rect x="68" y="34" width="64" height="52" rx="14" fill="${dark}"/>${eyes(100, 58, 15, 6.5, "#9fdcff")}
      <path d="M52 92 Q14 110 24 156" stroke="${c}" stroke-width="26" fill="none" stroke-linecap="round"/>
      <path d="M148 92 Q186 110 176 156" stroke="${c}" stroke-width="26" fill="none" stroke-linecap="round"/>
      <path d="M70 110 l22 18 l-14 22 M118 104 l-12 26 l20 16" stroke="${light}" stroke-width="4" fill="none" opacity=".7"/>`;
    case "wraith": return `<path d="M56 188 Q48 92 100 44 Q152 92 144 188 L126 168 L108 188 L92 168 L74 188z" fill="${c}" opacity=".92"/>
      <ellipse cx="100" cy="92" rx="30" ry="36" fill="${dark}"/>${eyes(100, 86, 12, 6, "#d8fbff")}
      <ellipse cx="100" cy="114" rx="9" ry="15" fill="#06121c"/>`;
    case "king": return `<path d="M54 190 L64 104 Q100 80 136 104 L146 190z" fill="${c}"/>
      <circle cx="100" cy="84" r="34" fill="#e8b08a"/>
      <path d="M64 62 L58 22 L84 44 L100 14 L116 44 L142 22 L136 62z" fill="#ffd166" stroke="#c98a2d" stroke-width="3"/>
      ${eyes(100, 82, 13, 6, "#ffdf8a")}<path d="M80 108 Q100 122 120 108 L114 124 Q100 114 86 124z" fill="#5a2c14"/>
      <circle cx="100" cy="142" r="17" fill="#ff7a2f"/><circle cx="100" cy="142" r="9" fill="#fff0c0"/>`;
    case "knight": return `<path d="M58 190 L66 98 Q100 76 134 98 L142 190z" fill="${c}"/>
      <path d="M70 92 Q72 38 100 34 Q128 38 130 92 L118 104 L82 104z" fill="${dark}"/>
      <rect x="82" y="70" width="36" height="8" rx="4" fill="#0d0614"/>${eyes(100, 74, 10, 3.6, "#ff8f8f")}
      <path d="M100 34 Q128 8 152 22 Q126 34 112 52z" fill="#e5484d"/>
      <path d="M140 110 L176 62" stroke="${light}" stroke-width="9" stroke-linecap="round"/>`;
    case "serpent": return `<path d="M34 186 Q60 128 104 140 Q150 152 142 104 Q136 66 104 58" stroke="${c}" stroke-width="34" fill="none" stroke-linecap="round"/>
      <ellipse cx="100" cy="54" rx="30" ry="23" fill="${c}"/>${eyes(98, 48, 12, 5.5, "#ffe27a")}
      <path d="M124 62 l26 4 M150 66 l10-8 M150 66 l12 6" stroke="#e5484d" stroke-width="4" fill="none"/>`;
    case "djinn": return `<path d="M100 196 Q76 156 92 128 Q64 104 78 70 Q88 42 100 40 Q112 42 122 70 Q136 104 108 128 Q124 156 100 196z" fill="${c}" opacity=".94"/>
      ${eyes(100, 84, 13, 6.5, "#fff0c0")}<path d="M84 106 Q100 118 116 106" stroke="#3a1503" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M70 128 Q34 118 30 92 M130 128 Q166 118 170 92" stroke="${c}" stroke-width="14" fill="none" stroke-linecap="round"/>`;
    case "bell": return `<path d="M58 158 Q58 66 100 52 Q142 66 142 158 L156 176 L44 176z" fill="${c}"/>
      <rect x="88" y="30" width="24" height="26" rx="8" fill="${dark}"/>${eyes(100, 104, 16, 7, "#2a1a05")}
      <path d="M76 140 Q100 156 124 140" stroke="${dark}" stroke-width="6" fill="none" stroke-linecap="round"/>
      <circle cx="100" cy="186" r="13" fill="${dark}"/>`;
    case "stag": return `<ellipse cx="94" cy="134" rx="56" ry="36" fill="${c}"/>
      <circle cx="148" cy="100" r="25" fill="${c}"/>
      <path d="M140 80 Q118 36 92 30 M126 52 Q104 44 96 26 M158 78 Q166 34 190 24 M164 50 Q182 40 186 22" stroke="${dark}" stroke-width="8" fill="none" stroke-linecap="round"/>
      ${eyes(150, 96, 10, 5, "#d8ffb0")}<path d="M62 164 v26 M126 164 v26" stroke="${dark}" stroke-width="12" stroke-linecap="round"/>`;
    case "sentinel": return `<rect x="56" y="70" width="88" height="118" rx="16" fill="${c}"/>
      <path d="M62 74 L100 26 L138 74z" fill="${dark}"/><circle cx="100" cy="86" r="17" fill="#0d0614"/>
      <circle cx="100" cy="86" r="8" fill="#ff5a4e"/>
      <path d="M56 104 Q16 124 28 168 M144 104 Q184 124 172 168" stroke="${c}" stroke-width="22" fill="none" stroke-linecap="round"/>
      <path d="M76 132 h48 M76 152 h48" stroke="${light}" stroke-width="5" opacity=".65"/>`;
    case "vessel": return `<path d="M48 192 Q40 96 100 36 Q160 96 152 192 L128 170 L106 192 L88 168 L68 192z" fill="${c}"/>
      <path d="M100 18 Q122 52 112 82 Q104 104 100 108 Q96 104 88 82 Q78 52 100 18z" fill="#ffb347"/>
      <path d="M100 44 Q112 66 106 84 Q102 96 100 98 Q98 96 94 84 Q88 66 100 44z" fill="#fff3d6"/>
      ${eyes(100, 126, 17, 7, "#ffd166")}<path d="M78 152 Q100 168 122 152 L112 170 L100 160 L88 170z" fill="#fff"/>`;
    default: return `<ellipse cx="100" cy="126" rx="52" ry="58" fill="${c}"/>${eyes(100, 104, 16, 7)}`;
  }
}
export function foeSprite(foe, size = 190) {
  const c = `hsl(${foe.hue} 52% 46%)`, dark = `hsl(${foe.hue} 58% 27%)`, light = `hsl(${foe.hue} 80% 76%)`;
  return `<svg width="${size}" height="${size}" viewBox="0 0 200 200" role="img" aria-label="${foe.name}">
    <ellipse cx="100" cy="190" rx="58" ry="10" fill="rgba(0,0,0,.45)"/>${body(foe.shape, c, dark, light)}</svg>`;
}
export function heroSprite(size = 200) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 200 200" role="img" aria-label="The Ember Climber">
    <ellipse cx="100" cy="190" rx="52" ry="10" fill="rgba(0,0,0,.45)"/>
    <path d="M58 192 L70 104 Q100 82 130 104 L142 192 Q100 178 58 192z" fill="#7a2e22"/>
    <path d="M66 192 L76 116 Q100 100 124 116 L134 192 Q100 182 66 192z" fill="#9c3d24"/>
    <path d="M64 100 Q66 40 100 34 Q134 40 136 100 Q118 84 100 84 Q82 84 64 100z" fill="#5c2118"/>
    <circle cx="100" cy="82" r="25" fill="#eec39c"/>
    ${eyes(100, 80, 9, 4.4, "#3a1c08")}
    <path d="M88 98 Q100 106 112 98" stroke="#8a4a2a" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M132 118 L168 66" stroke="#d8e6f2" stroke-width="8" stroke-linecap="round"/>
    <path d="M156 84 L178 74" stroke="#ffd166" stroke-width="7" stroke-linecap="round"/>
    <circle cx="100" cy="132" r="12" fill="#ffb347"/><circle cx="100" cy="132" r="6" fill="#fff0c0"/>
    <path d="M70 118 Q44 140 52 168" stroke="#7a2e22" stroke-width="15" fill="none" stroke-linecap="round"/>
  </svg>`;
}
