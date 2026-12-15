/* =========================================================
   示意插圖（全部是 SVG，手繪風佔位圖，不是文物照片）
   每個函式回傳 SVG 內容字串，座標系統 0~100。
   之後有真的文物照片，可以在 game.js 換成 <image>。
   ========================================================= */
(function () {
  const INK = "#2b2b2b", PAPER = "#f6f0e2", GOLD = "#d4a537", RED = "#b8322a";
  const KAI = "'DFKai-SB','BiauKai','Kaiti TC','STKaiti','KaiTi','Noto Serif TC','PMingLiU',serif";

  const defs = `
    <defs>
      <radialGradient id="glow" cx="50%" cy="50%" r="50%">
        <stop offset="0" stop-color="#ffe7a3" stop-opacity=".9"/>
        <stop offset="1" stop-color="#ffe7a3" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="bowlIn" cx="50%" cy="40%" r="60%">
        <stop offset="0" stop-color="#4a3424"/>
        <stop offset=".7" stop-color="#1b1410"/>
        <stop offset="1" stop-color="#0d0a08"/>
      </radialGradient>
      <filter id="soft"><feGaussianBlur stdDeviation=".6"/></filter>
    </defs>`;

  // 佛像（坐姿）——熱點：螺髮、衣褶、手勢
  function buddhaFigure(cx, cy, s, handUp, robeWet) {
    // s = 縮放；cx, cy = 頭的中心
    const k = v => (v * s).toFixed(2);
    let curls = "";
    for (let r = 0; r < 3; r++) for (let c = -2; c <= 2; c++) {
      const x = cx + c * 2.6 * s + (r % 2) * 1.3 * s, y = cy - 6 * s + r * 2.4 * s;
      if (Math.abs(x - cx) < 8 * s) curls += `<circle cx="${x}" cy="${y}" r="${k(0.9)}" fill="#3a3a3a"/>`;
    }
    const sh = cy + 11 * s, base = cy + 50 * s;
    const hand = handUp
      ? `<path d="M${cx - 12 * s} ${sh + 10 * s} L${cx - 17 * s} ${sh + 2 * s} L${cx - 17 * s} ${sh - 6 * s}" stroke="${INK}" stroke-width="${k(2.4)}" fill="none" stroke-linecap="round"/>
         <ellipse cx="${cx - 17 * s}" cy="${sh - 8 * s}" rx="${k(2.6)}" ry="${k(3.6)}" fill="#f1d9a8" stroke="${INK}" stroke-width="${k(.6)}"/>`
      : `<ellipse cx="${cx - 11 * s}" cy="${sh + 26 * s}" rx="${k(2.8)}" ry="${k(2.2)}" fill="#f1d9a8" stroke="${INK}" stroke-width="${k(.6)}"/>`;
    let folds = "";
    const n = robeWet ? 7 : 4;
    for (let i = 0; i < n; i++) {
      const y = sh + 8 * s + i * (28 / n) * s;
      folds += `<path d="M${cx - 13 * s} ${y} Q${cx} ${y + 6 * s} ${cx + 13 * s} ${y}" stroke="#8a4f2a" stroke-width="${k(.6)}" fill="none" opacity=".8"/>`;
    }
    return `
      <circle cx="${cx}" cy="${cy + 6 * s}" r="${k(24)}" fill="url(#glow)"/>
      <ellipse cx="${cx}" cy="${base}" rx="${k(26)}" ry="${k(5)}" fill="#c9a24a" opacity=".85"/>
      <path d="M${cx - 9 * s} ${sh} Q${cx - 22 * s} ${sh + 6 * s} ${cx - 24 * s} ${base - 3 * s} L${cx + 24 * s} ${base - 3 * s} Q${cx + 22 * s} ${sh + 6 * s} ${cx + 9 * s} ${sh} Z"
            fill="#c8643b" stroke="${INK}" stroke-width="${k(.8)}" opacity=".95"/>
      ${folds}
      <rect x="${cx - 3 * s}" y="${cy + 7 * s}" width="${k(6)}" height="${k(5)}" fill="#f1d9a8"/>
      <circle cx="${cx}" cy="${cy}" r="${k(8.5)}" fill="#f1d9a8" stroke="${INK}" stroke-width="${k(.8)}"/>
      <circle cx="${cx}" cy="${cy - 9 * s}" r="${k(3.8)}" fill="#3a3a3a"/>
      ${curls}
      <path d="M${cx - 4 * s} ${cy + 1 * s} q2 1 3 0 M${cx + 1 * s} ${cy + 1 * s} q2 1 3 0" stroke="${INK}" stroke-width="${k(.5)}" fill="none"/>
      <circle cx="${cx}" cy="${cy - 2.5 * s}" r="${k(.6)}" fill="${RED}"/>
      ${hand}`;
  }

  const ART = {
    // 導覽大廳（序章）：牆上三筆淡掉了
    hall() {
      return `${defs}
        <rect width="100" height="100" fill="#e9e2d0"/>
        <rect y="70" width="100" height="30" fill="#cbbd9c"/>
        <rect x="8" y="10" width="84" height="50" fill="#f6f0e2" stroke="#b9ab88" stroke-width=".6"/>
        <path d="M16 26 Q34 18 52 26" stroke="#cfcfcf" stroke-width="4" fill="none" stroke-linecap="round" stroke-dasharray="2 3"/>
        <path d="M30 40 Q50 32 70 40" stroke="#e6c9c3" stroke-width="4" fill="none" stroke-linecap="round" stroke-dasharray="2 3"/>
        <path d="M48 52 Q66 44 84 50" stroke="#d6e6ea" stroke-width="4" fill="none" stroke-linecap="round" stroke-dasharray="2 3"/>
        <text x="50" y="66" text-anchor="middle" font-size="3.4" fill="#8a7d60">（三道筆觸被風吹散了）</text>
        <circle cx="86" cy="76" r="8" fill="url(#glow)"/>
        <rect x="84.6" y="72" width="2.8" height="9" fill="#5a4630"/>`;
    },

    // 第一章：佛像
    buddha() {
      return `${defs}
        <rect width="100" height="100" fill="#efe3cc"/>
        <rect y="86" width="100" height="14" fill="#cdb48a"/>
        ${buddhaFigure(50, 26, 1.25, true, true)}`;
    },

    // 第一章真品任務：三尊佛像，最小的在最右邊（右手舉起）
    buddhaRow() {
      return `${defs}
        <rect width="100" height="100" fill="#efe3cc"/>
        <rect y="84" width="100" height="16" fill="#cdb48a"/>
        ${buddhaFigure(22, 30, 1.0, false, false)}
        ${buddhaFigure(54, 42, .78, false, true)}
        ${buddhaFigure(83, 56, .55, true, true)}
        <text x="83" y="95" text-anchor="middle" font-size="3.2" fill="#6b5430">最小的這尊</text>`;
    },

    // 第二章：兔毫盞＋茶壺
    tea() {
      let fur = "";
      for (let i = 0; i < 26; i++) {
        const a = -Math.PI + (i / 25) * Math.PI;
        const x1 = 30 + Math.cos(a) * 4, y1 = 56 + Math.sin(a) * 2;
        const x2 = 30 + Math.cos(a) * 16, y2 = 56 + Math.sin(a) * 6 + 4;
        fur += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#b07a45" stroke-width=".35" opacity=".8"/>`;
      }
      return `${defs}
        <rect width="100" height="100" fill="#ece4d2"/>
        <rect y="72" width="100" height="28" fill="#8a6a45"/>
        <ellipse cx="30" cy="54" rx="17" ry="5" fill="url(#bowlIn)" stroke="${INK}" stroke-width=".6"/>
        <path d="M13 54 Q15 72 30 74 Q45 72 47 54 Z" fill="#1d1612" stroke="${INK}" stroke-width=".6"/>
        <clipPath id="bowlclip"><path d="M13 54 Q15 72 30 74 Q45 72 47 54 Z"/></clipPath>
        <g clip-path="url(#bowlclip)">${fur}</g>
        <rect x="25" y="73" width="10" height="2.5" fill="#1d1612"/>
        <text x="30" y="84" text-anchor="middle" font-size="3.4" fill="#f6f0e2">兔毫盞</text>
        <ellipse cx="70" cy="56" rx="15" ry="13" fill="#9b4f2f" stroke="${INK}" stroke-width=".7"/>
        <ellipse cx="70" cy="43" rx="8" ry="2.2" fill="#8a4428" stroke="${INK}" stroke-width=".6"/>
        <circle cx="70" cy="40" r="1.8" fill="#8a4428" stroke="${INK}" stroke-width=".5"/>
        <path d="M56 54 Q50 50 50 40 L53 39 Q54 48 58 50" fill="#9b4f2f" stroke="${INK}" stroke-width=".6"/>
        <path d="M84 48 Q92 50 90 60 Q88 66 82 64" fill="none" stroke="#9b4f2f" stroke-width="3"/>
        <path d="M84 48 Q92 50 90 60 Q88 66 82 64" fill="none" stroke="${INK}" stroke-width=".4"/>
        <text x="70" y="84" text-anchor="middle" font-size="3.4" fill="#f6f0e2">紫砂壺</text>`;
    },

    // 第二章真品任務：碗的俯視放大
    bowlZoom() {
      let fur = "";
      for (let i = 0; i < 90; i++) {
        const a = (i / 90) * Math.PI * 2, r1 = 10 + (i % 3) * 2, r2 = 34 + (i % 5);
        fur += `<line x1="${50 + Math.cos(a) * r1}" y1="${50 + Math.sin(a) * r1}" x2="${50 + Math.cos(a) * r2}" y2="${50 + Math.sin(a) * r2}" stroke="#b9854f" stroke-width=".45" opacity=".75"/>`;
      }
      return `${defs}
        <rect width="100" height="100" fill="#ece4d2"/>
        <circle cx="50" cy="50" r="42" fill="#2a1d15" stroke="${INK}" stroke-width="1"/>
        <circle cx="50" cy="50" r="38" fill="url(#bowlIn)"/>
        ${fur}
        <circle cx="50" cy="50" r="9" fill="#120d0a"/>`;
    },

    // 第三章：書法作品（大字裡有飛白）
    callig(extraSeals) {
      let streaks = "";
      for (let i = 0; i < 26; i++) {
        const y = 14 + i * 2.1, len = 6 + (i * 37 % 19);
        streaks += `<line x1="${12 + (i * 23 % 30)}" y1="${y}" x2="${12 + (i * 23 % 30) + len}" y2="${y + .6}" stroke="${PAPER}" stroke-width=".55" opacity=".95"/>`;
      }
      const seal = (x, y, s, txt) => `
        <rect x="${x}" y="${y}" width="${s}" height="${s}" fill="${RED}" rx=".6"/>
        <text x="${x + s / 2}" y="${y + s * .72}" text-anchor="middle" font-size="${s * .62}" fill="${PAPER}" font-family="${KAI}">${txt}</text>`;
      return `${defs}
        <rect width="100" height="100" fill="#d9cfb8"/>
        <rect x="8" y="4" width="84" height="92" fill="${PAPER}" stroke="#a89a78" stroke-width=".6"/>
        <clipPath id="charclip"><text x="44" y="70" text-anchor="middle" font-size="62" font-family="${KAI}" font-weight="700">飛</text></clipPath>
        <g clip-path="url(#charclip)">
          <rect x="8" y="4" width="84" height="92" fill="${INK}"/>
          ${streaks}
        </g>
        <text x="84" y="16" font-size="4.2" fill="${INK}" font-family="${KAI}" writing-mode="tb" style="writing-mode:vertical-rl">夜書於南院</text>
        ${seal(76, 76, 9, "印")}
        ${extraSeals ? seal(80.5, 60, 6, "南") + seal(12, 8, 7, "藏") : ""}`;
    },
    callig2() { return ART.callig(true); },

    // 第四章：古地圖（桃形城）
    oldmap(gates) {
      const gate = (x, y, t) => `
        <rect x="${x - 3}" y="${y - 2.2}" width="6" height="4.4" fill="#8a5a3a" stroke="${INK}" stroke-width=".4"/>
        <path d="M${x - 3.6} ${y - 2.2} L${x} ${y - 4.6} L${x + 3.6} ${y - 2.2}" fill="#6b3f25"/>
        ${gates ? `<text x="${x}" y="${y + 6.4}" text-anchor="middle" font-size="3.4" fill="${INK}">${t}</text>` : ""}`;
      return `${defs}
        <rect width="100" height="100" fill="#e8d9b5"/>
        <rect x="3" y="3" width="94" height="94" fill="none" stroke="#9c8558" stroke-width=".8"/>
        <path d="M76 70 Q86 80 96 92" stroke="#6f9fb8" stroke-width="3.2" fill="none" opacity=".85"/>
        <path d="M2 84 Q40 92 76 70" stroke="#6f9fb8" stroke-width="2.2" fill="none" opacity=".7"/>
        <path d="M50 16 C66 8 84 26 80 48 C76 68 62 80 50 82 C38 80 24 68 20 48 C16 26 34 8 50 16 Z"
              fill="#f1e4c3" stroke="#6b4a2a" stroke-width="1.6"/>
        <path d="M50 16 Q54 9 60 8" stroke="#4f7a3a" stroke-width="1.2" fill="none"/>
        <ellipse cx="59" cy="9" rx="4" ry="1.8" fill="#6f9a4a" transform="rotate(-20 59 9)"/>
        <rect x="42" y="42" width="8" height="6" fill="#b14a3a" stroke="${INK}" stroke-width=".4"/>
        <path d="M41 42 L46 38.6 L51 42" fill="#7a2a20"/>
        <text x="46" y="53" text-anchor="middle" font-size="3" fill="${INK}">城隍廟</text>
        <path d="M30 60 L70 60 M50 24 L50 76 M28 40 L72 40" stroke="#b79a6a" stroke-width=".6" stroke-dasharray="1.4 1"/>
        ${gate(50, 18, "北門")}${gate(80, 48, "東門")}${gate(50, 80, "南門")}${gate(20, 48, "西門")}
        <text x="10" y="10" font-size="3.4" fill="#6b4a2a" font-family="${KAI}">諸羅縣城（示意）</text>`;
    },
    oldmapGates() { return ART.oldmap(true); },

    // 第四章小遊戲：今天的地圖（示意）
    newmap() {
      return `
        <rect width="100" height="100" fill="#f3f1ec"/>
        <g stroke="#dcd6c8" stroke-width="3">
          <path d="M0 40 H100 M0 60 H100 M50 0 V100 M30 0 V100 M70 0 V100 M0 22 H100"/>
        </g>
        <g stroke="#ffffff" stroke-width="1.4"><path d="M0 40 H100 M0 60 H100 M50 0 V100 M30 0 V100 M70 0 V100 M0 22 H100"/></g>
        <path d="M76 70 Q86 80 96 92" stroke="#5aa8d0" stroke-width="3.2" fill="none"/>
        <path d="M2 84 Q40 92 76 70" stroke="#5aa8d0" stroke-width="2.2" fill="none"/>
        <circle cx="78" cy="44" r="5" fill="#9bd08b" stroke="#ffffff" stroke-width="1.2"/>
        <rect x="42" y="42" width="8" height="6" fill="#e2735f"/>
        <rect x="58" y="26" width="9" height="8" fill="#c8d3e6"/><rect x="18" y="64" width="9" height="8" fill="#c8d3e6"/>
        <rect x="58" y="64" width="9" height="8" fill="#c8d3e6"/><rect x="16" y="26" width="9" height="8" fill="#c8d3e6"/>
        <text x="8" y="10" font-size="3.4" fill="#555">今天的嘉義市區（示意）</text>`;
    },

    // 小遊戲：亞洲地圖（示意）
    asia() {
      return `
        <rect width="100" height="100" fill="#dfe9ee"/>
        <path d="M8 20 Q30 8 60 12 Q88 10 96 26 Q94 44 84 50 Q78 60 70 56 Q64 62 60 58 Q52 60 48 72 Q42 82 36 70 Q30 58 22 52 Q12 46 10 36 Z" fill="#efe3c4" stroke="#b9a77a" stroke-width=".7"/>
        <path d="M62 62 Q70 64 72 74 Q68 80 64 74 Z" fill="#efe3c4" stroke="#b9a77a" stroke-width=".6"/>
        <path d="M74 76 Q82 74 88 80 Q80 84 74 80 Z" fill="#efe3c4" stroke="#b9a77a" stroke-width=".6"/>
        <path d="M88 52 Q91 55 89 60" stroke="#b9a77a" stroke-width="1.6" fill="none"/>
        <text x="6" y="96" font-size="3.2" fill="#6a7a80">亞洲（示意）</text>`;
    },

    // 終章：至美橋與三棟館舍
    bridge(lit) {
      lit = lit || [false, false, false];
      const b = (x, w, h, i, c) => {
        let win = "";
        for (let r = 0; r < 2; r++) for (let k = 0; k < 3; k++)
          win += `<rect x="${x + 3 + k * (w - 6) / 3 + 1}" y="${78 - h + 5 + r * 7}" width="${(w - 6) / 3 - 2}" height="4" rx=".6"
            fill="${lit[i] ? "#ffe29a" : "#d6d6d6"}" style="transition:fill .8s"/>`;
        return `<rect x="${x}" y="${78 - h}" width="${w}" height="${h}" rx="1.5"
        fill="${lit[i] ? c : "#ececec"}" stroke="#9a9a9a" stroke-width=".5" style="transition:fill .8s"/>${win}`;
      };
      return `${defs}
        <rect width="100" height="100" fill="transparent"/>
        <rect y="78" width="100" height="22" fill="#7d8f73" opacity=".6"/>
        ${b(6, 26, 22, 0, "#2b2b2b")}
        ${b(38, 24, 16, 1, "#c8372d")}
        ${b(68, 26, 26, 2, "#8fc4d4")}
        <path d="M30 74 Q50 64 70 74" stroke="#7a6a50" stroke-width="2" fill="none"/>
        <text x="50" y="88" text-anchor="middle" font-size="4" fill="#3f4a38">至美橋</text>`;
    }
  };

  window.ART = ART;
  window.ART_FONT = KAI;
})();
