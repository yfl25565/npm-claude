/* =========================================================
   南院夜遊記：遊戲程式
   文字都在 data.js，插圖在 art.js，這裡只有流程與小遊戲。
   ========================================================= */
(function () {
  "use strict";
  const D = window.GAME_DATA, ART = window.ART, KAI = window.ART_FONT;
  const $ = id => document.getElementById(id);
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const NS = "http://www.w3.org/2000/svg";
  const mk = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };

  /* ---------------- 存檔（只存在這台裝置的瀏覽器，不收個資） ---------------- */
  const KEY = "nanyuan-night-v1";
  const fresh = () => ({ name: "", started: false, intro: false, done: {}, cards: [], titles: [], stamps: [], askedAll: {}, finale: false, egg: false });
  let S = load();
  function load() { try { return Object.assign(fresh(), JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) { return fresh(); } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }
  const playerName = () => S.name || D.defaultName;
  function addCard(c) { if (!c || S.cards.includes(c.id)) return false; S.cards.push(c.id); return true; }
  function addTitle(t) { if (!t || S.titles.includes(t)) return false; S.titles.push(t); return true; }
  function addStamp(id) { if (!S.stamps.includes(id)) S.stamps.push(id); }
  const doneCount = () => D.chapters.filter(c => S.done[c.id]).length;
  const strokesDone = () => D.chapters.filter(c => c.stroke && S.done[c.id]).length;

  /* ---------------- 上方夜空：進度 ---------------- */
  (function makeStars() {
    const box = $("stars");
    for (let i = 0; i < 34; i++) {
      const s = el("i"); s.style.left = (Math.random() * 100) + "%"; s.style.top = (Math.random() * 100) + "%";
      s.style.opacity = (.35 + Math.random() * .65).toFixed(2); box.appendChild(s);
    }
  })();
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => "rgb(" + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * t)).join(",") + ")";
  function strokeIcon(key, on) {
    const s = D.strokes[key], c = on ? s.color : "#8a8f99";
    const dry = key === "feibai" && on ? `<path d="M6 9 Q16 4 26 8" stroke="#fff" stroke-width=".8" fill="none" opacity=".9"/><path d="M10 12 Q20 8 32 10" stroke="#fff" stroke-width=".7" fill="none" opacity=".8"/>` : "";
    const gold = key === "caimo" && on ? `<path d="M8 11 Q18 6 30 9" stroke="${s.color2}" stroke-width="1.4" fill="none"/>` : "";
    return `<svg viewBox="0 0 40 18"><path d="M3 12 Q14 2 26 9 T37 7" stroke="${c}" stroke-width="5.5" fill="none" stroke-linecap="round"/>${dry}${gold}</svg>`;
  }
  function updateTop() {
    const t = Math.min(1, S.stamps.length / 5);
    const top = $("top");
    const R = document.documentElement.style;
    R.setProperty("--sky1", mix("#0b1a3a", "#7fb2e5", t));
    R.setProperty("--sky2", mix("#1f3566", "#ffd59e", t));
    R.setProperty("--sky3", mix("#2c3f6b", "#f6c58f", t));
    R.setProperty("--starOp", (1 - t).toFixed(2));
    $("stars").style.opacity = (1 - t).toFixed(2);
    const box = $("strokes"); box.innerHTML = "";
    for (const key of ["moyun", "caimo", "feibai"]) {
      const ch = D.chapters.find(c => c.stroke === key), on = !!(ch && S.done[ch.id]);
      const d = el("div", "stk" + (on ? " on" : ""), strokeIcon(key, on) + `<span>${D.strokes[key].name}</span>`);
      d.title = D.strokes[key].name + (on ? "（已找回）" : "（還沒找到）");
      box.appendChild(d);
    }
  }
  const setPlace = t => { $("place").textContent = t; };

  /* ---------------- 音樂：預設靜音 ---------------- */
  (function music() {
    const au = $("bgm"), b = $("muteBtn"); let on = false; au.volume = .35;
    b.addEventListener("click", e => {
      e.stopPropagation(); on = !on; b.textContent = on ? "🔊" : "🔇";
      if (on) { const p = au.play(); if (p && p.catch) p.catch(() => { on = false; b.textContent = "🔇"; }); } else au.pause();
    });
  })();

  /* ---------------- 舞台 ---------------- */
  function setScene(html, tag) {
    const sc = $("scene"); sc.innerHTML = html;
    if (tag) sc.appendChild(el("div", "tag", tag === true ? "示意圖" : tag));
    tip("");
  }
  function tip(t) { const e = $("tip"); e.textContent = t || ""; e.classList.toggle("show", !!t); }
  function artSVG(name, extra, arg) {
    return `<svg class="art" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet">${ART[name](arg)}${extra || ""}</svg>`;
  }
  function spotsSVG(spots) {
    return spots.map((s, i) => `
      <g class="hs" data-i="${i}" transform="translate(${s.x} ${s.y})" role="button" aria-label="${s.label}">
        <circle class="ring" r="5.5"/><circle class="core" r="3"/>
        <text class="lbl" y="-6.5" text-anchor="middle">${s.label}</text>
        <circle r="8.5" fill="transparent"/>
      </g>`).join("");
  }

  /* ---------------- 麒麟仔提示泡泡 ---------------- */
  (function () { const a = $("hintAv"), c = D.chars["麒麟仔"]; a.textContent = c.glyph; a.style.background = c.color; })();
  let hintT = 0;
  function qilin(text, ms) {
    $("hintText").textContent = text; $("hint").classList.add("show");
    clearTimeout(hintT); hintT = setTimeout(hideHint, ms || 6000);
  }
  function hideHint() { $("hint").classList.remove("show"); }
  // 卡關提示：20 秒給方向，40 秒直接指位置。有進展就呼叫 reset()。
  function idle(dirFn, pointFn) {
    let t1 = 0, t2 = 0, dead = false;
    const arm = () => {
      clearTimeout(t1); clearTimeout(t2); if (dead) return;
      t1 = setTimeout(dirFn, D.hintSec[0] * 1000); t2 = setTimeout(pointFn, D.hintSec[1] * 1000);
    };
    arm();
    return { reset: arm, stop() { dead = true; clearTimeout(t1); clearTimeout(t2); } };
  }

  /* ---------------- 對話框 ---------------- */
  let advanceFn = null, typingT = 0;
  $("dlg").addEventListener("click", () => { if (advanceFn) advanceFn(); });
  document.addEventListener("keydown", e => {
    if ((e.key === " " || e.key === "Enter") && advanceFn && !/INPUT|BUTTON/.test(e.target.tagName)) { e.preventDefault(); advanceFn(); }
  });
  function inkOpacity() { if (S.finale) return 1; return [1, .8, .6, .42][Math.min(3, strokesDone())]; }
  function setWho(w) {
    const who = $("who");
    if (!w) { who.classList.add("hide"); return; }
    const c = D.chars[w] || { glyph: w[0], color: "#555" };
    const av = $("av"); av.textContent = c.glyph; av.style.background = c.color;
    av.style.opacity = w === "墨姐姐" ? inkOpacity() : 1;
    $("nm").textContent = w === "你" ? playerName() : w;
    who.classList.remove("hide");
  }
  function resetBox() {
    clearInterval(typingT); typingT = 0; advanceFn = null;
    const ch = $("choices"); ch.innerHTML = ""; ch.classList.remove("show");
    $("next").classList.remove("show");
  }
  function showLine(line) {
    return new Promise(res => {
      resetBox();
      const text = String(line.t).replace(/\{name\}/g, playerName());
      setWho(line.w);
      const L = $("line"); L.className = line.w ? "" : "nar"; L.textContent = "";
      $("dlg").classList.remove("nomore");
      const chars = [...text]; let n = 0;
      const finish = () => { clearInterval(typingT); typingT = 0; L.textContent = text; $("next").classList.add("show"); };
      typingT = setInterval(() => { n++; L.textContent = chars.slice(0, n).join(""); if (n >= chars.length) finish(); }, 30);
      advanceFn = () => { if (typingT) { finish(); return; } advanceFn = null; res(); };
    });
  }
  // 顯示說明文字（不能點下一句）
  function setIdle(text, who) {
    resetBox(); setWho(who || null);
    const L = $("line"); L.className = who ? "" : "nar"; L.textContent = text;
    $("dlg").classList.add("nomore");
  }
  // 選單：回傳選了第幾個
  function menu(prompt, opts, who) {
    return new Promise(res => {
      setIdle(prompt, who);
      const box = $("choices"); box.classList.add("show");
      opts.forEach((o, i) => {
        if (typeof o === "string") o = { label: o };
        const b = el("button", "btn " + (o.cls || "")); b.type = "button"; b.textContent = o.label; b.disabled = !!o.disabled;
        b.addEventListener("click", e => { e.stopPropagation(); resetBox(); $("dlg").classList.remove("nomore"); res(i); });
        box.appendChild(b);
      });
    });
  }
  async function say(lines) {
    for (const ln of lines || []) {
      if (ln.choice) {
        const i = await menu("（你會怎麼說？）", ln.choice, "你");
        await showLine({ w: "你", t: ln.choice[i] });
        if (ln.replies && ln.replies[i]) await say(ln.replies[i]);
      } else await showLine(ln);
    }
  }

  /* ---------------- 彈出視窗 ---------------- */
  function modal(html) {
    return new Promise(res => {
      const m = $("modal"); m.innerHTML = `<div class="sheet fade">${html}</div>`; m.classList.add("show");
      m.querySelectorAll("[data-close]").forEach(b => b.addEventListener("click", e => {
        e.stopPropagation(); m.classList.remove("show"); m.innerHTML = ""; res(b.dataset.close);
      }));
    });
  }
  const stampHTML = (st, big) => `<span class="stamp${big ? " big" : ""}"><b>${st.text}</b><small>${st.sub}</small></span>`;
  const STAMPS = () => D.chapters.map(c => ({ id: c.id, ...c.stamp })).concat([{ id: "finale", text: "至美", sub: "至美橋" }]);
  function allCards() {
    const list = [];
    D.chapters.forEach(c => { c.cards.forEach(x => list.push(x)); Object.values(c.extraCards).forEach(x => list.push(x)); });
    list.push(D.egg.card); return list;
  }
  const cardHTML = (c, cls) => `<div class="card ${cls || ""}"><div class="ci">${c.icon}</div><b>${c.name}</b>${c.text}</div>`;
  function passportHTML() {
    const stamps = STAMPS().map(s => S.stamps.includes(s.id) ? stampHTML(s) : `<span class="stamp empty"><b>？</b><small>${s.sub}</small></span>`).join("");
    const cards = allCards();
    const got = cards.filter(c => S.cards.includes(c.id)).length;
    const cardsHTML = cards.map(c => S.cards.includes(c.id) ? cardHTML(c) : `<div class="card lock"><div class="ci">？</div><b>還沒拿到</b>&nbsp;</div>`).join("");
    const titles = Object.keys(D.titles).map(t => `<span class="${S.titles.includes(t) ? "" : "lock"}" title="${D.titles[t]}">${S.titles.includes(t) ? "🏅 " + t : "🔒 " + D.titles[t]}</span>`).join("");
    return `<h3>南院夜遊護照</h3>
      <p>持照人：<b>${escapeHTML(playerName())}</b></p>
      <h4>印章（${S.stamps.length} / 5）</h4><div class="stamps">${stamps}</div>
      <h4>收藏卡（${got} / ${cards.length}）</h4><div class="cards">${cardsHTML}</div>
      <h4>稱號</h4><div class="titles">${titles}</div>`;
  }
  function escapeHTML(s) { return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
  $("passBtn").addEventListener("click", e => {
    e.stopPropagation(); if ($("modal").classList.contains("show")) return;
    modal(passportHTML() + `<button class="btn primary close" data-close="1" type="button">關上護照</button>`);
  });

  /* =========================================================
     標題畫面
     ========================================================= */
  let busy = false;
  function titleScreen() {
    busy = false; setPlace("南院夜遊記"); updateTop();
    const brushes = ["moyun", "caimo", "feibai"].map(k => `<span style="width:60px;display:inline-block">${strokeIcon(k, true)}</span>`).join("");
    setScene(`<div class="titlebox fade">
        <div class="sub">${D.subtitle}</div>
        <h1>${D.title}</h1>
        <h2>${D.titleSub}</h2>
        <div class="brushes">${brushes}</div>
        <label for="nick">幫自己取個暱稱（可以不填）</label>
        <input id="nick" maxlength="8" placeholder="${D.defaultName}" value="${escapeHTML(S.name)}" autocomplete="off">
        ${S.started ? `<button class="btn primary" id="go" type="button">繼續夜遊</button>
                       <button class="btn ghost" id="restart" type="button">從頭開始</button>`
                    : `<button class="btn primary" id="go" type="button">開始夜遊</button>`}
      </div>`);
    setIdle("閉館後的南院，好像有什麼事發生了……（右上角 🔇 可以開音樂）");
    const nick = () => { S.name = $("nick").value.trim().slice(0, 8); save(); };
    $("go").addEventListener("click", () => { nick(); if (S.started && S.intro) goCorridor(); else { S.started = true; save(); runPrologue(); } });
    const r = $("restart");
    if (r) r.addEventListener("click", async () => {
      const i = await menu("確定要清掉進度，從頭開始嗎？", [{ label: "確定，從頭開始", cls: "primary" }, { label: "不要，回去" }]);
      if (i === 0) { const name = $("nick") ? $("nick").value.trim() : S.name; S = fresh(); S.name = name; S.started = true; save(); updateTop(); runPrologue(); }
      else setIdle("閉館後的南院，好像有什麼事發生了……");
    });
  }

  /* =========================================================
     序章：導覽大廳
     ========================================================= */
  async function runPrologue() {
    busy = true; const P = D.prologue; setPlace(P.place); updateTop();
    setScene(artSVG("hall") + `<button class="qilinbtn" id="qilin" type="button" aria-label="麒麟仔">🦒</button>`, true);
    const q = $("qilin"); q.classList.add("shake");
    await say(P.before);
    // 點麒麟仔三下
    await new Promise(res => {
      let n = 0; setIdle(P.tapText); tip("點麒麟仔 3 下");
      const ih = idle(() => qilin("點點我……我是說，點點那隻麒麟！"), () => { q.style.outline = "4px solid #d4a537"; });
      q.addEventListener("click", async e => {
        e.stopPropagation(); if (n >= 3) return; n++;
        q.classList.remove("shake"); void q.offsetWidth; q.classList.add("shake");
        tip(`點麒麟仔 ${3 - n} 下`); setIdle(P.tapReplies[n - 1], "麒麟仔"); ih.reset();
        if (n === 3) { ih.stop(); q.style.outline = ""; tip(""); await sleep(700); res(); }
      });
    });
    await say(P.after);
    await modal(`<h3>獲得：南院夜遊護照</h3>
      <p style="text-align:center">每找回一筆，就在護照上蓋一個章。<br>右上角的 📖 隨時可以打開看。</p>
      <div class="stamps" style="margin-top:12px">${STAMPS().map(s => `<span class="stamp empty"><b>？</b><small>${s.sub}</small></span>`).join("")}</div>
      <button class="btn primary close" data-close="1" type="button">收下護照</button>`);
    S.intro = true; save();
    goCorridor();
  }

  /* =========================================================
     走廊
     ========================================================= */
  function goCorridor() {
    busy = false; hideHint(); setPlace(D.corridor.place); updateTop();
    const C = D.corridor, n3 = D.chapters.filter(c => c.stroke && S.done[c.id]).length;
    const arches = D.chapters.map((c, i) => {
      const locked = c.needs && n3 < c.needs, done = S.done[c.id];
      return `<button class="arch${locked ? " locked" : ""}" data-i="${i}" type="button" style="background:${c.color}">
          <span class="ic">${locked ? "🔒" : c.icon}</span>
          <span class="nm">${c.no}<br>${c.name}</span>
          <span class="hl">${c.hall}${c.stroke ? "・找回「" + D.strokes[c.stroke].name + "」" : "・一樓"}</span>
          ${done ? `<span class="st">${stampHTML(c.stamp)}</span>` : ""}
        </button>`;
    }).join("");
    const all4 = doneCount() === 4;
    const extra = `<div class="extra">
        ${all4 ? `<button class="btn primary" id="toFinale" type="button">🌉 ${S.finale ? "再去一次至美橋" : "前往至美橋"}</button>` : ""}
        ${S.finale ? `<button class="btn" id="toEgg" type="button">✉️ 北院來的信</button>` : ""}
        <button class="btn ghost" id="toTitle" type="button">🏠 標題</button>
      </div>`;
    setScene(`<div class="corridor fade">${arches}${extra}</div>`);
    const line = all4 ? (S.finale ? "謝謝你找回南院！還想再逛逛嗎？" : C.allDone) : (doneCount() ? C.more : C.first);
    setIdle(line, "麒麟仔");
    $("scene").querySelectorAll(".arch").forEach(a => a.addEventListener("click", () => {
      if (busy) return;
      const c = D.chapters[+a.dataset.i];
      if (a.classList.contains("locked")) { qilin(C.locked); return; }
      runChapter(c).catch(err => { console.error(err); goCorridor(); });
    }));
    const f = $("toFinale"); if (f) f.addEventListener("click", () => { if (!busy) runFinale().catch(err => { console.error(err); goCorridor(); }); });
    const g = $("toEgg"); if (g) g.addEventListener("click", () => { if (!busy) runEgg().catch(err => { console.error(err); goCorridor(); }); });
    $("toTitle").addEventListener("click", () => { if (!busy) titleScreen(); });
  }

  /* =========================================================
     章節流程
     ========================================================= */
  async function runChapter(ch) {
    busy = true; hideHint();
    setPlace(`${ch.no}・${ch.name}`);
    setScene(artSVG(ch.hunt.art), true);
    await say(ch.intro);
    await huntStep(ch);
    const allQ = await questionStep(ch);
    const g = await GAMES[ch.game.type](ch) || {};
    const realFirst = await realStep(ch);
    const perfect = await quizStep(ch);
    setScene(artSVG(ch.hunt.art, spotsSVG(ch.hunt.spots).replace(/class="hs"/g, 'class="hs found"')), true);
    await say(ch.outro);

    // 獎勵
    const newCards = [], newTitles = [];
    ch.cards.forEach(c => { if (addCard(c)) newCards.push(c); });
    const X = ch.extraCards, extraGot = [];
    if (allQ) extraGot.push(X.allQ);
    if (realFirst) extraGot.push(X.real);
    const bonusOK = ch.id === "c4" ? perfect : !!g.bonus;
    if (bonusOK) extraGot.push(X.bonus);
    extraGot.forEach(c => { if (addCard(c)) newCards.push(c); });
    const t = ch.id === "c4" ? (perfect ? ch.title2 : null) : g.title;
    if (addTitle(t)) newTitles.push(t);
    S.done[ch.id] = true; addStamp(ch.id); S.askedAll[ch.id] = S.askedAll[ch.id] || allQ;
    if (D.chapters.every(c => S.askedAll[c.id]) && addTitle("好奇寶寶")) newTitles.push("好奇寶寶");
    save(); updateTop();

    const missing = [X.allQ, X.real, X.bonus].filter(c => !S.cards.includes(c.id));
    const strokeHTML = ch.stroke ? `<p style="text-align:center;margin:6px 0">找回了「<b style="color:${D.strokes[ch.stroke].color}">${D.strokes[ch.stroke].name}</b>」！<br>
        <span style="display:inline-block;width:120px">${strokeIcon(ch.stroke, true)}</span></p>` : "";
    await modal(`<h3>${ch.no} 完成！</h3>${strokeHTML}
      <div class="stamps">${stampHTML(ch.stamp, true)}</div>
      <h4>這次拿到的收藏卡</h4>
      <div class="cards">${newCards.length ? newCards.map(c => cardHTML(c, "new")).join("") : "<p>卡片都收集過了！</p>"}</div>
      ${newTitles.length ? `<h4>新稱號</h4><div class="titles">${newTitles.map(x => `<span>🏅 ${x}</span>`).join("")}</div>` : ""}
      ${missing.length ? `<p style="margin-top:10px;font-size:.78em;color:#6b5430">還有 ${missing.length} 張隱藏卡，可以再來挑戰（問完所有問題、真品任務一次答對、完成加分挑戰）。</p>` : ""}
      <button class="btn primary close" data-close="1" type="button">回到走廊</button>`);
    goCorridor();
  }

  /* ---------- 找熱點 ---------- */
  function huntStep(ch) {
    const H = ch.hunt, n = H.spots.length;
    setScene(artSVG(H.art, spotsSVG(H.spots)), true);
    return new Promise(res => {
      const found = new Set(); let lock = false;
      const left = () => `${H.tip}（${found.size} / ${n}）`;
      setIdle(left()); tip("找出 3 個線索");
      const nextI = () => H.spots.findIndex((s, i) => !found.has(i));
      const point = () => {
        const i = nextI(); if (i < 0) return;
        const g = $("scene").querySelector(`.hs[data-i="${i}"]`); if (!g || g.querySelector(".pointer")) return;
        g.classList.add("strong");
        const p = mk("text", { class: "pointer", x: 0, y: -8, "text-anchor": "middle" }); p.textContent = "👇"; g.appendChild(p);
        qilin("就在這裡！發光的地方～");
      };
      const arm = () => idle(() => { const i = nextI(); if (i >= 0) qilin(H.spots[i].dir); }, point);
      let ih = arm();
      $("scene").querySelectorAll(".hs").forEach(g => g.addEventListener("click", async e => {
        e.stopPropagation();
        const i = +g.dataset.i; if (lock || found.has(i)) return;
        lock = true; found.add(i); ih.stop(); hideHint();
        g.classList.remove("strong"); g.classList.add("found"); const p = g.querySelector(".pointer"); if (p) p.remove();
        await say(H.spots[i].lines);
        lock = false;
        if (found.size === n) { tip(""); res(); }
        else { setIdle(left()); ih = arm(); }
      }));
    });
  }

  /* ---------- 問問題（至少 2 題） ---------- */
  async function questionStep(ch) {
    const asked = new Set(), Q = ch.questions;
    while (true) {
      const opts = Q.map((q, i) => ({ label: (asked.has(i) ? "✓ " : "") + q.q, cls: asked.has(i) ? "done" : "" }));
      const canGo = asked.size >= 2;
      if (canGo) opts.push({ label: asked.size === Q.length ? "問完了，繼續 ▶" : "我問好了，繼續 ▶", cls: "primary" });
      const prompt = canGo ? "還想問什麼嗎？" : `你想問什麼？（至少再問 ${2 - asked.size} 題）`;
      const i = await menu(prompt, opts, "你");
      if (i === Q.length) break;
      asked.add(i);
      await showLine({ w: "你", t: Q[i].q });
      await say(Q[i].a);
    }
    return asked.size === Q.length;
  }

  /* ---------- 真品任務（DEMO：看示意圖作答） ---------- */
  async function realStep(ch) {
    const R = ch.real;
    setScene(artSVG(R.art), true);
    tip("真品任務（DEMO：看示意圖作答）");
    const wrong = new Set(); let first = true;
    while (true) {
      const i = await menu(R.q, R.o.map((o, k) => ({ label: o, cls: wrong.has(k) ? "wrong" : "", disabled: wrong.has(k) })), "墨姐姐");
      if (i === R.answer) break;
      first = false; wrong.add(i); qilin(R.hint);
    }
    tip("");
    await say(R.ok);
    return first;
  }

  /* ---------- 測驗（錯了看說明再答，沒有失敗） ---------- */
  async function quizStep(ch) {
    setScene(`<div class="quizbg fade"><div class="qi">${ch.icon}</div><div>${ch.no}・小測驗</div></div>`);
    let perfect = true;
    for (let qi = 0; qi < ch.quiz.length; qi++) {
      const Q = ch.quiz[qi], order = shuffle(Q.o.map((_, i) => i)), wrong = new Set();
      while (true) {
        const k = await menu(`第 ${qi + 1} 題：${Q.q}`, order.map(i => ({ label: Q.o[i], cls: wrong.has(i) ? "wrong" : "", disabled: wrong.has(i) })), "墨姐姐");
        const pick = order[k];
        if (pick === Q.answer) {
          const t = "答對了！" + Q.exp;
          await showLine({ w: "墨姐姐", t: [...t].length <= 25 ? t : "答對了！" });
          if ([...t].length > 25) await showLine({ w: "墨姐姐", t: Q.exp });
          break;
        }
        perfect = false; wrong.add(pick);
        await showLine({ w: "麒麟仔", t: "哞～不太對喔，聽墨姐姐說。" });
        await showLine({ w: "墨姐姐", t: Q.exp });
        await showLine({ w: "墨姐姐", t: "再選一次看看！" });
      }
    }
    return perfect;
  }

  /* =========================================================
     小遊戲
     ========================================================= */
  function gameShell(title) {
    setScene(`<div class="game fade"><h3>${title}</h3><div class="gbody"></div></div>`);
    const root = $("scene").querySelector(".game");
    return { root, body: root.querySelector(".gbody") };
  }

  // 拖放（也可以「點一下，再點目標」）。錯 3 次：選到的東西會把正確位置點亮。
  function dragGame(root, items, accept) {
    return new Promise(res => {
      const chips = [...root.querySelectorAll(".chip")], zones = [...root.querySelectorAll(".zone")];
      let sel = null, wrong = 0, placed = 0;
      const itemOf = c => items.find(i => i.id === c.dataset.id);
      const zoneFor = it => zones.find(z => accept(it, z.dataset.zone));
      const clearHot = () => zones.forEach(z => z.classList.remove("hot"));
      const select = c => {
        chips.forEach(x => x.classList.remove("sel")); sel = c; clearHot();
        if (c) { c.classList.add("sel"); if (wrong >= 3) zoneFor(itemOf(c)).classList.add("hot"); }
      };
      const ih = idle(
        () => qilin("先點一個，再點它要去的地方～"),
        () => { const c = chips.find(x => !x.classList.contains("placed")); if (c) { select(c); zoneFor(itemOf(c)).classList.add("hot"); qilin("看！發光的地方就是它的家。"); } });
      const drop = (c, z) => {
        const it = itemOf(c);
        if (accept(it, z.dataset.zone)) {
          c.classList.add("placed"); c.classList.remove("sel"); sel = null; clearHot();
          z.classList.add("got"); z.appendChild(el("span", "got", "✓ " + it.name));
          placed++; ih.reset(); hideHint();
          if (placed === items.length) { ih.stop(); setTimeout(() => res({ easy: wrong >= 3 }), 500); }
        } else {
          wrong++; z.classList.remove("shake"); void z.offsetWidth; z.classList.add("shake");
          qilin(wrong === 3 ? "哞～我幫你把正確的地方點亮！" : ["再想想看～", "好像不是這裡喔", "看看它的特徵！"][wrong % 3]);
          select(c);
        }
      };
      chips.forEach(c => c.addEventListener("pointerdown", e => {
        if (c.classList.contains("placed")) return;
        e.preventDefault(); try { c.setPointerCapture(e.pointerId); } catch (_) { }
        const sx = e.clientX, sy = e.clientY; let ghost = null;
        const move = ev => {
          if (!ghost && Math.hypot(ev.clientX - sx, ev.clientY - sy) > 8) { select(c); ghost = c.cloneNode(true); ghost.classList.add("ghost"); document.body.appendChild(ghost); }
          if (ghost) { ghost.style.left = ev.clientX + "px"; ghost.style.top = ev.clientY + "px"; }
        };
        const up = ev => {
          c.removeEventListener("pointermove", move); c.removeEventListener("pointerup", up); c.removeEventListener("pointercancel", up);
          if (ghost) {
            ghost.remove();
            const t = document.elementFromPoint(ev.clientX, ev.clientY), z = t && t.closest(".zone");
            if (z && root.contains(z)) drop(c, z);
          } else select(sel === c ? null : c);
        };
        c.addEventListener("pointermove", move); c.addEventListener("pointerup", up); c.addEventListener("pointercancel", up);
      }));
      zones.forEach(z => z.addEventListener("click", () => { if (sel) drop(sel, z); else qilin("先點一個要放的東西喔！"); }));
    });
  }

  const GAMES = {
    /* 第一章：佛像回家 ＋ 加分手印配對 */
    async buddhaMap(ch) {
      const G = ch.game, sh = gameShell(G.title);
      const board = el("div", "board");
      board.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none">${ART.asia()}<g id="route"></g></svg>`;
      G.zones.forEach(z => { const d = el("div", "zone", `<b>${z.name}</b>`); d.dataset.zone = z.id; d.style.left = z.x + "%"; d.style.top = z.y + "%"; board.appendChild(d); });
      const tray = el("div", "tray");
      shuffle(G.items).forEach(it => {
        const c = el("div", "chip", `<span class="av" style="width:30px;height:30px;font-size:16px;background:#b5462f">佛</span><span>${it.name}<br><small>${it.note}</small></span>`);
        c.dataset.id = it.id; tray.appendChild(c);
      });
      sh.body.append(board, tray, el("div", "gtip", "示意地圖，位置是大概的方向"));
      setIdle(G.tip);
      await dragGame(sh.root, G.items, (it, z) => it.zone === z);
      // 路線：從印度往外
      const pos = id => G.zones.find(z => z.id === id);
      const r = $("route"), I = pos("india");
      ["gandhara", "china", "sea"].forEach((id, k) => {
        const z = pos(id), mid = id === "china" ? `Q${(I.x + z.x) / 2 - 6} ${Math.min(I.y, z.y) - 18} ` : "L";
        const p = mk("path", { d: `M${I.x} ${I.y} ${mid}${z.x} ${z.y}`, stroke: "#c8372d", "stroke-width": 1.4, fill: "none", "stroke-dasharray": "1", "stroke-dashoffset": "1", pathLength: "1", style: `transition:stroke-dashoffset 1.2s ${k * .5}s` });
        r.appendChild(p); requestAnimationFrame(() => requestAnimationFrame(() => p.setAttribute("stroke-dashoffset", "0")));
      });
      await sleep(2000);
      await say(G.done);
      const B = G.bonus;
      const pick = await menu(B.ask, [{ label: "好，挑戰！", cls: "primary" }, { label: "先跳過" }], "麒麟仔");
      if (pick !== 0) return { bonus: false };
      const r2 = await GAMES.match(B);
      await say(B.done);
      return { bonus: true, title: r2.easy ? null : B.title2 };
    },

    /* 配對（手印） */
    async match(B) {
      const sh = gameShell(B.title);
      const items = B.pairs.map((p, i) => ({ id: "m" + i, name: p.b, zone: "z" + i }));
      const grid = el("div", "matchgrid");
      const left = el("div", "tray col"), right = el("div", "col");
      shuffle(B.pairs.map((p, i) => i)).forEach(i => { const c = el("div", "chip", B.pairs[i].a); c.dataset.id = "m" + i; left.appendChild(c); });
      shuffle(B.pairs.map((p, i) => i)).forEach(i => { const z = el("div", "zone static", `<b>${B.pairs[i].b}</b>`); z.dataset.zone = "z" + i; right.appendChild(z); });
      grid.append(left, right); sh.body.appendChild(grid);
      setIdle(B.tip);
      return dragGame(sh.root, items, (it, z) => it.zone === z);
    },

    /* 第二章：茶具分類 ＋ 點一碗宋茶 */
    async teaSort(ch) {
      const G = ch.game, sh = gameShell(G.title);
      const trays = el("div", "trays");
      G.zones.forEach(z => { const d = el("div", "zone static", `<b>${z.name}</b>`); d.dataset.zone = z.id; trays.appendChild(d); });
      const tray = el("div", "tray");
      shuffle(G.items).forEach(it => { const c = el("div", "chip", `<span style="font-size:1.3em">${it.icon}</span>${it.name}`); c.dataset.id = it.id; tray.appendChild(c); });
      sh.body.append(trays, tray, el("div", "gtip", "茶具圖示為示意"));
      setIdle(G.tip);
      await dragGame(sh.root, G.items, (it, z) => it.zone === z);
      await say(G.mid);
      const r = await whiskGame(G.whisk);
      await say(G.done);
      return { bonus: r.stars === 3, title: r.stars === 3 ? G.title2 : null };
    },

    /* 第三章：永字筆順 ＋ 寫一筆飛白 */
    async strokeOrder(ch) {
      const G = ch.game;
      await strokeGame(G);
      await say(G.mid);
      const r = await brushGame(G.brush);
      await say(G.done);
      return { bonus: r.great, title: r.great ? G.title2 : null };
    },

    /* 第四章：古今地圖對照 */
    async mapCompare(ch) {
      const G = ch.game;
      await mapGame(G);
      await say(G.done);
      return {};
    }
  };

  /* ---------- 點一碗宋茶（節奏點擊） ---------- */
  function whiskGame(W) {
    return new Promise(res => {
      const sh = gameShell(W.title);
      sh.body.innerHTML = `<div class="whisk">
          <div class="stars" id="wStars">☆☆☆</div>
          <div class="bowl" id="wBowl"><div class="foam" id="wFoam"></div><div class="beat" id="wBeat"></div></div>
          <div class="meter"><i id="wMeter"></i></div>
          <button class="btn primary" id="wBtn" type="button" style="min-width:200px;font-size:1.25em">刷！</button>
          <div class="gtip" id="wFb">光圈變最大的時候刷！</div>
        </div>`;
      setIdle(W.tip);
      let beat = W.beatMs, win = 170, good = 0, taps = 0, miss = 0, t0 = performance.now(), done = false, easy = false;
      const beatEl = $("wBeat"), foam = $("wFoam"), meter = $("wMeter"), fb = $("wFb");
      const loop = now => {
        if (done || !document.body.contains(beatEl)) return;
        const ph = ((now - t0) % beat) / beat;
        beatEl.style.transform = `scale(${(.55 + .6 * ph).toFixed(3)})`; beatEl.style.opacity = (.3 + .7 * ph).toFixed(2);
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
      const slow = () => { if (easy) return; easy = true; beat = 1150; win = 320; t0 = performance.now(); qilin("我把節奏放慢了，慢慢來～"); };
      const ih = idle(() => qilin("看金色光圈變最大的時候，點「刷！」"), slow);
      const hit = e => {
        if (e) e.stopPropagation();
        if (done) return;
        const now = performance.now(), ph = (now - t0) % beat, d = Math.min(ph, beat - ph);
        taps++;
        if (d <= win) { good++; fb.textContent = ["好！白沫變細了 ✨", "漂亮！", "繼續！", "就是這樣！"][good % 4]; }
        else { miss++; fb.textContent = "差一點，等光圈最大再刷！"; if (miss === 3) slow(); }
        const p = Math.min(1, good / W.need);
        foam.style.opacity = p.toFixed(2); foam.style.transform = `scale(${(.4 + .6 * p).toFixed(2)})`; meter.style.width = (p * 100) + "%";
        ih.reset();
        if (good >= W.need) {
          done = true; ih.stop();
          const r = good / taps, stars = r >= .8 ? 3 : r >= .6 ? 2 : 1;
          $("wStars").textContent = "★".repeat(stars) + "☆".repeat(3 - stars);
          fb.textContent = stars === 3 ? "三顆星！白沫又白又久！" : "完成！白沫打好了！";
          setTimeout(() => res({ stars }), 1500);
        }
      };
      $("wBtn").addEventListener("click", hit);
      $("wBowl").addEventListener("pointerdown", hit);
    });
  }

  /* ---------- 永字筆順 ---------- */
  function strokeGame(G) {
    return new Promise(res => {
      const sh = gameShell(G.title);
      const board = el("div", "board");
      const ghost = G.strokes.map(s => `<path d="${s.d}" stroke="#e4dccb" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`).join("");
      board.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet"><rect x="6" y="2" width="88" height="96" fill="#fbf8f0" stroke="#c9b99a" stroke-width=".6"/>
        <path d="M50 2 V98 M6 50 H94" stroke="#e9c9c3" stroke-width=".4" stroke-dasharray="1.5 1.5"/>${ghost}<g id="sdraw"></g></svg>`;
      const tray = el("div", "tray");
      shuffle(G.strokes.map((s, i) => i)).forEach(i => { const c = el("button", "chip", G.strokes[i].name); c.type = "button"; c.dataset.k = i; tray.appendChild(c); });
      sh.body.append(board, tray, el("div", "gtip", `「${G.char}」字筆畫為示意`));
      setIdle(G.tip);
      let k = 0, wrong = 0;
      const chips = [...tray.children];
      const hl = () => { chips.forEach(c => c.classList.remove("sel")); const c = chips.find(x => +x.dataset.k === k); if (c) c.classList.add("sel"); };
      const ih = idle(() => qilin(`下一筆是「${G.strokes[k].name}」，找找看！`), () => { hl(); qilin("發光的就是下一筆！"); });
      chips.forEach(c => c.addEventListener("click", () => {
        const i = +c.dataset.k;
        if (i === k) {
          const p = mk("path", { d: G.strokes[i].d, stroke: "#1d1d1d", "stroke-width": 7, fill: "none", "stroke-linecap": "round", "stroke-linejoin": "round", pathLength: 1, "stroke-dasharray": 1, "stroke-dashoffset": 1, style: "transition:stroke-dashoffset .6s" });
          $("sdraw").appendChild(p); requestAnimationFrame(() => requestAnimationFrame(() => p.setAttribute("stroke-dashoffset", 0)));
          c.classList.remove("sel"); c.classList.add("placed"); c.disabled = true; k++; ih.reset(); hideHint();
          if (wrong >= 3) hl();
          if (k === G.strokes.length) { ih.stop(); setTimeout(() => res({ easy: wrong >= 3 }), 900); }
        } else {
          wrong++; c.classList.remove("shake"); void c.offsetWidth; c.classList.add("shake");
          qilin(wrong >= 3 ? "我幫你把下一筆點亮了！" : "順序不太對喔，先寫上面的。");
          if (wrong >= 3) hl();
        }
      }));
    });
  }

  /* ---------- 寫一筆飛白（手指畫，越快越有飛白） ---------- */
  function brushGame(B) {
    return new Promise(res => {
      const sh = gameShell(B.title);
      sh.body.innerHTML = `<div class="canvaswrap"><canvas id="bc"></canvas></div><div class="gtip" id="bFb">從左邊的紅點開始，快快畫到右邊！</div>`;
      setIdle(B.tip);
      const cv = $("bc"), wrap = cv.parentElement, fb = $("bFb");
      let ctx, W = 0, H = 0, dpr = 1;
      let thr = .85, minCover = .55, easy = false, tries = 0, over = false;
      const size = () => {
        const r = wrap.getBoundingClientRect(); dpr = window.devicePixelRatio || 1;
        W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr;
        ctx = cv.getContext("2d"); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); guide();
      };
      const guide = () => {
        ctx.clearRect(0, 0, W, H);
        ctx.save(); ctx.setLineDash([10, 8]); ctx.strokeStyle = "#c9b99a"; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(W * .1, H * .5); ctx.lineTo(W * .9, H * .5); ctx.stroke(); ctx.restore();
        ctx.fillStyle = "#b8322a"; ctx.beginPath(); ctx.arc(W * .1, H * .5, 9, 0, Math.PI * 2); ctx.fill();
      };
      requestAnimationFrame(size);
      const onRs = () => { if (!document.contains(cv)) { window.removeEventListener("resize", onRs); return; } if (!over) size(); };
      window.addEventListener("resize", onRs);
      let last = null, fastLen = 0, totLen = 0, minX = 1e9, maxX = -1e9, drawing = false, bristles = [];
      const newBristles = () => Array.from({ length: 16 }, (_, j) => ({ o: (j / 15 - .5) + (Math.random() - .5) * .03, w: .05 + Math.random() * .05, on: Math.random() < .8 }));
      const pos = e => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top, t: performance.now() }; };
      const seg = (a, b) => {
        const dist = Math.hypot(b.x - a.x, b.y - a.y); if (dist < .5) return;
        const sp = dist / Math.max(1, b.t - a.t), bw = Math.max(18, Math.min(34, H * .14));
        totLen += dist; minX = Math.min(minX, a.x, b.x); maxX = Math.max(maxX, a.x, b.x);
        const nx = -(b.y - a.y) / dist, ny = (b.x - a.x) / dist;
        ctx.strokeStyle = "#1d1d1d"; ctx.lineCap = "round";
        if (sp > thr) {
          fastLen += dist;
          // 每根筆毛有自己的「沾墨／乾掉」狀態，偶爾才切換，畫出一條條長長的白絲
          const steps = Math.max(1, Math.ceil(dist / 3));
          ctx.lineCap = "butt";
          for (let k = 0; k < steps; k++) {
            const t1 = k / steps, t2 = (k + 1) / steps;
            const x1 = a.x + (b.x - a.x) * t1, y1 = a.y + (b.y - a.y) * t1, x2 = a.x + (b.x - a.x) * t2, y2 = a.y + (b.y - a.y) * t2;
            bristles.forEach(br => {
              if (Math.random() < (br.on ? .025 : .06)) br.on = !br.on;
              if (!br.on) return;
              ctx.lineWidth = br.w * bw;
              ctx.beginPath(); ctx.moveTo(x1 + nx * br.o * bw, y1 + ny * br.o * bw); ctx.lineTo(x2 + nx * br.o * bw, y2 + ny * br.o * bw); ctx.stroke();
            });
          }
          ctx.lineCap = "round";
        } else {
          ctx.lineWidth = bw; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      };
      const ih = idle(() => qilin("按住紅點，咻——快快往右畫！"), () => { if (!easy) { easy = true; thr = .45; minCover = .4; } qilin("我把要求放鬆了，再試一次！"); });
      cv.addEventListener("pointerdown", e => {
        if (over) return; e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (_) { }
        guide(); bristles = newBristles(); last = pos(e); drawing = true; fastLen = 0; totLen = 0; minX = 1e9; maxX = -1e9; ih.reset();
      });
      cv.addEventListener("pointermove", e => { if (!drawing) return; const p = pos(e); seg(last, p); last = p; });
      const end = () => {
        if (!drawing) return; drawing = false;
        const cover = (maxX - minX) / W, ratio = totLen ? fastLen / totLen : 0;
        if (cover >= minCover && ratio >= .5) {
          over = true; ih.stop();
          const great = ratio >= .75 && !easy;
          fb.textContent = great ? "太漂亮了！白絲像在飛！" : "寫出飛白了！";
          setTimeout(() => res({ great }), 1500);
          return;
        }
        tries++;
        fb.textContent = cover < minCover ? "要畫長一點，從左畫到右！" : "再快一點，飛白就會出來！";
        if (tries >= 3 && !easy) { easy = true; thr = .45; minCover = .4; qilin("我幫你把要求放鬆一點！"); }
        setTimeout(() => { if (!over) guide(); }, 1100);
      };
      cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end);
    });
  }

  /* ---------- 古今地圖對照 ---------- */
  function mapGame(G) {
    return new Promise(res => {
      const sh = gameShell(G.title);
      sh.body.innerHTML = `<div class="cmp" id="cmp">
          <div class="layer"><svg viewBox="0 0 100 100" preserveAspectRatio="none">${ART.newmap()}</svg></div>
          <div class="layer" id="oldL"><svg viewBox="0 0 100 100" preserveAspectRatio="none">${ART.oldmap(false)}</svg></div>
          <div class="handle" id="hd"><b>⇆</b></div>
          <span class="lbl" style="left:6px">古地圖</span><span class="lbl" style="right:6px">今天</span>
        </div><div class="gtip">地圖為示意，不是真實比例</div>`;
      setIdle(G.tip);
      const cmp = $("cmp"), oldL = $("oldL"), hd = $("hd");
      const found = new Set(); let pos = 88, lock = false;
      const btns = G.spots.map((s, i) => {
        const b = el("button", "spot"); b.type = "button"; b.style.left = s.x + "%"; b.style.top = s.y + "%"; b.setAttribute("aria-label", s.name); b.dataset.i = i;
        cmp.appendChild(b); return b;
      });
      const setPos = p => {
        pos = Math.max(0, Math.min(100, p));
        oldL.style.clipPath = `inset(0 ${100 - pos}% 0 0)`; hd.style.left = pos + "%";
        btns.forEach((b, i) => { b.style.visibility = (G.spots[i].x > pos || found.has(i)) ? "visible" : "hidden"; });
      };
      setPos(pos);
      let drag = false;
      const at = e => { const r = cmp.getBoundingClientRect(); return (e.clientX - r.left) / r.width * 100; };
      cmp.addEventListener("pointerdown", e => { if (e.target.closest(".spot")) return; drag = true; try { cmp.setPointerCapture(e.pointerId); } catch (_) { } setPos(at(e)); ih.reset(); });
      cmp.addEventListener("pointermove", e => { if (drag) setPos(at(e)); });
      cmp.addEventListener("pointerup", () => { drag = false; }); cmp.addEventListener("pointercancel", () => { drag = false; });
      const nextI = () => G.spots.findIndex((s, i) => !found.has(i));
      const ih = idle(
        () => qilin("把紅色把手往左拉，看看今天的地圖！"),
        () => { const i = nextI(); if (i < 0) return; setPos(G.spots[i].x - 15); btns[i].classList.add("strong"); qilin("那個發光的圈圈，就是還在的地方！"); });
      btns.forEach((b, i) => b.addEventListener("click", async e => {
        e.stopPropagation(); if (lock || found.has(i)) return;
        lock = true; found.add(i); b.classList.add("found"); b.textContent = "✓"; ih.reset(); hideHint();
        await showLine({ w: "桃城仔", t: `${G.spots[i].name}：${G.spots[i].say}`.slice(0, 25) });
        lock = false;
        if (found.size === G.spots.length) { ih.stop(); res(); }
        else setIdle(`${G.tip}（${found.size} / ${G.spots.length}）`);
      }));
    });
  }

  /* =========================================================
     終章：點亮至美橋
     ========================================================= */
  async function runFinale() {
    busy = true; hideHint();
    const F = D.finale; setPlace(F.place);
    setScene(`<div class="finale fade"><svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" id="fsvg"><g id="fbg">${ART.bridge()}</g><g id="fpaths"></g></svg></div>`, true);
    await say(F.intro);
    const P = [
      { d: "M7 53 Q19 41 31 53", c: "#1d1d1d", n: "墨韻" },
      { d: "M39 59 Q50 48 61 59", c: "#c8372d", n: "彩墨" },
      { d: "M69 49 Q81 36 93 49", c: "#8fc4d4", n: "飛白" }
    ];
    const lit = [false, false, false];
    for (let i = 0; i < 3; i++) {
      setIdle(`${F.traceTip}（第 ${i + 1} 筆：${P[i].n}）`);
      await tracePath(P[i]);
      lit[i] = true; $("fbg").innerHTML = ART.bridge(lit);
      qilin(`「${P[i].n}」回來了！`, 2500);
      await sleep(700);
    }
    await longPress(F.sealTip);
    S.finale = true; addStamp("finale"); const newT = addTitle(F.endTitle); save(); updateTop();
    await say(F.after);
    const cards = allCards();
    const r = await modal(`<h3>天亮了！南院找回顏色了</h3>
      <p style="text-align:center">謝謝你，${escapeHTML(playerName())}。<br>${newT ? `你得到稱號「<b>${F.endTitle}</b>」！` : ""}</p>
      ${passportHTML().replace("<h3>南院夜遊護照</h3>", "")}
      <p style="margin-top:10px;font-size:.8em">收藏卡 ${S.cards.length} / ${cards.length} 張。走廊上的展廳可以再玩，把隱藏卡找齊！</p>
      <button class="btn primary close" data-close="egg" type="button">✉️ 咦？有一封北院寄來的信</button>
      <button class="btn close" data-close="back" type="button">回到走廊</button>`);
    if (r === "egg") return runEgg();
    goCorridor();
  }

  function tracePath(p) {
    return new Promise(res => {
      const svg = $("fsvg"), g = $("fpaths");
      const guide = mk("path", { d: p.d, stroke: "#8a8a8a", "stroke-width": 1.4, "stroke-dasharray": "2 2", fill: "none" });
      const litp = mk("path", { d: p.d, stroke: p.c, "stroke-width": 4.5, "stroke-linecap": "round", fill: "none", pathLength: 1, "stroke-dasharray": 1, "stroke-dashoffset": 1, opacity: 0 });
      g.append(guide, litp);
      const len = guide.getTotalLength(), N = 24;
      const pts = Array.from({ length: N + 1 }, (_, i) => guide.getPointAtLength(len * i / N));
      const dot = mk("circle", { cx: pts[0].x, cy: pts[0].y, r: 2.8, fill: p.c, stroke: "#fff", "stroke-width": .8 });
      const pulse = mk("circle", { cx: pts[0].x, cy: pts[0].y, r: 2.8, fill: "none", stroke: "#d4a537", "stroke-width": .8, class: "ring", style: "transform-box:fill-box;transform-origin:center;animation:hsPulse 1.4s infinite" });
      g.append(pulse, dot);
      let prog = 0, down = false, demo = null, finished = false;
      const toSvg = e => { const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; return pt.matrixTransform(svg.getScreenCTM().inverse()); };
      const near = (i, q) => i <= N && Math.hypot(pts[i].x - q.x, pts[i].y - q.y) < 7;
      const onDown = e => { e.preventDefault(); down = true; try { svg.setPointerCapture(e.pointerId); } catch (_) { } onMove(e); };
      const onMove = e => {
        if (!down || finished) return;
        const q = toSvg(e);
        while (prog < N) { if (near(prog + 1, q)) prog++; else if (near(prog + 2, q)) prog += 2; else break; }
        prog = Math.min(prog, N);
        litp.setAttribute("stroke-dashoffset", (1 - prog / N).toFixed(3)); if (prog > 0) litp.setAttribute("opacity", 1);
        if (prog > 0) ih.reset();
        if (prog >= N - 1) finish();
      };
      const onUp = () => { down = false; };
      const finish = () => {
        finished = true; ih.stop(); if (demo) demo.remove();
        litp.setAttribute("stroke-dashoffset", 0); litp.setAttribute("opacity", 1); guide.remove(); dot.remove(); pulse.remove();
        svg.removeEventListener("pointerdown", onDown); svg.removeEventListener("pointermove", onMove);
        svg.removeEventListener("pointerup", onUp); svg.removeEventListener("pointercancel", onUp);
        res();
      };
      svg.addEventListener("pointerdown", onDown); svg.addEventListener("pointermove", onMove);
      svg.addEventListener("pointerup", onUp); svg.addEventListener("pointercancel", onUp);
      const ih = idle(
        () => qilin("從圓點開始，沿著虛線畫過去！"),
        () => {
          qilin("跟著發光的小點畫！");
          if (demo) demo.remove();
          demo = mk("circle", { r: 2, fill: "#d4a537" }); g.appendChild(demo);
          let t0 = performance.now();
          const run = now => { if (finished || !demo.isConnected) return; const k = ((now - t0) % 2000) / 2000; const pt = guide.getPointAtLength(len * k); demo.setAttribute("cx", pt.x); demo.setAttribute("cy", pt.y); requestAnimationFrame(run); };
          requestAnimationFrame(run);
        });
    });
  }

  function longPress(text) {
    return new Promise(res => {
      setIdle(text);
      const b = el("button", "sealbtn"); b.type = "button"; b.setAttribute("aria-label", "長按蓋印");
      b.innerHTML = `<svg viewBox="0 0 110 110">
        <circle cx="55" cy="55" r="50" fill="rgba(255,255,255,.85)" stroke="#e8dcc0" stroke-width="6"/>
        <circle id="sealRing" cx="55" cy="55" r="50" fill="none" stroke="#b8322a" stroke-width="6" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" transform="rotate(-90 55 55)"/>
        <rect x="27" y="27" width="56" height="56" rx="6" fill="#b8322a"/>
        <text x="55" y="54" text-anchor="middle" font-size="19" fill="#fff" font-family="${KAI}" font-weight="700">嘉義</text>
        <text x="55" y="74" text-anchor="middle" font-size="12" fill="#fff">長按</text></svg>`;
      $("scene").appendChild(b);
      const ring = b.querySelector("#sealRing");
      let t0 = 0, raf = 0, done = false;
      const tick = now => {
        const p = Math.min(1, (now - t0) / 2000); ring.setAttribute("stroke-dashoffset", (1 - p).toFixed(3));
        if (p >= 1) { finish(); return; } raf = requestAnimationFrame(tick);
      };
      const start = e => { e.preventDefault(); if (done) return; try { b.setPointerCapture(e.pointerId); } catch (_) { } t0 = performance.now(); raf = requestAnimationFrame(tick); ih.reset(); };
      const stop = () => { if (done || !t0) return; cancelAnimationFrame(raf); t0 = 0; ring.setAttribute("stroke-dashoffset", 1); qilin("要按住不放，數到二喔！", 3000); };
      const finish = () => {
        done = true; ih.stop(); b.remove();
        const svg = $("fsvg");
        const st = mk("g", { transform: "translate(50 20) rotate(-8)" });
        st.innerHTML = `<rect x="-11" y="-11" width="22" height="22" rx="2" fill="none" stroke="#b8322a" stroke-width="1.8"/>
          <text y="-1" text-anchor="middle" font-size="7" fill="#b8322a" font-family="${KAI}" font-weight="700">嘉義</text>
          <text y="7" text-anchor="middle" font-size="4" fill="#b8322a">南院落款</text>`;
        svg.appendChild(st);
        setTimeout(res, 900);
      };
      b.addEventListener("pointerdown", start); b.addEventListener("pointerup", stop);
      b.addEventListener("pointerleave", stop); b.addEventListener("pointercancel", stop);
      b.addEventListener("contextmenu", e => e.preventDefault());
      const ih = idle(() => qilin("按住紅色印章不要放開！"), () => qilin("手指按住印章，等紅圈繞一圈～"));
    });
  }

  /* =========================================================
     彩蛋：北院來的客人（沿用原型三寶）
     ========================================================= */
  async function runEgg() {
    busy = true; hideHint();
    const E = D.egg;
    await modal(`<h3>✉️ 北院寄來的信</h3><div class="letter">${E.letter.map(l => escapeHTML(l.replace(/小導覽員/g, playerName()))).join("<br>")}</div>
      <button class="btn primary close" data-close="1" type="button">打開看看</button>`);
    setPlace("彩蛋・北院來的客人");
    for (const T of E.treasures) {
      relicScene(T);
      await say(T.hello);
      await relicHunt(T);
      await say(T.found);
    }
    setScene(`<div class="quizbg fade"><div class="qi">🥬🥩🏺</div><div>北院來的客人</div></div>`);
    await say(E.end);
    const isNew = addCard(E.card); S.egg = true; save();
    await modal(`<h3>彩蛋完成！</h3><div class="cards">${cardHTML(E.card, isNew ? "new" : "")}</div>
      <button class="btn primary close" data-close="1" type="button">回到走廊</button>`);
    goCorridor();
  }
  function relicScene(T) {
    const bugs = T.bugs ? `<img class="bug" src="assets/bug.png" alt="" style="left:46%;top:18%">
      <img class="bug" src="assets/bug.png" alt="" style="left:12%;top:8%;transform:scaleX(-1)">` : "";
    const spots = T.spots.map((s, i) => `<button class="spot" type="button" data-i="${i}" aria-label="${s.label}" style="left:${s.x}%;top:${s.y}%"></button>`).join("");
    setScene(`<div class="showcase fade" id="case"><div class="relic" id="relic"><img class="main" src="${T.img}" alt="${T.name}">${bugs}${spots}</div></div>`, "示意圖（沿用原型插圖）");
    setPlace("彩蛋・" + T.name);
    fitRelic(T);
  }
  let fitting = null;
  function fitRelic(T) {
    fitting = T;
    const c = $("case"), r = $("relic"); if (!c || !r) return;
    const cw = c.clientWidth - 20, chh = c.clientHeight - 20, ar = T.w / T.h;
    let w = cw, h = cw / ar; if (h > chh) { h = chh; w = h * ar; }
    r.style.width = w + "px"; r.style.height = h + "px";
  }
  window.addEventListener("resize", () => { if (fitting && $("relic")) fitRelic(fitting); });
  function relicHunt(T) {
    return new Promise(res => {
      const found = new Set();
      setIdle(`找找看${T.name}的秘密，點發光的圈圈！（0 / ${T.spots.length}）`);
      const btns = [...$("relic").querySelectorAll(".spot")];
      const ih = idle(() => qilin("仔細看看，哪裡有發光的圈圈？"), () => { const b = btns.find((x, i) => !found.has(i)); if (b) { b.style.borderWidth = "6px"; qilin("就是那個圈圈！"); } });
      btns.forEach((b, i) => b.addEventListener("click", e => {
        e.stopPropagation(); if (found.has(i)) return;
        found.add(i); b.classList.add("found"); ih.reset();
        qilin(`找到了：${T.spots[i].label}！`, 2500);
        setIdle(`找找看${T.name}的秘密，點發光的圈圈！（${found.size} / ${T.spots.length}）`);
        if (found.size === T.spots.length) { ih.stop(); setTimeout(res, 600); }
      }));
    });
  }

  /* ---------------- 開始 ---------------- */
  updateTop();
  titleScreen();
})();
