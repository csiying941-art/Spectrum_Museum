'use strict';
/* =====================================================================
   光譜博物館 main.js（three.js r128）
   結構：設定 → 工具 → CSV 題庫 → 角色/寵物 → 準備廳 → 博物館 → 問答 → 結算 → 主迴圈
   ===================================================================== */

/* ---------------------------- 設定 ---------------------------- */
const CONFIG = {
  triggerRadius: 4.2,   // 策展人觸發半徑
  moveSpeed: 6.5,
  playerR: 0.45,        // 玩家碰撞半徑
  perZoneMin: 2,        // 每區抽題下限
  perZoneMax: 3,        // 每區抽題上限（一局共 12～18 題）
  hintFactor: 0.5,      // 使用提示後答對，只得一半分
};

const ZONES = [
  { name: '史前陶藝廳', color: 0xffb86c, css: '#ffb86c', curator: '陶土策展人', robe: 0xb5651d, topic: '彩陶紋飾與聚落生活' },
  { name: '青銅禮器廳', color: 0xd99b26, css: '#d99b26', curator: '禮儀策展人', robe: 0x6b4f1d, topic: '祭祀制度與銘文演變' },
  { name: '絲路貿易廳', color: 0xff8c42, css: '#ff8c42', curator: '商隊策展人', robe: 0xa6481b, topic: '路線節點與物產交換' },
  { name: '航海羅盤廳', color: 0x4ea8de, css: '#4ea8de', curator: '航海策展人', robe: 0x1d4e7a, topic: '季風與天文導航' },
  { name: '印刷書法廳', color: 0xf4f1de, css: '#f4f1de', curator: '典籍策展人', robe: 0x7a6e4e, topic: '活字演進與文獻保存' },
  { name: '現代設計廳', color: 0x9b5de5, css: '#9b5de5', curator: '數位策展人', robe: 0x4b2a86, topic: '工業設計與文化轉譯' },
];


const LOOKS = {
  director: { skin: 0xf0cfae, hair: 0xeeeeee, style: 'short', hat: 'none', beard: 'stache', glasses: 1, w: 1.05, h: 1.02 },
  clerk: { skin: 0xe8b48a, hair: 0xc0392b, style: 'bun', hat: 'none', beard: 'none', glasses: 0, w: 1, h: 0.98 },
};
const EXTRA = [
  { look: { skin: 0xe0a77a, hair: 0x3b2a1a, style: 'short', hat: 'band', beard: 'none', glasses: 0, w: 1.14, h: 0.96 },
    bye: ['哇，全部答對！{n}，你對陶器的瞭解真是讓我「陶」醉。這一區就交給你了，下次見！', '不錯喔，{n}！已經掌握大半了。回頭看看錯題的解析，陶土越捏越好看。再見啦！', '別灰心，{n}。我剛學陶的時候，捏出來的杯子還會漏水呢！多看幾次就會了，加油，下次見！'] },
  { look: { skin: 0xf3d3b0, hair: 0xdddddd, style: 'bun', hat: 'crown', beard: 'full', glasses: 0, w: 1.0, h: 1.06 },
    bye: ['禮數周全、對答如流，{n}，老夫佩服！願你一路順遂，後會有期。', '大致不差，{n}。把銘文與禮制再看兩遍，必能更上層樓。慢走！', '失敗為成功之鼎……呃，之母。{n}，慢慢來，下一關一定更好，老夫等你再來！'] },
  { look: { skin: 0xc68642, hair: 0x222222, style: 'short', hat: 'turban', beard: 'stache', glasses: 0, w: 1.05, h: 1.0 },
    bye: ['一路平安，{n}！你是我見過最聰明的旅人，願駱駝與好運與你同行！', '路走得不錯呢，{n}！偶爾繞點遠路也沒關係，看看解析，下一段旅程會更順。再會！', '沙漠裡迷路是常有的事，{n}。商隊的新手也是這樣一步步走出來的，繼續出發吧！'] },
  { look: { skin: 0xd9a066, hair: 0x777777, style: 'short', hat: 'cap', beard: 'full', glasses: 0, w: 1.1, h: 1.04 },
    bye: ['滿分的水手！{n}，順風順水，期待在下一片海域與你重逢，揚帆出發吧！', '航向正確，只是偶爾偏了一點點。{n}，看看解析校正羅盤，一路順風！', '風浪大了點，但每位船長都翻過船。{n}，收好羅盤，下次一定能靠岸！'] },
  { look: { skin: 0xfbe3cf, hair: 0x8a8a99, style: 'long', hat: 'none', beard: 'none', glasses: 1, w: 0.9, h: 0.98 },
    bye: ['字字珠璣，全部答對！{n}，書香滿身的你一定是出色的導覽員。後會有期。', '已經很不錯了，{n}。翻翻錯題的解析，知識會更牢固。我們下次見。', '不要氣餒，{n}。讀書貴在持之以恆，把解析當書籤夾起來，下次一定更好。'] },
  { look: { skin: 0x8d5524, hair: 0x9b5de5, style: 'spiky', hat: 'phones', beard: 'none', glasses: 0, w: 0.95, h: 1.0 },
    bye: ['滿分通關！{n}，你的設計腦袋根本是外掛，保持連線，下次見！', '載入成功 80%！{n}，再檢查一下錯題的 bug 就能升級完整版。登出前記得揮揮手～', '系統出現幾個錯誤，不過除錯就是進步的開始。{n}，重新整理一下心情，我相信你！'] },
];
ZONES.forEach((z, i) => Object.assign(z, EXTRA[i]));

const SOUV = [
  { id: 's1', icon: '🔖', name: '彩陶紋書籤', price: 10, zone: 1, desc: '燙印仰韶彩陶的旋渦紋飾' },
  { id: 's2', icon: '🏺', name: '迷你彩陶罐', price: 30, zone: 1, desc: '掌心大小，可以插一支筆' },
  { id: 's3', icon: '☕', name: '蛋殼黑陶馬克杯', price: 50, zone: 1, desc: '黑亮薄胎，向龍山文化致敬' },
  { id: 's4', icon: '🔑', name: '青銅小鼎鑰匙圈', price: 20, zone: 2, desc: '三足兩耳，問鼎中原隨身帶' },
  { id: 's5', icon: '🔏', name: '金文印章', price: 40, zone: 2, desc: '刻上鐘鼎文的你的名字' },
  { id: 's6', icon: '🐪', name: '駱駝商隊公仔', price: 35, zone: 3, desc: '載滿絲綢與香料的小駱駝' },
  { id: 's7', icon: '🧣', name: '絲路絲綢圍巾', price: 60, zone: 3, desc: '柔滑亮澤，來自東方的奢華' },
  { id: 's8', icon: '🗺️', name: '大航海貼紙組', price: 10, zone: 4, desc: '航線、風玫瑰與海怪' },
  { id: 's9', icon: '🧭', name: '黃銅小羅盤', price: 45, zone: 4, desc: '指針永遠找得到北方' },
  { id: 's10', icon: '⛵', name: '鄭和寶船模型', price: 70, zone: 4, desc: '附帆布與迷你旗幟' },
  { id: 's11', icon: '📖', name: '古籍線裝筆記本', price: 25, zone: 5, desc: '線裝書風格，適合寫筆記' },
  { id: 's12', icon: '🔤', name: '活字印刷印章組', price: 40, zone: 5, desc: '自己排版，蓋出專屬字句' },
  { id: 's13', icon: '🖌️', name: '毛筆書法禮盒', price: 55, zone: 5, desc: '含毛筆、墨條與小硯台' },
  { id: 's14', icon: '🧱', name: '包浩斯積木組', price: 45, zone: 6, desc: '圓、方、三角，基本形的遊戲' },
  { id: 's15', icon: '👜', name: '文創帆布袋', price: 25, zone: 6, desc: '傳統紋樣轉譯成現代圖案' },
];

/* 平面圖（參考花瓣形博物館）：中央圓形大廳 HUB，六間花瓣形展廳環繞，
   西側是入口大廳（館長），東側是結算廳（Forum），全部在同一層、同一個平台。
   座標：x 向東、z 向南（地圖上方＝北）。
   動線：入口大廳 → HUB → 花瓣展廳 → HUB → 結算廳 */
const LAYOUT = {
  hubR: 10, doorHalf: 1.7, wallH: 5,
  petalAngles: [150, 90, 30, -30, -90, -150],      // 展區 1～6：第1區在入口進來的左手邊（西北），順時針繞一圈
  petalProfile: [[9.85, 1.7], [12, 3.0], [15, 5.3], [18.5, 6.9], [22, 8.0], [25.5, 8.3], [28.5, 7.2], [30.6, 4.9], [31.6, 2.4], [32, 0]],
  curatorU: 21.5,
  corridorHalf: 1.7,
  lobby: { x0: -45, x1: -31, z0: -8, z1: 8 },
  forum: { x0: 31, x1: 45, z0: -8, z1: 8, cx: 38 },
  spawn: { x: -36.5, z: 0 },
  director: { x: -40.5, z: 0 },
};
const SHOP = { x0: 31, x1: 45, z0: 8, z1: 24, cx: 38, clerk: { x: 38, z: 23.2 } };
const rad = (d) => d * Math.PI / 180;
const petalDir = (i) => { const a = rad(LAYOUT.petalAngles[i]); return { dx: Math.cos(a), dz: -Math.sin(a) }; };
const petalPt = (i, u, v) => { const d = petalDir(i); return [u * d.dx - v * d.dz, u * d.dz + v * d.dx]; };
ZONES.forEach((z, i) => { const p = petalPt(i, LAYOUT.curatorU, 0); z.cx = p[0]; z.cz = p[1]; });

/* 館長獨白（換裝前） */
const TALK = [
  '歡迎來到光譜博物館！我是這裡的館長。',
  '博物館就要開幕了，可是六個展廳的「小知識卡」全部被弄亂了。我需要一位見習導覽員，幫我把它們整理好。',
  '每個展廳都有一位策展人。從入口大廳走進中央大廳，左手邊第一間就是第 1 區。依序回答他們的問題，就等於幫我把小知識放回正確的位置。',
  '遇到沒把握的題目，可以呼叫「導覽提示牌」。它會跑出來給你線索，不過用了提示，那題只能算一半分，金幣也只有一半喔。',
  '答對題目可以賺到金幣，到結算廳南側的「紀念品商店」就能買到紀念品。全部完成後，到東側結算廳找我領獎！',
  '先說好規則：成績 80 分以上，我會發「聘用書」正式聘用你；60～79 分，先發「待聘用通知書」；沒有達到 60 分的話，我可是會解僱你的……開玩笑的，大概啦。',
  '出發前，先替自己取個名字、調整身高與體型，再換上喜歡的造型吧。之後想改，隨時按小地圖下方的按鈕。',
];

const TIERS = [
  { min: 90, medal: '🥇', badge: '黃金勳章', title: '傳奇文物大師', treasure: 'compass', treasureName: '黃金羅盤', light: 0xffd166 },
  { min: 75, medal: '🥈', badge: '白銀勳章', title: '博物學家', treasure: 'ding', treasureName: '青銅小鼎', light: 0xdfe6ee },
  { min: 60, medal: '🥉', badge: '青銅勳章', title: '專業導覽員', treasure: 'sherd', treasureName: '彩陶碎片', light: 0xffb86c },
  { min: 0, medal: '📄', badge: '資遣證明', title: '被解僱的見習生', treasure: 'ticket', treasureName: '殘破票根（館長塞給你的資遣紀念）', light: 0xbfc8ff },
];

const BODY_TYPES = { neutral: { tw: 0.60, th: 0.71, lh: 0.72 } };

const OPTIONS = {
  hair:        [['short', '短髮'], ['long', '長髮'], ['bun', '丸子頭'], ['twin', '雙馬尾']],
  hairColor:   [0x2b2118, 0x6b4226, 0xd9b44a, 0xc0392b, 0x5b6ee1],
  outfit:      [['tee', 'T恤'], ['hoodie', '連帽衫'], ['uniform', '導覽外套'], ['robe', '長袍']],
  outfitColor: [0x3a86ff, 0xef476f, 0x06d6a0, 0xffd166, 0x9b5de5, 0xf8f9fa],
  acc:         [['none', '無'], ['glasses', '眼鏡'], ['cap', '棒球帽'], ['scarf', '圍巾'], ['phones', '耳機']],
  pet:         [['cat', '小貓'], ['dog', '小狗'], ['rabbit', '兔子'], ['slime', '史萊姆']],
};
const OPTION_TITLES = [
  ['hair', '髮型'], ['hairColor', '髮色'], ['outfit', '衣著'],
  ['outfitColor', '衣服顏色'], ['acc', '飾品'], ['pet', '隨行小寵物'],
];

/* ---------------------------- 工具 ---------------------------- */
const $ = (s) => document.querySelector(s);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rand = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
function shuffle(arr) {
  const r = arr.slice();
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}
function lerpAngle(a, b, t) {
  const d = ((b - a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
  return a + d * t;
}
function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
const hex = (n) => '#' + n.toString(16).padStart(6, '0');
const std = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.75, metalness: 0.05 }, o || {}));
const basic = (c, o) => new THREE.MeshBasicMaterial(Object.assign({ color: c }, o || {}));
function mesh(geo, mat, x, y, z) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x || 0, y || 0, z || 0);
  return m;
}

let toastTimer = 0;
function toast(msg, ms) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), ms || 2200);
}

/* ---------------------------- 音效與語音 ---------------------------- */
let actx = null;
let soundOn = true;
function ensureAudio() {
  if (!actx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) actx = new AC();
  }
  if (actx && actx.state === 'suspended') actx.resume();
}
function tone(freq, start, dur, type, vol) {
  if (!actx) return;
  const o = actx.createOscillator();
  const g = actx.createGain();
  o.type = type || 'sine';
  o.frequency.value = freq;
  const t0 = actx.currentTime + start;
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol || 0.15, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(actx.destination);
  o.start(t0);
  o.stop(t0 + dur + 0.05);
}
function sfx(kind) {
  if (!soundOn) return;
  ensureAudio();
  if (kind === 'ok') { tone(784, 0, 0.18); tone(1047, 0.1, 0.3); }
  else if (kind === 'bad') { tone(190, 0, 0.28, 'sawtooth', 0.1); tone(140, 0.12, 0.3, 'sawtooth', 0.1); }
  else if (kind === 'click') tone(620, 0, 0.06, 'triangle', 0.08);
  else if (kind === 'hint') { tone(523, 0, 0.12); tone(659, 0.1, 0.12); tone(523, 0.2, 0.16); }
  else if (kind === 'coin') { tone(988, 0, 0.08, 'square', 0.08); tone(1319, 0.07, 0.2, 'square', 0.08); }
  else if (kind === 'stamp') { tone(95, 0, 0.25, 'square', 0.28); tone(55, 0.02, 0.35, 'sawtooth', 0.22); }
  else if (kind === 'fanfare') { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.14, 0.4, 'triangle', 0.14)); }
}
function speak(text) {
  if (!soundOn || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'zh-TW';
    u.rate = 0.95;
    window.speechSynthesis.speak(u);
  } catch (e) { /* 部分瀏覽器不支援，忽略 */ }
}

/* ---------------------------- CSV 題庫 ---------------------------- */
function parseCSV(text) {
  const rows = [];
  let row = [], cur = '', inQ = false;
  if (text.charCodeAt(0) === 0xFEFF) text = text.slice(1);
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQ) {
      if (c === '"') {
        if (text[i + 1] === '"') { cur += '"'; i++; } else inQ = false;
      } else cur += c;
    } else if (c === '"') inQ = true;
    else if (c === ',') { row.push(cur); cur = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(cur); cur = '';
      if (row.some((x) => x.trim() !== '')) rows.push(row);
      row = [];
    } else cur += c;
  }
  row.push(cur);
  if (row.some((x) => x.trim() !== '')) rows.push(row);
  return rows;
}

async function loadQuestions() {
  let text;
  try {
    const res = await fetch('data/questions.csv', { cache: 'no-cache' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    text = await res.text();
  } catch (err) {
    // 單頁預覽版：題庫內嵌在 <script id="csvData"> 裡
    const emb = document.getElementById('csvData');
    if (emb) text = emb.textContent; else throw err;
  }
  const rows = parseCSV(text);
  const head = rows.shift().map((s) => s.trim());
  const bank = [];
  rows.forEach((r) => {
    if (r.length < head.length) return;
    const o = {};
    head.forEach((h, i) => { o[h] = (r[i] || '').trim(); });
    const q = {
      id: o.id, zone: parseInt(o.zone, 10), difficulty: o.difficulty, question: o.question,
      options: [o.option1, o.option2, o.option3, o.option4], answer: parseInt(o.answer, 10),
      hint: o.hint, explanation: o.explanation,
    };
    if (q.zone >= 1 && q.zone <= ZONES.length && q.question && q.options.every(Boolean) && q.answer >= 1 && q.answer <= 4) bank.push(q);
  });
  for (let z = 1; z <= ZONES.length; z++) {
    if (bank.filter((q) => q.zone === z).length < CONFIG.perZoneMax) {
      throw new Error('第 ' + z + ' 區題目不足 ' + CONFIG.perZoneMax + ' 題，請檢查 questions.csv');
    }
  }
  return bank;
}

/* ---------------------------- 遊戲狀態 ---------------------------- */
const cfg = { name: '小小導覽員', height: 1, build: 1, hair: 'short', hairColor: 0x2b2118, outfit: 'tee', outfitColor: 0x3a86ff, acc: 'none', pet: 'cat' };
const state = {
  phase: 'talk',      // talk | intro | explore | quiz | result
  bank: [], plan: [], zoneIdx: 0, qi: 0, log: [],
  hintUsed: false, answered: false, bankReady: false, loadError: '', coins: 0, owned: [], score: 0,
};
const joy = { x: 0, y: 0, id: null };
const keys = { up: false, down: false, left: false, right: false, rotL: false, rotR: false };
let time = 0;

/* ---------------------------- 角色與寵物 ---------------------------- */
function buildAvatar(c) {
  const B = BODY_TYPES.neutral;
  const g = new THREE.Group();
  const skin = std(0xf3c9a5), cloth = std(c.outfitColor), pants = std(0x2d3142);
  const shoe = std(0xf1f1f1), hairM = std(c.hairColor, { roughness: 0.9 }), dark = std(0x1d1d1d);
  const lh = B.lh, th = B.th, tw = B.tw, top = lh + th;
  const legs = [], arms = [];

  // 腿與鞋
  [-1, 1].forEach((s) => {
    const p = new THREE.Group();
    p.position.set(s * tw * 0.26, lh, 0);
    p.add(mesh(new THREE.BoxGeometry(0.2, lh, 0.22), c.outfit === 'robe' ? cloth : pants, 0, -lh / 2, 0));
    p.add(mesh(new THREE.BoxGeometry(0.24, 0.1, 0.34), shoe, 0, -lh + 0.05, 0.05));
    g.add(p);
    legs.push(p);
  });
  if (c.outfit === 'robe') g.add(mesh(new THREE.CylinderGeometry(tw * 0.5, tw * 0.95, lh, 20), cloth, 0, lh / 2, 0));

  // 軀幹與衣著細節
  g.add(mesh(new THREE.BoxGeometry(tw, th, 0.34), cloth, 0, lh + th / 2, 0));
  if (c.outfit === 'tee') {
    g.add(mesh(new THREE.BoxGeometry(0.2, 0.2, 0.02), std(0xffffff), 0, lh + th * 0.62, 0.175));
  } else if (c.outfit === 'hoodie') {
    const hood = mesh(new THREE.SphereGeometry(0.2, 14, 10), cloth, 0, top + 0.02, -0.15);
    hood.scale.set(1.3, 0.8, 0.8);
    g.add(hood);
    g.add(mesh(new THREE.BoxGeometry(0.3, 0.16, 0.02), std(0x000000, { opacity: 0.25, transparent: true }), 0, lh + 0.2, 0.175));
  } else if (c.outfit === 'uniform') {
    g.add(mesh(new THREE.BoxGeometry(0.12, th, 0.02), std(0xffffff), 0, lh + th / 2, 0.175));
    [0.12, 0.3, 0.48].forEach((f) => g.add(mesh(new THREE.SphereGeometry(0.025, 8, 8), std(0xffd166, { metalness: 0.8 }), 0.1, lh + th * f + 0.05, 0.185)));
  } else if (c.outfit === 'robe') {
    g.add(mesh(new THREE.BoxGeometry(tw + 0.02, 0.07, 0.36), std(0xffd166), 0, lh + 0.03, 0));
  }

  // 手臂
  [-1, 1].forEach((s) => {
    const p = new THREE.Group();
    p.position.set(s * (tw / 2 + 0.1), top - 0.08, 0);
    const sl = c.outfit === 'tee' ? 0.26 : 0.56;
    p.add(mesh(new THREE.BoxGeometry(0.17, sl, 0.19), cloth, 0, -sl / 2, 0));
    if (c.outfit === 'tee') p.add(mesh(new THREE.BoxGeometry(0.14, 0.3, 0.16), skin, 0, -sl - 0.15, 0));
    p.add(mesh(new THREE.SphereGeometry(0.09, 12, 10), skin, 0, -0.6, 0));
    g.add(p);
    arms.push(p);
  });

  // 頭
  const hd = new THREE.Group();
  hd.position.set(0, top + 0.05, 0);
  g.add(mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.1, 10), skin, 0, top + 0.02, 0));
  hd.add(mesh(new THREE.SphereGeometry(0.3, 24, 18), skin, 0, 0.3, 0));
  [-1, 1].forEach((s) => hd.add(mesh(new THREE.SphereGeometry(0.04, 10, 8), dark, s * 0.11, 0.3, 0.27)));
  hd.add(mesh(new THREE.BoxGeometry(0.09, 0.02, 0.02), std(0xc0675a), 0, 0.17, 0.28));
  [-1, 1].forEach((s) => hd.add(mesh(new THREE.SphereGeometry(0.04, 8, 8), std(0xff9aa2, { transparent: true, opacity: 0.6 }), s * 0.18, 0.22, 0.23)));

  // 髮型
  hd.add(mesh(new THREE.SphereGeometry(0.335, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.42), hairM, 0, 0.3, 0));
  hd.add(mesh(new THREE.SphereGeometry(0.335, 24, 16, Math.PI, Math.PI, 0, Math.PI * 0.62), hairM, 0, 0.3, 0));
  hd.add(mesh(new THREE.BoxGeometry(0.38, 0.07, 0.06), hairM, 0, 0.41, 0.285));
  if (c.hair === 'long') hd.add(mesh(new THREE.BoxGeometry(0.64, 0.6, 0.14), hairM, 0, 0.0, -0.22));
  if (c.hair === 'bun') hd.add(mesh(new THREE.SphereGeometry(0.15, 14, 12), hairM, 0, 0.66, -0.03));
  if (c.hair === 'twin') {
    [-1, 1].forEach((s) => {
      hd.add(mesh(new THREE.SphereGeometry(0.12, 12, 10), hairM, s * 0.34, 0.36, -0.04));
      hd.add(mesh(new THREE.CylinderGeometry(0.075, 0.03, 0.42, 10), hairM, s * 0.35, 0.1, -0.04));
    });
  }

  // 飾品
  if (c.acc === 'glasses') {
    [-1, 1].forEach((s) => {
      const r = mesh(new THREE.TorusGeometry(0.085, 0.014, 8, 20), std(0x222222), s * 0.11, 0.3, 0.29);
      hd.add(r);
    });
    hd.add(mesh(new THREE.BoxGeometry(0.06, 0.012, 0.012), std(0x222222), 0, 0.31, 0.3));
  } else if (c.acc === 'cap') {
    hd.add(mesh(new THREE.SphereGeometry(0.345, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.45), std(0xe63946), 0, 0.31, 0));
    hd.add(mesh(new THREE.BoxGeometry(0.46, 0.03, 0.3), std(0xc22f3b), 0, 0.37, 0.36));
  } else if (c.acc === 'scarf') {
    const sc = mesh(new THREE.TorusGeometry(0.22, 0.07, 8, 20), std(0xf4a261), 0, -0.04, 0);
    sc.rotation.x = Math.PI / 2;
    hd.add(sc);
    hd.add(mesh(new THREE.BoxGeometry(0.12, 0.34, 0.05), std(0xf4a261), 0.1, -0.2, 0.2));
  } else if (c.acc === 'phones') {
    hd.add(mesh(new THREE.TorusGeometry(0.34, 0.025, 8, 24, Math.PI), std(0x333333), 0, 0.3, 0));
    [-1, 1].forEach((s) => {
      const cup = mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.08, 14), std(0xef476f), s * 0.34, 0.3, 0);
      cup.rotation.z = Math.PI / 2;
      hd.add(cup);
    });
  }
  g.add(hd);
  g.userData = { legs, arms, head: hd };
  return g;
}

function buildPet(type) {
  const g = new THREE.Group();
  const col = { cat: 0xf4a261, dog: 0xc69c6d, rabbit: 0xf7f7f7, slime: 0x5eead4 }[type];
  const m = std(col, type === 'slime' ? { transparent: true, opacity: 0.85, roughness: 0.2 } : {});
  const dark = std(0x1d1d1d);
  const addEyes = (y, z, dx) => [-1, 1].forEach((s) => g.add(mesh(new THREE.SphereGeometry(0.035, 8, 8), dark, s * dx, y, z)));
  if (type === 'slime') {
    const b = mesh(new THREE.SphereGeometry(0.34, 20, 16), m, 0, 0.26, 0);
    b.scale.set(1, 0.8, 1);
    g.add(b);
    addEyes(0.34, 0.3, 0.11);
  } else {
    const body = mesh(new THREE.SphereGeometry(0.28, 16, 12), m, 0, 0.3, 0);
    body.scale.set(0.9, 0.8, 1.2);
    g.add(body);
    g.add(mesh(new THREE.SphereGeometry(0.2, 16, 12), m, 0, 0.52, 0.3));
    addEyes(0.56, 0.47, 0.08);
    [-1, 1].forEach((s) => g.add(mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.18, 8), m, s * 0.12, 0.09, s === 1 ? 0.18 : 0.18)));
    if (type === 'cat') {
      [-1, 1].forEach((s) => g.add(mesh(new THREE.ConeGeometry(0.07, 0.15, 8), m, s * 0.12, 0.72, 0.3)));
      const tail = mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.4, 8), m, 0, 0.45, -0.38);
      tail.rotation.x = -0.9;
      g.add(tail);
      g.add(mesh(new THREE.SphereGeometry(0.03, 8, 8), std(0xff7b8a), 0, 0.5, 0.49));
    } else if (type === 'dog') {
      [-1, 1].forEach((s) => {
        const ear = mesh(new THREE.BoxGeometry(0.07, 0.2, 0.1), std(0x7a5230), s * 0.2, 0.55, 0.3);
        ear.rotation.z = s * 0.3;
        g.add(ear);
      });
      g.add(mesh(new THREE.SphereGeometry(0.05, 8, 8), dark, 0, 0.5, 0.5));
      const tail = mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.3, 8), m, 0, 0.5, -0.36);
      tail.rotation.x = -0.6;
      g.add(tail);
    } else if (type === 'rabbit') {
      [-1, 1].forEach((s) => g.add(mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.34, 8), m, s * 0.08, 0.84, 0.28)));
      [-1, 1].forEach((s) => g.add(mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.28, 8), std(0xffb3c1), s * 0.08, 0.84, 0.31)));
      g.add(mesh(new THREE.SphereGeometry(0.08, 10, 8), std(0xffffff), 0, 0.35, -0.34));
      g.add(mesh(new THREE.SphereGeometry(0.03, 8, 8), std(0xff7b8a), 0, 0.5, 0.49));
    }
  }
  g.userData = { jumpT: -1 };
  return g;
}

function makeLabel(text, opt) {
  opt = opt || {};
  const w = opt.w || 512, h = opt.h || 128;
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthTest: false }));
  sp.userData = { cv, opt };
  sp.scale.set(opt.sx || 3, opt.sy || 0.75, 1);
  drawLabel(sp, text, opt.color || '#fff', opt.bg || 'rgba(20,18,28,.75)');
  return sp;
}
function drawLabel(sp, text, color, bg) {
  const cv = sp.userData.cv, ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, cv.width, cv.height);
  if (bg) {
    ctx.fillStyle = bg;
    const r = 28;
    ctx.beginPath();
    ctx.moveTo(r, 4); ctx.lineTo(cv.width - r, 4); ctx.quadraticCurveTo(cv.width - 4, 4, cv.width - 4, r);
    ctx.lineTo(cv.width - 4, cv.height - r); ctx.quadraticCurveTo(cv.width - 4, cv.height - 4, cv.width - r, cv.height - 4);
    ctx.lineTo(r, cv.height - 4); ctx.quadraticCurveTo(4, cv.height - 4, 4, cv.height - r);
    ctx.lineTo(4, r); ctx.quadraticCurveTo(4, 4, r, 4); ctx.fill();
  }
  ctx.fillStyle = color;
  ctx.font = sp.userData.opt.font || 'bold 56px "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, cv.width / 2, cv.height / 2 + 3);
  sp.material.map.needsUpdate = true;
}

function makeSign(lines, color, w, h) {
  const cv = document.createElement('canvas');
  cv.width = 1024; cv.height = Math.round(1024 * h / w);
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#17141f';
  ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, cv.width, 18);
  ctx.fillRect(0, cv.height - 18, cv.width, 18);
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '500 44px "Noto Sans TC",sans-serif';
  ctx.fillText(lines[0], cv.width / 2, cv.height * 0.27);
  ctx.fillStyle = '#fff';
  ctx.font = '900 96px "Noto Serif TC",serif';
  ctx.fillText(lines[1], cv.width / 2, cv.height * 0.55);
  ctx.fillStyle = '#b9b3c6';
  ctx.font = '400 38px "Noto Sans TC",sans-serif';
  ctx.fillText(lines[2] || '', cv.width / 2, cv.height * 0.82);
  return mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv) }));
}

/* 寶物（展櫃文物 / 結算獎品共用） */
function buildTreasure(kind) {
  const g = new THREE.Group();
  if (kind === 'compass') {
    const gold = std(0xf2b632, { metalness: 0.9, roughness: 0.25, emissive: 0x4a3200 });
    g.add(mesh(new THREE.TorusGeometry(0.7, 0.09, 14, 40), gold));
    const face = mesh(new THREE.CylinderGeometry(0.64, 0.64, 0.06, 40), std(0xfff3d6), 0, 0, 0);
    face.rotation.x = Math.PI / 2;
    g.add(face);
    const n = mesh(new THREE.ConeGeometry(0.1, 0.6, 3), std(0xe63946, { emissive: 0x440000 }), 0, 0.28, 0.06);
    const s2 = mesh(new THREE.ConeGeometry(0.1, 0.6, 3), std(0x2a2a2a), 0, -0.28, 0.06);
    s2.rotation.z = Math.PI;
    g.add(n, s2);
    g.add(mesh(new THREE.SphereGeometry(0.07, 12, 10), gold, 0, 0, 0.09));
    g.add(mesh(new THREE.TorusGeometry(0.12, 0.03, 8, 16), gold, 0, 0.82, 0));
  } else if (kind === 'ding') {
    const bronze = std(0xb07a3a, { metalness: 0.7, roughness: 0.4, emissive: 0x2a1500 });
    g.add(mesh(new THREE.CylinderGeometry(0.55, 0.45, 0.55, 28), bronze, 0, 0.6, 0));
    [0, 1, 2].forEach((i) => {
      const a = (i / 3) * Math.PI * 2 + Math.PI / 6;
      g.add(mesh(new THREE.CylinderGeometry(0.09, 0.06, 0.5, 10), bronze, Math.cos(a) * 0.35, 0.25, Math.sin(a) * 0.35));
    });
    [-1, 1].forEach((s) => {
      const ear = mesh(new THREE.TorusGeometry(0.12, 0.035, 8, 14), bronze, s * 0.5, 0.95, 0);
      g.add(ear);
    });
    g.add(mesh(new THREE.TorusGeometry(0.55, 0.04, 8, 30), bronze, 0, 0.88, 0).rotateX(Math.PI / 2));
  } else if (kind === 'sherd') {
    const clay = mesh(new THREE.DodecahedronGeometry(0.6), std(0xd08a4e, { roughness: 0.9 }), 0, 0.5, 0);
    clay.scale.set(1.3, 0.55, 0.95);
    g.add(clay);
    for (let i = 0; i < 3; i++) {
      const stripe = mesh(new THREE.BoxGeometry(0.9, 0.04, 0.05), std(0x3b1f0f), 0, 0.42 + i * 0.1, 0.52);
      stripe.rotation.z = 0.15 * (i - 1);
      g.add(stripe);
    }
  } else {
    const t = mesh(new THREE.BoxGeometry(1.5, 0.04, 0.75), std(0xfff3d6, { emissive: 0x1a1608 }), 0, 0.5, 0);
    g.add(t);
    g.add(mesh(new THREE.BoxGeometry(0.2, 0.05, 0.75), std(0xef476f), 0.55, 0.5, 0));
    g.add(mesh(new THREE.BoxGeometry(0.85, 0.05, 0.08), std(0x3a86ff), -0.18, 0.5, 0.15));
    g.add(mesh(new THREE.BoxGeometry(0.65, 0.05, 0.08), std(0x3a86ff), -0.28, 0.5, -0.05));
    g.rotation.z = 0.2;
  }
  return g;
}

const CY = (a, b, h, c, x, y, z, o) => mesh(new THREE.CylinderGeometry(a, b, h, 16), std(c, o), x, y, z);
const BX = (w, h, d, c, x, y, z, o) => mesh(new THREE.BoxGeometry(w, h, d), std(c, o), x, y, z);
const SP = (r, c, x, y, z, o) => mesh(new THREE.SphereGeometry(r, 14, 10), std(c, o), x, y, z);
const TR = (r, t, c, x, y, z, o) => mesh(new THREE.TorusGeometry(r, t, 8, 24), std(c, o), x, y, z);
const LA = (pts, c, o) => mesh(new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(p[0], p[1])), 24), std(c, Object.assign({ side: THREE.DoubleSide, roughness: 0.85 }, o || {})));
const ART = [
  [ // 史前陶藝：彩陶壺、蛋殼黑陶杯、磨製石斧、尖底瓶
    () => { const g = new THREE.Group(); g.add(LA([[0, 0], [.3, 0], [.42, .18], [.46, .42], [.36, .62], [.24, .72], [.3, .84]], 0xd98b4a)); [[.45, .42], [.38, .58]].forEach((p) => { const b = TR(p[0], .025, 0x3b1f0f, 0, p[1], 0); b.rotation.x = Math.PI / 2; g.add(b); }); return g; },
    () => { const g = new THREE.Group(); g.add(LA([[0, 0], [.26, 0], [.2, .05], [.06, .16], [.05, .5], [.2, .62], [.32, .8], [.3, .98], [.27, .98], [.26, .8]], 0x1b1b22, { roughness: .25, metalness: .35 })); return g; },
    () => { const g = new THREE.Group(); g.add(CY(.04, .04, .95, 0x8d5a2b, 0, .475, 0)); g.add(BX(.5, .3, .09, 0x8a8f94, -.2, .8, 0)); g.add(BX(.05, .3, .1, 0xdfe3e6, -.45, .8, 0)); g.add(TR(.05, .015, 0x5a3a1a, 0, .7, 0)); return g; },
    () => { const g = new THREE.Group(); g.add(LA([[0, 0], [.05, .02], [.22, .28], [.33, .52], [.25, .75], [.12, .86], [.16, .98]], 0xc77b46)); [-1, 1].forEach((s) => g.add(TR(.07, .02, 0x7a4020, s * .3, .55, 0))); return g; },
  ],
  [ // 青銅禮器：鼎、爵、戈、甲骨
    () => { const d = buildTreasure('ding'); d.scale.setScalar(.8); const g = new THREE.Group(); g.add(d); return g; },
    () => { const g = new THREE.Group(), br = 0x9a6b2e, o = { metalness: .7, roughness: .4 }; g.add(LA([[0, .35], [.18, .35], [.3, .5], [.36, .7], [.3, .72], [.1, .5]], br, o)); [0, 1, 2].forEach((k) => { const a = k * 2.094 + .5; g.add(CY(.035, .02, .38, br, Math.cos(a) * .14, .18, Math.sin(a) * .14, o)); }); const sp = mesh(new THREE.ConeGeometry(.08, .3, 8), std(br, o), .42, .72, 0); sp.rotation.z = -1.2; g.add(sp); g.add(TR(.12, .025, br, -.3, .55, 0, o)); return g; },
    () => { const g = new THREE.Group(), br = 0x8a6a2a, o = { metalness: .7, roughness: .4 }; g.add(CY(.03, .03, 1.0, 0x6b3f1d, 0, .5, 0)); g.add(BX(.62, .12, .03, br, .3, .9, 0, o)); const tip = mesh(new THREE.ConeGeometry(.07, .2, 4), std(br, o), .7, .9, 0); tip.rotation.z = -Math.PI / 2; g.add(tip); g.add(BX(.1, .3, .03, br, .1, .78, 0, o)); return g; },
    () => { const g = new THREE.Group(); const s = SP(.5, 0xcdb98a, 0, .3, 0); s.scale.set(1, .3, .78); g.add(s); [[-.2, .2], [.1, .25], [.25, -.1], [-.1, -.15]].forEach((p, k) => { const m = BX(.3, .012, .04, 0x3a2a14, p[0], .46, p[1]); m.rotation.y = k * .9; g.add(m); }); return g; },
  ],
  [ // 絲路貿易：絲綢、駱駝、葡萄、琉璃瓶
    () => { const g = new THREE.Group(); [[0xc0392b, -.2, .17], [0xf4a261, .2, .17], [0x2a9d8f, 0, .5]].forEach((r) => { const c = CY(.17, .17, .9, r[0], 0, r[2], r[1]); c.rotation.z = Math.PI / 2; g.add(c); }); return g; },
    () => { const g = new THREE.Group(), c = 0xc9a063; const b = SP(.3, c, 0, .62, 0); b.scale.set(1.5, .8, .8); g.add(b); [[-.3, .2], [-.3, -.2], [.3, .2], [.3, -.2]].forEach((p) => g.add(CY(.045, .04, .45, c, p[0], .25, p[1]))); const nk = CY(.07, .09, .5, c, .5, .85, 0); nk.rotation.z = -.5; g.add(nk); g.add(SP(.12, c, .62, 1.08, 0)); [-.18, .14].forEach((x) => g.add(SP(.12, 0xb88a4e, x, .95, 0))); g.add(SP(.02, 0x111111, .7, 1.12, .07)); return g; },
    () => { const g = new THREE.Group(); [[0, .8, 0], [.12, .68, .04], [-.12, .68, -.04], [.04, .68, .13], [-.04, .68, -.13], [.1, .54, -.05], [-.1, .54, .05], [0, .54, .1], [0, .54, -.1], [0, .4, 0]].forEach((p) => g.add(SP(.1, 0x6a2c91, p[0], p[1], p[2], { roughness: .3 }))); g.add(CY(.015, .015, .2, 0x5a3a1a, 0, .92, 0)); g.add(BX(.3, .015, .2, 0x3a9d4f, .12, .96, 0)); return g; },
    () => { const g = new THREE.Group(); g.add(LA([[0, 0], [.22, 0], [.3, .2], [.2, .5], [.08, .62], [.1, .95], [.16, 1.0]], 0x3ec6c0, { transparent: true, opacity: .75, roughness: .1 })); return g; },
  ],
  [ // 航海羅盤：羅盤、帆船、船舵、地球儀
    () => { const c = buildTreasure('compass'); c.scale.setScalar(.6); c.position.y = .5; const g = new THREE.Group(); g.add(c); return g; },
    () => { const g = new THREE.Group(); g.add(BX(.9, .18, .32, 0x7a4b2a, 0, .2, 0)); const bow = BX(.3, .18, .28, 0x7a4b2a, .55, .27, 0); bow.rotation.z = -.3; g.add(bow); g.add(CY(.025, .025, .95, 0x5a3a1a, 0, .65, 0)); g.add(BX(.03, .5, .5, 0xf5f0e0, .05, .55, 0)); g.add(BX(.03, .3, .35, 0xf5f0e0, .05, .98, 0)); g.add(BX(.01, .08, .18, 0xe63946, .0, 1.12, .1)); return g; },
    () => { const g = new THREE.Group(), w = 0x8d5a2b; g.add(TR(.4, .04, w, 0, .8, 0)); for (let k = 0; k < 4; k++) { const sp = CY(.025, .025, 1.0, w, 0, .8, 0); sp.rotation.z = k * Math.PI / 4; g.add(sp); } g.add(SP(.09, 0xd9a441, 0, .8, 0, { metalness: .8 })); g.add(CY(.05, .07, .5, w, 0, .25, 0)); return g; },
    () => { const g = new THREE.Group(); g.add(SP(.38, 0x2a6fb0, 0, .62, 0, { roughness: .4 })); [[.3, .5, .8], [-.8, .2, .5], [.6, -.4, -.7], [-.4, .6, -.7]].forEach((d) => { const L = Math.hypot(d[0], d[1], d[2]) / .38; const l = SP(.13, 0x3a9d4f, d[0] / L, .62 + d[1] / L, d[2] / L); l.scale.set(1, 1, .45); l.lookAt(d[0], .62 + d[1], d[2]); g.add(l); }); const r = TR(.46, .02, 0xd9a441, 0, .62, 0, { metalness: .8 }); r.rotation.y = Math.PI / 2; g.add(r); g.add(CY(.03, .03, .2, 0x444444, 0, .13, 0)); g.add(CY(.2, .25, .05, 0x222222, 0, .03, 0)); return g; },
  ],
  [ // 印刷書法：古籍、筆硯、活字、掛軸
    () => { const g = new THREE.Group(); [[0xf4f1de, .9], [0x8d6e63, .75], [0xe9c46a, .6]].forEach((b, k) => g.add(BX(b[1], .16, .6, b[0], 0, .1 + k * .17, 0))); return g; },
    () => { const g = new THREE.Group(); g.add(BX(.8, .12, .5, 0x222226, 0, .06, 0, { roughness: .3 })); g.add(BX(.62, .02, .34, 0x0a0a0c, 0, .125, 0)); const h = CY(.025, .025, .9, 0xc9a86a, .1, .6, -.05); h.rotation.z = .35; g.add(h); const t = mesh(new THREE.ConeGeometry(.05, .2, 8), std(0x111111), .29, .1, -.05); t.rotation.z = Math.PI + .35; g.add(t); return g; },
    () => { const g = new THREE.Group(); g.add(BX(.9, .06, .7, 0x5a3a1a, 0, .03, 0)); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const h = .18 + ((i * 3 + j) % 3) * .06; g.add(BX(.2, h, .2, 0xd8b26a, -.28 + i * .28, .06 + h / 2, -.22 + j * .22)); } return g; },
    () => { const g = new THREE.Group(); g.add(BX(.8, .5, .012, 0xf2e8c9, 0, .5, 0)); [.78, .24].forEach((y) => { const r = CY(.05, .05, .95, 0x7a4b2a, 0, y, 0); r.rotation.z = Math.PI / 2; g.add(r); }); [[.1, .62, .5], [-.1, .5, .4], [.05, .38, .55]].forEach((p) => g.add(BX(p[2], .035, .014, 0x222222, p[0] * .3, p[1], .01))); return g; },
  ],
  [ // 現代設計：抽象雕塑、鋼管椅、檯燈、基本形積木
    () => { const g = new THREE.Group(); g.add(mesh(new THREE.TorusKnotGeometry(.32, .1, 80, 12), std(ZONES[5].color, { emissive: ZONES[5].color, emissiveIntensity: .18, roughness: .5 }), 0, .5, 0)); return g; },
    () => { const g = new THREE.Group(), ch = 0xcfd4da, o = { metalness: .9, roughness: .2 }; g.add(BX(.5, .05, .5, 0x1d1d1d, 0, .5, 0)); const bk = BX(.5, .42, .05, 0x1d1d1d, 0, .78, -.25); bk.rotation.x = -.15; g.add(bk); [[-.22, .22], [.22, .22], [-.22, -.22], [.22, -.22]].forEach((p) => g.add(CY(.018, .018, .5, ch, p[0], .25, p[1], o))); [-.22, .22].forEach((x) => { const r = CY(.018, .018, .5, ch, x, .22, 0, o); r.rotation.x = Math.PI / 2; g.add(r); }); return g; },
    () => { const g = new THREE.Group(); g.add(CY(.22, .25, .05, 0x222222, 0, .03, 0)); g.add(CY(.02, .02, .7, 0xcfd4da, 0, .4, 0, { metalness: .9 })); g.add(mesh(new THREE.SphereGeometry(.26, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), std(0xf4f1de, { emissive: 0xffe9a8, emissiveIntensity: .6, side: THREE.DoubleSide }), 0, .75, 0)); return g; },
    () => { const g = new THREE.Group(); g.add(BX(.4, .4, .4, 0xe63946, -.3, .2, 0)); g.add(SP(.22, 0x3a86ff, .15, .22, .1)); g.add(mesh(new THREE.ConeGeometry(.22, .5, 3), std(0xffd166), .1, .25, -.3)); return g; },
  ],
];
function buildArtifact(i, k) { return ART[i][k % 4](); }

function buildCurator(zone, L) {
  L = L || zone.look;
  const g = new THREE.Group(), w = L.w || 1;
  const skin = std(L.skin), robe = std(zone.robe), acc = std(zone.color, { emissive: zone.color, emissiveIntensity: 0.22 });
  const hairM = std(L.hair, { roughness: 0.9 }), dark = std(0x1d1d1d);
  g.add(mesh(new THREE.CylinderGeometry(0.28 * w, 0.5 * w, 1.2, 18), robe, 0, 0.6, 0));
  g.add(mesh(new THREE.CylinderGeometry(0.31 * w, 0.31 * w, 0.12, 18), acc, 0, 1.05, 0));
  const hd = new THREE.Group(); hd.position.set(0, 1.45, 0); g.add(hd);
  hd.add(mesh(new THREE.SphereGeometry(0.26, 20, 16), skin));
  [-1, 1].forEach((s) => {
    hd.add(mesh(new THREE.SphereGeometry(0.035, 8, 8), dark, s * 0.09, 0.03, 0.23));
    hd.add(mesh(new THREE.BoxGeometry(0.1, 0.02, 0.02), hairM, s * 0.09, 0.1, 0.235));
    hd.add(mesh(new THREE.SphereGeometry(0.035, 8, 8), std(0xff9aa2, { transparent: true, opacity: 0.55 }), s * 0.16, -0.05, 0.19));
  });
  const sm = mesh(new THREE.TorusGeometry(0.07, 0.013, 6, 12, Math.PI), dark, 0, -0.04, 0.25);
  sm.rotation.z = Math.PI; hd.add(sm);
  if (L.style !== 'bald') hd.add(mesh(new THREE.SphereGeometry(0.275, 20, 12, 0, Math.PI * 2, 0, Math.PI * (L.style === 'long' ? 0.55 : 0.46)), hairM, 0, 0.01, -0.01));
  if (L.style === 'long') hd.add(mesh(new THREE.BoxGeometry(0.56, 0.62, 0.12), hairM, 0, -0.15, -0.2));
  if (L.style === 'bun') hd.add(mesh(new THREE.SphereGeometry(0.12, 12, 10), hairM, 0, 0.3, -0.05));
  if (L.style === 'spiky') for (let k = 0; k < 5; k++) { const sp = mesh(new THREE.ConeGeometry(0.06, 0.2, 6), hairM, (k - 2) * 0.1, 0.28 - Math.abs(k - 2) * 0.04, 0); sp.rotation.z = -(k - 2) * 0.3; hd.add(sp); }
  if (L.hat === 'band') { const t = mesh(new THREE.TorusGeometry(0.265, 0.03, 6, 20), std(0xc0392b), 0, 0.12, 0); t.rotation.x = Math.PI / 2; hd.add(t); }
  if (L.hat === 'turban') { const t = mesh(new THREE.SphereGeometry(0.3, 16, 12), std(zone.color), 0, 0.14, 0); t.scale.set(1.05, 0.7, 1.05); hd.add(t); hd.add(mesh(new THREE.SphereGeometry(0.05, 8, 8), std(0xe63946, { emissive: 0x550000 }), 0, 0.16, 0.31)); }
  if (L.hat === 'cap') { hd.add(mesh(new THREE.CylinderGeometry(0.29, 0.3, 0.13, 20), std(0x1d4e7a), 0, 0.2, 0)); hd.add(mesh(new THREE.BoxGeometry(0.44, 0.025, 0.2), std(0x111111), 0, 0.15, 0.29)); hd.add(mesh(new THREE.SphereGeometry(0.04, 8, 8), std(0xffd166, { metalness: 0.8 }), 0, 0.22, 0.3)); }
  if (L.hat === 'crown') { hd.add(mesh(new THREE.CylinderGeometry(0.19, 0.27, 0.2, 18), acc, 0, 0.31, 0)); hd.add(mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.04, 20), acc, 0, 0.21, 0)); }
  if (L.hat === 'phones') { hd.add(mesh(new THREE.TorusGeometry(0.29, 0.025, 8, 20, Math.PI), std(0x333333), 0, 0.02, 0)); [-1, 1].forEach((s) => { const cp = mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.07, 14), std(0x9b5de5, { emissive: 0x9b5de5, emissiveIntensity: 0.5 }), s * 0.29, 0.02, 0); cp.rotation.z = Math.PI / 2; hd.add(cp); }); }
  if (L.beard === 'full') { const b = mesh(new THREE.SphereGeometry(0.2, 14, 10), std(L.hair), 0, -0.16, 0.1); b.scale.set(1, 1.1, 0.7); hd.add(b); }
  if (L.beard === 'stache') hd.add(mesh(new THREE.BoxGeometry(0.2, 0.04, 0.05), hairM, 0, -0.012, 0.25));
  if (L.glasses) { [-1, 1].forEach((s) => hd.add(mesh(new THREE.TorusGeometry(0.075, 0.012, 6, 16), std(0x222222), s * 0.1, 0.03, 0.245))); hd.add(mesh(new THREE.BoxGeometry(0.06, 0.012, 0.012), std(0x222222), 0, 0.04, 0.25)); }
  const arms = [-1, 1].map((s) => {
    const p = new THREE.Group(); p.position.set(s * 0.36 * w, 1.15, 0);
    p.add(mesh(new THREE.BoxGeometry(0.12, 0.5, 0.14), robe, 0, -0.25, 0));
    p.add(mesh(new THREE.SphereGeometry(0.065, 10, 8), skin, 0, -0.54, 0));
    p.rotation.x = -0.3; g.add(p); return p;
  });
  g.userData = { armR: arms[1], armL: arms[0], smile: sm };
  g.scale.y = L.h || 1;
  return g;
}
function curatorAnim(g, wv, dt) {
  const u = g.userData, k = Math.min(1, dt * 10);
  u.armR.rotation.z += ((wv ? 2.5 + Math.sin(time * 9) * 0.4 : 0.1) - u.armR.rotation.z) * k;
  u.armR.rotation.x += ((wv ? 0 : -0.3) - u.armR.rotation.x) * k;
  const sc = wv ? 1.5 : 1;
  u.smile.scale.x += (sc - u.smile.scale.x) * k; u.smile.scale.y = u.smile.scale.x;
}

/* 牆上的博物館告示 */
const PL = [['請勿觸摸', '✋', 1], ['請勿飲食', '🍔', 1], ['請保持安靜', '🤫', 1], ['禁止閃光燈', '📷', 1], ['請勿奔跑', '🏃', 1], ['請勿攀爬展櫃', '🧗', 1], ['禁止吸菸', '🚬', 1], ['請愛護文物', '💛', 0], ['請依序參觀', '🚶', 0], ['兒童請由大人陪同', '👨‍👧', 0]];
function plaque(p, x, z, nx, nz, y) {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256;
  const c = cv.getContext('2d'), col = p[2] ? '#c0392b' : '#1f6fb2';
  c.fillStyle = '#f7f3e8'; c.fillRect(0, 0, 512, 256);
  c.strokeStyle = col; c.lineWidth = 14; c.strokeRect(7, 7, 498, 242);
  c.font = '84px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(p[1], 256, 92);
  if (p[2]) { c.lineWidth = 12; c.beginPath(); c.arc(256, 92, 62, 0, Math.PI * 2); c.moveTo(212, 48); c.lineTo(300, 136); c.stroke(); }
  c.fillStyle = col; c.font = 'bold ' + (p[0].length > 6 ? 50 : 68) + 'px "Noto Sans TC",sans-serif'; c.fillText(p[0], 256, 201);
  const m = mesh(new THREE.PlaneGeometry(1.6, 0.8), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv) }), x, y || 2.3, z);
  m.rotation.y = Math.atan2(nx, nz);
  museum.scene.add(m);
}
function profV(u) { const P = LAYOUT.petalProfile; for (let k = 0; k < P.length - 1; k++) if (u >= P[k][0] && u <= P[k + 1][0]) return P[k][1] + (P[k + 1][1] - P[k][1]) * (u - P[k][0]) / (P[k + 1][0] - P[k][0]); return 5; }
function buildPlaques() {
  ZONES.forEach((z, i) => {
    const d = petalDir(i);
    [[19.5, 1], [19.5, -1], [25, 1], [25, -1]].forEach((q, j) => {
      const u = q[0], sd = q[1], sl = (profV(u + 0.5) - profV(u - 0.5)), nu = sl, nv = -sd;
      let nx = nu * d.dx - nv * d.dz, nz = nu * d.dz + nv * d.dx; const L = Math.hypot(nx, nz); nx /= L; nz /= L;
      const p = petalPt(i, u, profV(u) * sd);
      plaque(PL[(i * 4 + j) % PL.length], p[0] + nx * 0.36, p[1] + nz * 0.36, nx, nz);
    });
  });
  [48, 72, 108, 132, 228, 252, 288, 312].forEach((a, k) => { const r = rad(a), R = LAYOUT.hubR - 0.36; plaque(PL[(k * 3 + 1) % PL.length], R * Math.cos(r), -R * Math.sin(r), -Math.cos(r), Math.sin(r)); });
  [-41, -35].forEach((x, k) => { plaque(PL[(k + 2) % PL.length], x, -7.64, 0, 1); plaque(PL[(k + 7) % PL.length], x, 7.64, 0, -1); });
  [34.5, 41.5].forEach((x, k) => plaque(PL[(k + 4) % PL.length], x, -7.64, 0, 1));
  const SH = [['請排隊結帳', '🛒', 0], ['商品售出恕不退換', '🧾', 0], ['請勿試吃', '🍪', 1], ['小心地滑', '⚠️', 0]];
  [14.5, 19].forEach((z, k) => { plaque(SH[k], SHOP.x0 + 0.36, z, 1, 0); plaque(SH[k + 2], SHOP.x1 - 0.36, z, -1, 0); });
}

/* 紀念品商店 */
function buildShop() {
  const s = museum.scene, S = SHOP;
  addFloorRect(S.x0, S.x1, S.z0, S.z1, std(0x3a2f33, { roughness: 0.4, metalness: 0.2 }));
  const rug = mesh(new THREE.PlaneGeometry(5, 11), basic(0xb04a6e, { transparent: true, opacity: 0.5 }), S.cx, 0.02, 15); rug.rotation.x = -Math.PI / 2; s.add(rug);
  addWall(S.x0, S.z0, S.x0, S.z1); addWall(S.x1, S.z0, S.x1, S.z1); addWall(S.x0, S.z1, S.x1, S.z1);
  const l = new THREE.PointLight(0xffe0c0, 1.5, 30, 1.2); l.position.set(S.cx, 5, 16); s.add(l);
  const lin = mesh(new THREE.BoxGeometry(LAYOUT.doorHalf * 2, 1.6, WALL_T), std(0x2e2a40), S.cx, 4.2, S.z0); s.add(lin); wallMeshes.push(lin);
  const a = makeSign(['東南側', '紀念品商店', '答題賺金幣・換紀念品'], '#ff9ecb', LAYOUT.doorHalf * 2, 1.6); a.rotation.y = Math.PI; a.position.set(S.cx, 4.2, S.z0 - 0.35); s.add(a);
  const b = makeSign(['歡迎光臨', '光譜紀念品商店', '店員在櫃台等你'], '#ff9ecb', LAYOUT.doorHalf * 2, 1.6); b.position.set(S.cx, 4.2, S.z0 + 0.35); s.add(b);
  s.add(mesh(new THREE.BoxGeometry(6.4, 1.0, 1.1), std(0x7a4b2a), S.cx, 0.5, 21.4));
  addCapsule(S.cx - 3.2, 21.4, S.cx + 3.2, 21.4, 0.8);
  const ck = buildCurator({ robe: 0x2a9d8f, color: 0xffd166 }, LOOKS.clerk);
  ck.position.set(S.clerk.x, 0, S.clerk.z); s.add(ck);
  const nm = makeLabel('紀念品店員', { sx: 2.6, sy: 0.65, color: '#ff9ecb' }); nm.position.set(S.clerk.x, 2.45, S.clerk.z); s.add(nm);
  museum.clerk = { group: ck, x: S.clerk.x, z: S.clerk.z };
  SOUV.forEach((it, k) => {
    let x, z, y;
    if (k < 5) { x = 33.8; z = 11 + k * 2.3; y = 1.55; } else if (k < 10) { x = 42.2; z = 11 + (k - 5) * 2.3; y = 1.55; } else { x = 35.4 + (k - 10) * 1.3; z = 21.4; y = 1.7; }
    if (k < 10) { s.add(mesh(new THREE.BoxGeometry(0.9, 0.9, 0.9), std(0x5a4a52, { roughness: 0.5 }), x, 0.45, z)); addCapsule(x, z, x, z, 0.6); }
    const sp = makeLabel(it.icon, { w: 128, h: 128, sx: 0.9, sy: 0.9, bg: null, font: '90px sans-serif' });
    sp.material.depthTest = true; sp.position.set(x, y, z); s.add(sp);
    museum.bobbers.push({ sp, y });
  });
}

/* ---------------------------- 渲染器與場景 ---------------------------- */
const canvas = $('#c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

const museum = {
  scene: new THREE.Scene(), cam: new THREE.PerspectiveCamera(55, 1, 0.1, 220),
  player: null, pet: null, curators: [], spinners: [], director: null, bobbers: [], nameTag: null, clerk: null,
  halo: null, haloT: -1, treasure: null, honor: null, honorLight: null, lock: null, hint: null,
};

/* 碰撞：牆（線段）、展櫃、策展人、展台（圓）都登記成「膠囊」：線段 + 半徑。
   玩家是一個圓，只要碰到就不能前進；x、z 分開判斷，所以可以沿著牆滑動。 */
const colliders = [];
const wallMeshes = [];      // 相機被牆擋住時用
const wallLines = [];       // 小地圖畫牆用
const caseRects = [];       // 小地圖畫展櫃用
const shapes = { petals: [] };
const WALL_T = 0.6;
const wallMat = std(0x3a3650, { roughness: 0.9 });

function addCapsule(x1, z1, x2, z2, r) { colliders.push({ x1, z1, x2, z2, r }); }
function segDist2(px, pz, c) {
  const vx = c.x2 - c.x1, vz = c.z2 - c.z1, wx = px - c.x1, wz = pz - c.z1;
  const L = vx * vx + vz * vz;
  const t = L ? clamp((wx * vx + wz * vz) / L, 0, 1) : 0;
  const dx = wx - t * vx, dz = wz - t * vz;
  return dx * dx + dz * dz;
}
function blocked(x, z, r) {
  for (let i = 0; i < colliders.length; i++) {
    const c = colliders[i], rr = r + c.r;
    if (segDist2(x, z, c) < rr * rr) return true;
  }
  return false;
}
function moveWithCollision(obj, dx, dz, r) {
  if (!blocked(obj.position.x + dx, obj.position.z, r)) obj.position.x += dx;
  if (!blocked(obj.position.x, obj.position.z + dz, r)) obj.position.z += dz;
}

function addWall(x1, z1, x2, z2) {
  const dx = x2 - x1, dz = z2 - z1, len = Math.hypot(dx, dz);
  const m = mesh(new THREE.BoxGeometry(len + 0.3, LAYOUT.wallH, WALL_T), wallMat, (x1 + x2) / 2, LAYOUT.wallH / 2, (z1 + z2) / 2);
  m.rotation.y = -Math.atan2(dz, dx);
  museum.scene.add(m);
  wallMeshes.push(m);
  addCapsule(x1, z1, x2, z2, WALL_T / 2);
  wallLines.push([x1, z1, x2, z2]);
}
function floorShape(pts, mat, y) {
  const sh = new THREE.Shape();
  pts.forEach((p, k) => { if (k) sh.lineTo(p[0], -p[1]); else sh.moveTo(p[0], -p[1]); });
  const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), mat);
  m.rotation.x = -Math.PI / 2;
  m.position.y = y;
  return m;
}
function addFloorRect(x0, x1, z0, z1, mat) {
  const f = mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), mat, (x0 + x1) / 2, 0, (z0 + z1) / 2);
  f.rotation.x = -Math.PI / 2;
  museum.scene.add(f);
}
/* 掛在大廳牆上、門的上方的告示（朝向大廳中心） */
function addDoorSign(angle, lines, color) {
  const a = rad(angle), dx = Math.cos(a), dz = -Math.sin(a), px = -dz, pz = dx, R = LAYOUT.hubR;
  const lin = mesh(new THREE.BoxGeometry(LAYOUT.doorHalf * 2, 1.6, WALL_T), std(0x2e2a40), dx * R, 4.2, dz * R);
  lin.rotation.y = -Math.atan2(pz, px);
  museum.scene.add(lin);
  wallMeshes.push(lin);
  const sg = makeSign(lines, color, LAYOUT.doorHalf * 2, 1.6);
  sg.rotation.y = Math.atan2(-dx, -dz);
  sg.position.set(dx * (R - 0.35), 4.2, dz * (R - 0.35));
  museum.scene.add(sg);
}

function buildMuseum() {
  const s = museum.scene, R = LAYOUT.hubR, F = LAYOUT.forum, Lb = LAYOUT.lobby;
  s.background = new THREE.Color(0x12101a);
  s.fog = new THREE.Fog(0x12101a, 45, 150);
  s.add(new THREE.HemisphereLight(0xffffff, 0x3a3550, 0.74));
  const floorMat = std(0x2b2936, { roughness: 0.35, metalness: 0.25 });
  const floorMat2 = std(0x2b2936, { roughness: 0.35, metalness: 0.25, side: THREE.DoubleSide });

  /* ---- 中央圓形大廳 HUB ---- */
  const hubFloor = mesh(new THREE.CircleGeometry(R, 64), floorMat, 0, 0, 0);
  hubFloor.rotation.x = -Math.PI / 2;
  s.add(hubFloor);
  const hubLight = new THREE.PointLight(0xfff0dc, 1.2, 40, 1.2);
  hubLight.position.set(0, 6, 0);
  s.add(hubLight);
  // 圓牆：留 8 個門（6 間展廳 + 東西兩條通道）
  const doors = [0, 30, 90, 150, 180, 210, 270, 330];
  const alpha = Math.asin(LAYOUT.doorHalf / R) * 180 / Math.PI;
  const hp = (deg) => [R * Math.cos(rad(deg)), -R * Math.sin(rad(deg))];
  doors.forEach((d0, k) => {
    const a0 = d0 + alpha, a1 = (k === doors.length - 1 ? doors[0] + 360 : doors[k + 1]) - alpha;
    const n = Math.max(1, Math.ceil((a1 - a0) / 6));
    for (let j = 0; j < n; j++) {
      const p = hp(a0 + (a1 - a0) * j / n), q = hp(a0 + (a1 - a0) * (j + 1) / n);
      addWall(p[0], p[1], q[0], q[1]);
    }
  });
  // 中央的光譜稜鏡（會擋路）
  s.add(mesh(new THREE.CylinderGeometry(1.3, 1.6, 0.8, 24), std(0xf0ece2, { roughness: 0.4 }), 0, 0.4, 0));
  const prism = mesh(new THREE.OctahedronGeometry(0.85), std(0xffffff, { emissive: 0x9aa4ff, emissiveIntensity: 0.5, metalness: 0.3, roughness: 0.2 }), 0, 1.9, 0);
  s.add(prism);
  museum.spinners.push(prism);
  ZONES.forEach((z, i) => {
    const arc = mesh(new THREE.RingGeometry(2.3, 2.9, 12, 1, rad(LAYOUT.petalAngles[i] - 27), rad(54)), basic(z.color, { side: THREE.DoubleSide }), 0, 0.03, 0);
    arc.rotation.x = -Math.PI / 2;
    s.add(arc);
  });
  addCapsule(0, 0, 0, 0, 1.7);
  // 從中心通往每個展廳的色帶
  ZONES.forEach((z, i) => {
    const d = petalDir(i);
    const st = mesh(new THREE.PlaneGeometry(6, 0.45), basic(z.color, { transparent: true, opacity: 0.75 }), d.dx * 6.8, 0.025, d.dz * 6.8);
    st.rotation.x = -Math.PI / 2;
    st.rotation.z = Math.atan2(d.dz, d.dx);
    s.add(st);
  });

  /* ---- 東西兩條通道、入口大廳、結算廳 ---- */
  [-1, 1].forEach((sg) => {
    const cx0 = sg * 9.85, cx1 = sg * 31, ch = LAYOUT.corridorHalf;
    addWall(cx0, ch, cx1, ch);
    addWall(cx0, -ch, cx1, -ch);
    addFloorRect(Math.min(cx0, cx1), Math.max(cx0, cx1), -ch, ch, floorMat);
    const rm = sg < 0 ? Lb : F;
    const far = sg < 0 ? rm.x0 : rm.x1, near = sg < 0 ? rm.x1 : rm.x0;
    addFloorRect(rm.x0, rm.x1, rm.z0, rm.z1, floorMat);
    addWall(rm.x0, rm.z0, rm.x1, rm.z0);
    if (sg > 0) { addWall(rm.x0, rm.z1, SHOP.cx - LAYOUT.doorHalf, rm.z1); addWall(SHOP.cx + LAYOUT.doorHalf, rm.z1, rm.x1, rm.z1); } else addWall(rm.x0, rm.z1, rm.x1, rm.z1);
    addWall(far, rm.z0, far, rm.z1);
    addWall(near, rm.z0, near, -ch);
    addWall(near, ch, near, rm.z1);
  });
  addDoorSign(0, ['東側', '分級結算廳', '完成六區後開放'], '#ffd166');
  addDoorSign(180, ['西側', '入口大廳', '館長在這裡'], '#bfc8ff');

  /* ---- 六間花瓣形展廳 ---- */
  ZONES.forEach((z, i) => {
    const d = petalDir(i);
    const right = LAYOUT.petalProfile;
    const pts = right.map((p) => petalPt(i, p[0], p[1]))
      .concat(right.slice(0, -1).reverse().map((p) => petalPt(i, p[0], -p[1])));
    shapes.petals.push(pts);
    for (let k = 0; k < pts.length - 1; k++) addWall(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1]);
    s.add(floorShape(pts, floorMat2, 0.005));
    s.add(floorShape(pts, basic(z.color, { transparent: true, opacity: 0.16, side: THREE.DoubleSide }), 0.02));
    const lp = petalPt(i, 21, 0);
    const light = new THREE.PointLight(z.color, 1.5, 26, 1.4);
    light.position.set(lp[0], 4.5, lp[1]);
    s.add(light);
    addDoorSign(LAYOUT.petalAngles[i], ['第 ' + (i + 1) + ' 區', z.name, z.topic], z.css);
    const bp = petalPt(i, 30.2, 0);
    const big = makeSign(['第 ' + (i + 1) + ' 區', z.name, z.topic], z.css, 5.4, 1.6);
    big.rotation.y = Math.atan2(-d.dx, -d.dz);
    big.position.set(bp[0], 3.6, bp[1]);
    s.add(big);

    // 四個玻璃展櫃（會擋路）
    [[16, -3.6], [16, 3.6], [27, -4.0], [27, 4.0]].forEach((uv, k) => {
      const p = petalPt(i, uv[0], uv[1]);
      s.add(mesh(new THREE.BoxGeometry(1.5, 1.0, 1.5), std(0x2a2833, { roughness: 0.4 }), p[0], 0.5, p[1]));
      s.add(mesh(new THREE.BoxGeometry(1.4, 1.5, 1.4), std(0xcfe8ff, { transparent: true, opacity: 0.14, roughness: 0.05 }), p[0], 1.75, p[1]));
      const art = buildArtifact(i, k);
      art.position.set(p[0], 1.2, p[1]);
      s.add(art);
      museum.spinners.push(art);
      addCapsule(p[0], p[1], p[0], p[1], 0.95);
      caseRects.push([p[0], p[1]]);
    });

    // 策展人
    const cur = buildCurator(z);
    cur.position.set(z.cx, 0, z.cz);
    s.add(cur);
    addCapsule(z.cx, z.cz, z.cx, z.cz, 0.55);
    const name = makeLabel(z.curator, { sx: 2.6, sy: 0.65, color: z.css });
    name.position.set(z.cx, 2.45, z.cz);
    s.add(name);
    const mark = makeLabel('❗', { w: 128, h: 128, sx: 0.8, sy: 0.8, bg: null, font: '88px sans-serif' });
    mark.position.set(z.cx, 3.1, z.cz);
    s.add(mark);
    const ring = mesh(new THREE.RingGeometry(CONFIG.triggerRadius - 0.12, CONFIG.triggerRadius, 64), basic(z.color, { transparent: true, opacity: 0.35, side: THREE.DoubleSide }), z.cx, 0.03, z.cz);
    ring.rotation.x = -Math.PI / 2;
    s.add(ring);
    museum.curators.push({ group: cur, name, mark, ring, x: z.cx, z: z.cz, done: false });
  });

  museum.halo = mesh(new THREE.RingGeometry(0.7, 0.95, 40), basic(0x2ec4a0, { transparent: true, opacity: 0, side: THREE.DoubleSide }));
  museum.halo.rotation.x = -Math.PI / 2;
  s.add(museum.halo);

  buildLobby();
  buildForum();
  buildShop();
  buildPlaques();
  buildHintBoard();
}

function buildLobby() {
  const s = museum.scene, Lb = LAYOUT.lobby, D = LAYOUT.director;
  const warm = new THREE.PointLight(0xffe2b0, 1.3, 26, 1.2);
  warm.position.set((Lb.x0 + Lb.x1) / 2, 5, 0);
  s.add(warm);
  const rug = mesh(new THREE.PlaneGeometry(9, 6), basic(0x7a3b3b, { transparent: true, opacity: 0.55 }), -37.5, 0.02, 0);
  rug.rotation.x = -Math.PI / 2;
  s.add(rug);
  // 服務台（會擋路）
  s.add(mesh(new THREE.BoxGeometry(1.1, 1.1, 5.6), std(0x6b4f3a), Lb.x0 + 1.6, 0.55, 0));
  addCapsule(Lb.x0 + 1.6, -2.4, Lb.x0 + 1.6, 2.4, 0.7);
  // 長椅
  [-5, 5].forEach((bz) => {
    s.add(mesh(new THREE.BoxGeometry(0.8, 0.5, 2.6), std(0x6b4f3a), -33, 0.25, bz));
    addCapsule(-33, bz - 1, -33, bz + 1, 0.55);
  });
  const sign = makeSign(['歡迎光臨', '光譜博物館', '探索六道光譜的文物故事'], '#ffd166', 7, 1.9);
  sign.rotation.y = Math.PI / 2;
  sign.position.set(Lb.x0 + 0.36, 3.6, 0);
  s.add(sign);
  // 館長
  const dir = buildCurator({ robe: 0x2d2a4a, color: 0xffd166 }, LOOKS.director);
  dir.position.set(D.x, 0, D.z);
  s.add(dir);
  addCapsule(D.x, D.z, D.x, D.z, 0.55);
  const name = makeLabel('博物館館長', { sx: 2.6, sy: 0.65, color: '#ffd166' });
  name.position.set(D.x, 2.45, D.z);
  s.add(name);
  const mark = makeLabel('💬', { w: 128, h: 128, sx: 0.8, sy: 0.8, bg: null, font: '88px sans-serif' });
  mark.position.set(D.x, 3.1, D.z);
  s.add(mark);
  museum.director = { group: dir, name, mark, x: D.x, z: D.z };
}

function buildForum() {
  const s = museum.scene, F = LAYOUT.forum;
  const g = new THREE.Group();
  g.position.set(F.cx, 0, 0);
  g.add(mesh(new THREE.CylinderGeometry(5, 5, 0.1, 48), std(0x24202f, { roughness: 0.3, metalness: 0.3 }), 0, 0.05, 0));
  g.add(mesh(new THREE.CylinderGeometry(1.5, 1.7, 1.1, 32), std(0xf0ece2, { roughness: 0.4 }), 0, 0.55, 0));
  const ring = mesh(new THREE.TorusGeometry(5, 0.06, 8, 80), basic(0xffd166), 0, 0.12, 0);
  ring.rotation.x = Math.PI / 2;
  g.add(ring);
  ZONES.forEach((z, i) => g.add(mesh(new THREE.BoxGeometry(0.2, 4.4, 0.2), basic(z.color), 6.4, 2.2, -5 + i * 2)));
  const l = new THREE.PointLight(0xffffff, 1.6, 28, 1.2);
  l.position.set(0, 5.5, 2);
  g.add(l);
  s.add(g);
  museum.honor = g;
  museum.honorLight = l;
  addCapsule(F.cx, 0, F.cx, 0, 1.7);
  const sign = makeSign(['完成六區的導覽員', '分級結算廳', '領取勳章與寶物'], '#ffd166', 7, 1.9);
  sign.rotation.y = -Math.PI / 2;
  sign.position.set(F.x1 - 0.36, 3.4, 0);
  s.add(sign);
  museum.lock = makeLabel('？', { w: 128, h: 128, sx: 1.2, sy: 1.2, bg: null, color: '#ffd166', font: 'bold 100px sans-serif' });
  museum.lock.position.set(F.cx, 2.4, 0);
  s.add(museum.lock);
}

/* ---------------------------- 導覽提示牌（會跑出來講話的角色） ---------------------------- */
function wrapText(text, perLine) {
  const lines = [];
  for (let i = 0; i < text.length; i += perLine) lines.push(text.slice(i, i + perLine));
  return lines;
}
function drawBubble(sp, text) {
  const cv = sp.userData.cv, ctx = cv.getContext('2d'), w = cv.width, h = cv.height;
  ctx.clearRect(0, 0, w, h);
  const bh = h - 50, r = 34;
  ctx.fillStyle = 'rgba(255,255,255,.97)';
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(r, 4); ctx.lineTo(w - r, 4); ctx.quadraticCurveTo(w - 4, 4, w - 4, r);
  ctx.lineTo(w - 4, bh - r); ctx.quadraticCurveTo(w - 4, bh, w - r, bh);
  ctx.lineTo(w / 2 + 28, bh); ctx.lineTo(w / 2, h - 6); ctx.lineTo(w / 2 - 28, bh);
  ctx.lineTo(r, bh); ctx.quadraticCurveTo(4, bh, 4, bh - r);
  ctx.lineTo(4, r); ctx.quadraticCurveTo(4, 4, r, 4);
  ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#8d5a2b';
  ctx.font = 'bold 30px "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('📢 導覽提示牌', 32, 40);
  ctx.fillStyle = '#241c05';
  ctx.font = 'bold 36px "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';
  const lines = wrapText(text, 15).slice(0, 6);
  lines.forEach((ln, i) => ctx.fillText(ln, 32, 100 + i * 46));
  sp.material.map.needsUpdate = true;
}
function buildHintBoard() {
  const g = new THREE.Group();
  const wood = std(0x8d5a2b, { roughness: 0.8 });
  g.add(mesh(new THREE.CylinderGeometry(0.06, 0.07, 1.2, 10), wood, 0, 0.6, 0));
  [-1, 1].forEach((sd) => g.add(mesh(new THREE.BoxGeometry(0.2, 0.08, 0.32), wood, sd * 0.18, 0.04, 0.06)));
  g.add(mesh(new THREE.BoxGeometry(1.5, 1.1, 0.14), wood, 0, 1.65, 0));
  // 臉（用畫布畫：標題帶、眼睛、腮紅、微笑）
  const cv = document.createElement('canvas');
  cv.width = 256; cv.height = 188;
  const c = cv.getContext('2d');
  c.fillStyle = '#fff3d6'; c.fillRect(0, 0, 256, 188);
  c.fillStyle = '#ffd166'; c.fillRect(0, 0, 256, 46);
  c.fillStyle = '#5a3a14'; c.font = 'bold 28px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText('導覽提示牌', 128, 25);
  c.fillStyle = '#222';
  c.beginPath(); c.ellipse(88, 100, 12, 16, 0, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.ellipse(168, 100, 12, 16, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#fff';
  c.beginPath(); c.arc(92, 94, 4, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.arc(172, 94, 4, 0, Math.PI * 2); c.fill();
  c.fillStyle = 'rgba(255,120,130,.55)';
  c.beginPath(); c.arc(60, 135, 14, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.arc(196, 135, 14, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#222'; c.lineWidth = 7; c.lineCap = 'round';
  c.beginPath(); c.arc(128, 128, 34, 0.2 * Math.PI, 0.8 * Math.PI); c.stroke();
  g.add(mesh(new THREE.PlaneGeometry(1.36, 0.96), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv) }), 0, 1.65, 0.075));
  // 會揮動的小手
  const arms = [-1, 1].map((sd) => {
    const p = new THREE.Group();
    p.position.set(sd * 0.82, 1.6, 0);
    const a = mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.5, 8), wood, sd * 0.2, -0.05, 0);
    a.rotation.z = sd * 1.1;
    p.add(a);
    g.add(p);
    return p;
  });
  // 說話泡泡
  const bcv = document.createElement('canvas');
  bcv.width = 640; bcv.height = 380;
  const bub = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(bcv), transparent: true, depthTest: false }));
  bub.userData = { cv: bcv };
  bub.scale.set(4.6, 2.73, 1);
  bub.position.set(0, 3.6, 0);
  bub.renderOrder = 10;
  g.add(bub);
  g.visible = false;
  g.scale.setScalar(0.001);
  museum.scene.add(g);
  museum.hint = { group: g, arms, bubble: bub, show: false, t: 0 };
}
const easeOutBack = (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };

function showHintBoard(text) {
  const h = museum.hint, P = museum.player;
  const rx = Math.cos(orbit.yaw), rz = -Math.sin(orbit.yaw);        // 相機的右邊
  h.group.position.set(P.position.x + rx * 1.7, 0, P.position.z + rz * 1.7);
  drawBubble(h.bubble, text);
  h.group.visible = true;
  h.show = true;
  h.t = 0;
}
function hideHintBoard() { if (museum.hint) museum.hint.show = false; }
function updateHintBoard(dt) {
  const h = museum.hint;
  if (!h.group.visible) return;
  h.t = clamp(h.t + (h.show ? dt / 0.5 : -dt / 0.25), 0, 1);
  const sc = h.show ? easeOutBack(h.t) : h.t;
  h.group.scale.setScalar(Math.max(0.001, sc));
  if (!h.show && h.t <= 0) { h.group.visible = false; return; }
  h.group.rotation.y = lerpAngle(h.group.rotation.y, orbit.yaw, 1 - Math.exp(-10 * dt));
  h.group.children.forEach((ch) => { if (ch.userData && ch.userData.cv) return; });
  h.arms[1].rotation.z = Math.sin(time * 8) * 0.5;
  h.arms[0].rotation.z = Math.sin(time * 8 + 1.5) * 0.2;
  h.group.position.y = Math.sin(time * 3) * 0.05;
}

/* ---------------------------- 角色與寵物的建立／更換 ---------------------------- */
function rebuildPlayer() {
  const s = museum.scene;
  let px = LAYOUT.spawn.x, pz = LAYOUT.spawn.z, rot = -Math.PI / 2;
  if (museum.player) {
    px = museum.player.position.x; pz = museum.player.position.z; rot = museum.player.rotation.y;
    s.remove(museum.player);
  }
  museum.player = buildAvatar(cfg);
  museum.player.position.set(px, 0, pz);
  museum.player.rotation.y = rot;
  s.add(museum.player);
  applyBody();
  if (!museum.nameTag) { museum.nameTag = makeLabel(cfg.name, { sx: 2.2, sy: 0.55, color: '#ffd166' }); s.add(museum.nameTag); }
}
function rebuildPet() {
  const s = museum.scene;
  let px = LAYOUT.spawn.x + 1.2, pz = LAYOUT.spawn.z + 1.6, rot = 0;
  if (museum.pet) {
    px = museum.pet.position.x; pz = museum.pet.position.z; rot = museum.pet.rotation.y;
    s.remove(museum.pet);
  }
  museum.pet = buildPet(cfg.pet);
  museum.pet.position.set(px, 0, pz);
  museum.pet.rotation.y = rot;
  museum.pet.userData.jumpT = 0;
  s.add(museum.pet);
}

/* ---------------------------- 視角（滑鼠控制） ---------------------------- */
const orbit = { yaw: Math.PI / 2, pitch: 0.42, dist: 7, tx: LAYOUT.spawn.x, ty: 1.4, tz: LAYOUT.spawn.z, drag: false };
const view = { x: 0, y: 0 };
const raycaster = new THREE.Raycaster();
const _dir = new THREE.Vector3(), _org = new THREE.Vector3();

function updateCamera(dt) {
  const cam = museum.cam, P = museum.player;
  if (state.phase === 'result') {
    cam.position.set(LAYOUT.forum.cx, 3.6, 7.2);
    cam.lookAt(LAYOUT.forum.cx, 1.7, 0);
  } else {
    const k = 1 - Math.exp(-14 * dt);
    orbit.tx += (P.position.x - orbit.tx) * k;
    orbit.tz += (P.position.z - orbit.tz) * k;
    if (state.phase === 'intro' && !orbit.drag) orbit.yaw += dt * 0.25;
    const cp = Math.cos(orbit.pitch);
    _dir.set(Math.sin(orbit.yaw) * cp, Math.sin(orbit.pitch), Math.cos(orbit.yaw) * cp);
    let dist = orbit.dist;
    _org.set(orbit.tx, orbit.ty, orbit.tz);
    raycaster.set(_org, _dir);
    raycaster.far = dist;
    const hit = raycaster.intersectObjects(wallMeshes, false);
    if (hit.length) dist = Math.max(1.5, hit[0].distance - 0.5);
    cam.position.set(orbit.tx + _dir.x * dist, orbit.ty + _dir.y * dist, orbit.tz + _dir.z * dist);
    cam.lookAt(orbit.tx, orbit.ty, orbit.tz);
  }
  // 面板蓋住的部分，把角色往空的那一邊推
  const w = window.innerWidth, h = window.innerHeight;
  let tx = 0, ty = 0;
  if (state.phase === 'result') {
    const r = $('#result');
    if (r.offsetWidth >= w * 0.95) ty = r.offsetHeight / 2; else tx = r.offsetWidth / 2;
  } else {
    if (wardrobeOpen && (state.phase === 'intro' || state.phase === 'explore' || state.phase === 'quiz')) tx = $('#wardrobe').offsetWidth / 2;
    if (state.phase === 'quiz') ty = $('#qCard').offsetHeight / 2;
    if (state.phase === 'talk') ty = $('#talkCard').offsetHeight / 2;
    if (state.phase === 'shop') { const r = $('#shop'); if (r.offsetWidth >= w * 0.95) ty = r.offsetHeight / 2; else tx = r.offsetWidth / 2; }
  }
  const kk = 1 - Math.exp(-8 * dt);
  view.x += (tx - view.x) * kk;
  view.y += (ty - view.y) * kk;
  if (Math.abs(view.x) < 0.5 && Math.abs(view.y) < 0.5) cam.clearViewOffset();
  else cam.setViewOffset(w, h, view.x, view.y, w, h);
}

const pointers = new Map();
let pinchD = 0;
canvas.addEventListener('pointerdown', (e) => {
  if (state.phase === 'result') return;
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  canvas.setPointerCapture(e.pointerId);
  orbit.drag = true;
  if (pointers.size === 2) {
    const [a, b] = [...pointers.values()];
    pinchD = Math.hypot(a.x - b.x, a.y - b.y);
  }
});
canvas.addEventListener('pointermove', (e) => {
  const p = pointers.get(e.pointerId);
  if (!p) return;
  const dx = e.clientX - p.x, dy = e.clientY - p.y;
  p.x = e.clientX; p.y = e.clientY;
  if (pointers.size === 1) {
    orbit.yaw -= dx * 0.006;
    orbit.pitch = clamp(orbit.pitch + dy * 0.005, 0.08, 1.3);
  } else if (pointers.size === 2) {
    const [a, b] = [...pointers.values()];
    const nd = Math.hypot(a.x - b.x, a.y - b.y);
    orbit.dist = clamp(orbit.dist - (nd - pinchD) * 0.02, 3.5, 12);
    pinchD = nd;
  }
});
['pointerup', 'pointercancel'].forEach((t) => canvas.addEventListener(t, (e) => {
  pointers.delete(e.pointerId);
  if (!pointers.size) orbit.drag = false;
}));
canvas.addEventListener('wheel', (e) => {
  e.preventDefault();
  orbit.dist = clamp(orbit.dist + e.deltaY * 0.01, 3.5, 12);
}, { passive: false });

/* ---------------------------- 對話（館長、策展人道別共用） ---------------------------- */
const talk = { i: 0, chars: 0, lines: [], onEnd: null, endLabel: '下一句 ▶' };
function startTalk(lines, name, onEnd, endLabel) {
  talk.lines = lines; talk.i = 0; talk.onEnd = onEnd; talk.endLabel = endLabel || '下一句 ▶';
  $('#talkName').textContent = name;
  setPhase('talk');
  setTalkLine();
}
function setTalkLine() {
  talk.chars = 0;
  $('#talkText').textContent = '';
  $('#talkNext').textContent = talk.i >= talk.lines.length - 1 ? talk.endLabel : '下一句 ▶';
}
function advanceTalk() {
  const line = talk.lines[talk.i];
  if (talk.chars < line.length) { talk.chars = line.length; $('#talkText').textContent = line; return; }
  sfx('click');
  if (talk.i >= talk.lines.length - 1) { endTalkNow(); return; }
  talk.i++;
  setTalkLine();
}
function endTalkNow() { const f = talk.onEnd; talk.onEnd = null; if (f) f(); }
function endTalk() {
  museum.director.mark.visible = false;
  wardrobeOpen = true;
  setPhase('intro');
}
function updateTalk(dt) {
  if (state.phase !== 'talk') return;
  const line = talk.lines[talk.i];
  if (talk.chars < line.length) {
    talk.chars = Math.min(line.length, talk.chars + dt * 26);
    $('#talkText').textContent = line.slice(0, Math.floor(talk.chars));
  }
}

/* ---------------------------- 身高體型與名字 ---------------------------- */
function applyBody() { if (museum.player) museum.player.scale.set(cfg.build, cfg.height, cfg.build); }
function updateNameTag() { if (museum.nameTag) drawLabel(museum.nameTag, cfg.name, '#ffd166', 'rgba(20,18,28,.75)'); }
function bodyLabels() {
  $('#hLbl').textContent = '身高　約 ' + Math.round(150 * cfg.height) + ' cm';
  const b = cfg.build;
  $('#bLbl').textContent = '體型　' + (b < 0.9 ? '纖瘦' : b < 1.1 ? '標準' : b < 1.25 ? '微胖' : '圓滾滾');
}
function initBodyUI() {
  const n = $('#nameIn');
  n.value = cfg.name;
  n.addEventListener('input', () => { cfg.name = n.value.trim().slice(0, 8) || '小小導覽員'; updateNameTag(); });
  $('#hRange').addEventListener('input', (e) => { cfg.height = e.target.value / 100; applyBody(); bodyLabels(); });
  $('#bRange').addEventListener('input', (e) => { cfg.build = e.target.value / 100; applyBody(); bodyLabels(); });
  bodyLabels();
}

/* ---------------------------- 金幣與商店 ---------------------------- */
let shopLock = false;
function updateCoins(bump) {
  $('#coinN').textContent = state.coins;
  $('#ownN').textContent = state.owned.length;
  if (bump) { const p = $('#coinPill'); p.classList.remove('bump'); void p.offsetWidth; p.classList.add('bump'); }
}
function renderShop() {
  $('#shopCoins').innerHTML = '你的金幣：<b>🪙 ' + state.coins + '</b>　已收藏：<b>' + state.owned.length + ' / ' + SOUV.length + '</b>';
  $('#shopGrid').innerHTML = SOUV.map((it, k) => {
    const own = state.owned.includes(it.id), can = state.coins >= it.price;
    return '<div class="sitem' + (own ? ' own' : '') + '"><div class="si">' + it.icon + '</div><div class="sn">' + esc(it.name) + '</div><div class="sd">' + esc(it.desc) + '</div><div class="sz">第 ' + it.zone + ' 區主題</div><button class="buy" data-k="' + k + '"' + (own || !can ? ' disabled' : '') + '>' + (own ? '✓ 已擁有' : '🪙 ' + it.price + (can ? '　購買' : '　金幣不足')) + '</button></div>';
  }).join('');
  $('#shopGrid').querySelectorAll('.buy').forEach((b) => b.addEventListener('click', () => buy(+b.dataset.k)));
}
function buy(k) {
  const it = SOUV[k];
  if (state.owned.includes(it.id) || state.coins < it.price) return;
  state.coins -= it.price; state.owned.push(it.id);
  sfx('coin'); updateCoins(true); renderShop();
  toast('買到了：' + it.icon + ' ' + it.name, 1800);
}
function openShop() { Object.keys(keys).forEach((k) => { keys[k] = false; }); setPhase('shop'); renderShop(); sfx('click'); }
function closeShop() { shopLock = true; setPhase('explore'); sfx('click'); updateHud(true); }

/* ---------------------------- 人事通知書（解僱書／待聘用通知書／聘用書） ---------------------------- */
const HIRE_MIN = 80, PASS_MIN = 60;
function letterKind(score) { return score >= HIRE_MIN ? 'hire' : (score >= PASS_MIN ? 'pending' : 'fire'); }
const LETTERS = {
  fire: { title: '解 僱 書', stamp: 'FIRE', btn: '收下解僱書', again: '📄 再看一次解僱書' },
  pending: { title: '待聘用通知書', stamp: 'PENDING', btn: '收下通知書', again: '📄 再看一次待聘用通知書' },
  hire: { title: '聘 用 書', stamp: 'HIRED', btn: '收下聘用書', again: '📄 再看一次聘用書' },
};
function letterBody(kind) {
  const n = esc(cfg.name), cnt = state.log.length, sc = state.score;
  const note = (t) => '<p style="font-size:.88em;font-weight:400">' + t + '</p>';
  if (kind === 'hire') {
    return '<p>' + n + ' 同學：</p>'
      + '<p>您於「光譜博物館」見習導覽員考核中，共作答 ' + cnt + ' 題，成績為 <u>' + sc + ' 分</u>，達到正式聘用標準（' + HIRE_MIN + ' 分以上）。</p>'
      + '<p>經館長審慎評估，即日起<u>正式聘用您為本館導覽員</u>，請於上班日攜帶您的好奇心前來報到。</p>'
      + note('※ 館長補充：薪水是滿滿的文物故事，福利是整座博物館隨你逛！歡迎加入！');
  }
  if (kind === 'pending') {
    return '<p>' + n + ' 同學：</p>'
      + '<p>您於「光譜博物館」見習導覽員考核中，共作答 ' + cnt + ' 題，成績為 <u>' + sc + ' 分</u>，已達及格標準（' + PASS_MIN + ' 分），但尚未達正式聘用標準（' + HIRE_MIN + ' 分）。</p>'
      + '<p>經館長評估，您已列入<u>「待聘用」名單</u>，再努力 <u>' + (HIRE_MIN - sc) + ' 分</u>即可轉為正式聘用。</p>'
      + note('※ 館長補充：離聘用書只差一步了，回去把錯題解析再讀一遍，我很看好你！');
  }
  return '<p>' + n + ' 同學：</p>'
    + '<p>您於「光譜博物館」見習導覽員考核中，共作答 ' + cnt + ' 題，成績為 <u>' + sc + ' 分</u>，未達及格標準（' + PASS_MIN + ' 分）。</p>'
    + '<p>經館長審慎評估，即日起<u>解除您見習導覽員之職務</u>，請於今日歸還導覽員證。</p>'
    + note('※ 館長補充：回去把錯題解析多讀幾遍，歡迎隨時再來應徵！');
}
function showLetter(kind) {
  kind = kind || letterKind(state.score);
  const L = $('#letter'), info = LETTERS[kind];
  L.classList.remove('stamped', 'thud', 'k-fire', 'k-pending', 'k-hire');
  L.classList.add('k-' + kind);
  $('#letterTitle').textContent = info.title;
  $('#stamp').textContent = info.stamp;
  $('#fireClose').textContent = info.btn;
  $('#fireBody').innerHTML = letterBody(kind);
  $('#fire').classList.remove('hidden');
  sfx('click');
  setTimeout(() => L.classList.add('stamped'), 1100);
  setTimeout(() => { L.classList.add('thud'); sfx('stamp'); }, 1430);
}

/* ---------------------------- 更換造型面板 ---------------------------- */
let wardrobeOpen = false;
const optButtons = [];
function buildOptionsUI() {
  const root = $('#opts');
  OPTION_TITLES.forEach(([key, title]) => {
    const grp = document.createElement('div');
    grp.className = 'grp';
    grp.innerHTML = '<h3>' + title + '</h3>';
    const row = document.createElement('div');
    row.className = 'row';
    OPTIONS[key].forEach((opt) => {
      const b = document.createElement('button');
      const isArr = Array.isArray(opt);
      const val = isArr ? opt[0] : opt;
      if (isArr) b.textContent = opt[1];
      else { b.className = 'sw'; b.style.background = hex(opt); b.setAttribute('aria-label', title + ' ' + hex(opt)); }
      b.addEventListener('click', () => {
        cfg[key] = val;
        refreshOptionUI();
        if (key === 'pet') rebuildPet(); else rebuildPlayer();   // 立刻在場景中換上新造型
        sfx('click');
      });
      row.appendChild(b);
      optButtons.push({ b, key, val });
    });
    grp.appendChild(row);
    root.appendChild(grp);
  });
  refreshOptionUI();
}
function refreshOptionUI() {
  optButtons.forEach((o) => o.b.classList.toggle('on', cfg[o.key] === o.val));
}
function openWardrobe() { wardrobeOpen = true; syncUi(); sfx('click'); }
function closeWardrobe() { wardrobeOpen = false; syncUi(); sfx('click'); }

function syncUi() {
  const p = state.phase;
  const playing = p === 'explore' || p === 'quiz';
  $('#hudInfo').classList.toggle('hidden', !(playing || p === 'shop'));
  $('#coinPill').classList.toggle('hidden', !(playing || p === 'shop' || p === 'result'));
  $('#wardBtn').classList.toggle('hidden', !playing);
  $('#joy').style.visibility = p === 'explore' ? 'visible' : 'hidden';
  if (p !== 'explore') { joy.x = joy.y = 0; joy.id = null; $('#joyKnob').style.transform = ''; }
  $('#quiz').classList.toggle('hidden', p !== 'quiz');
  $('#talk').classList.toggle('hidden', p !== 'talk');
  $('#result').classList.toggle('hidden', p !== 'result');
  $('#shop').classList.toggle('hidden', p !== 'shop');
  $('#dragHint').classList.toggle('hidden', p === 'result' || p === 'talk' || p === 'shop');
  $('#wardrobe').classList.toggle('hidden', !(wardrobeOpen && (p === 'intro' || playing)));
  const intro = p === 'intro';
  $('#wClose').classList.toggle('hidden', intro);
  $('#wTitle').textContent = intro ? '設定你的導覽員' : '更換造型';
  $('#wSub').textContent = intro ? '取個名字、調整身高與體型、選好外觀和小寵物，就可以出發了。' : '改名、身高、體型與造型都會立刻生效，不影響闖關進度。';
  const btn = $('#wMain');
  if (intro) {
    if (state.bankReady) { btn.disabled = false; btn.textContent = '開始導覽（題庫 ' + state.bank.length + ' 題）'; }
    else if (state.loadError) { btn.disabled = true; btn.textContent = '題庫載入失敗'; }
    else { btn.disabled = true; btn.textContent = '題庫載入中…'; }
  } else { btn.disabled = false; btn.textContent = '完成'; }
}
function setPhase(p) { state.phase = p; syncUi(); }

/* ---------------------------- 問答流程 ---------------------------- */
function buildPlan() {
  const order = { '易': 0, '中': 1, '難': 2 };
  state.plan = ZONES.map((z, i) => {
    const pool = state.bank.filter((q) => q.zone === i + 1);
    const n = Math.min(pool.length, rand(CONFIG.perZoneMin, CONFIG.perZoneMax));
    return shuffle(pool).slice(0, n)
      .sort((a, b) => (order[a.difficulty] || 0) - (order[b.difficulty] || 0))
      .map((q) => Object.assign({}, q, { opts: shuffle(q.options.map((t, k) => ({ text: t, correct: k === q.answer - 1 }))) }));
  });
}

function refreshCuratorMarks() {
  museum.curators.forEach((c, i) => {
    c.done = i < state.zoneIdx;
    const cur = i === state.zoneIdx;
    drawLabel(c.mark, c.done ? '✅' : (cur ? '❗' : '🔒'), '#fff', null);
    c.ring.visible = cur;
  });
}

function startGame() {
  if (!state.bankReady) return;
  ensureAudio();
  sfx('click');
  state.log = [];
  state.zoneIdx = 0;
  state.qi = 0;
  buildPlan();
  state.coins = 0; state.owned = []; shopLock = false; updateCoins();
  refreshCuratorMarks();
  wardrobeOpen = false;
  museum.player.rotation.y = Math.PI / 2;     // 面向東（往中央大廳）
  orbit.yaw = -Math.PI / 2;
  orbit.dist = 7;
  setPhase('explore');
  updateHud(true);
  toast('跟著地上發光的箭頭走：先往東進中央大廳，第 1 區在左手邊（西北方）。用左下角搖桿移動', 5200);
}

function currentZone() { return ZONES[Math.min(state.zoneIdx, ZONES.length - 1)]; }

function startZoneQuiz() {
  const cur = museum.curators[state.zoneIdx];
  cur.waving = false;
  const P = museum.player;
  P.rotation.y = Math.atan2(cur.x - P.position.x, cur.z - P.position.z);
  state.qi = 0;
  Object.keys(keys).forEach((k) => { keys[k] = false; });
  setPhase('quiz');
  sfx('click');
  showQuestion();
}

const HINT_SVG = '<svg class="hintchar" viewBox="0 0 64 72" aria-hidden="true"><rect x="29" y="40" width="6" height="26" rx="2" fill="#8d5a2b"/><rect x="6" y="6" width="52" height="38" rx="6" fill="#8d5a2b"/><rect x="10" y="10" width="44" height="30" rx="4" fill="#fff3d6"/><rect x="10" y="10" width="44" height="9" rx="4" fill="#ffd166"/><ellipse cx="23" cy="28" rx="3.2" ry="4" fill="#222"/><ellipse cx="41" cy="28" rx="3.2" ry="4" fill="#222"/><path d="M24 34 Q32 41 40 34" stroke="#222" stroke-width="2.5" fill="none" stroke-linecap="round"/><circle cx="17" cy="33" r="3" fill="#ff9aa2" opacity=".7"/><circle cx="47" cy="33" r="3" fill="#ff9aa2" opacity=".7"/></svg>';

function showQuestion() {
  const z = currentZone();
  const list = state.plan[state.zoneIdx];
  const q = list[state.qi];
  state.hintUsed = false;
  state.answered = false;
  hideHintBoard();
  const card = $('#qCard');
  card.classList.remove('shake', 'glow');
  card.style.setProperty('--zc', z.css);
  $('#quiz').style.setProperty('--zc', z.css);
  $('#qZone').innerHTML = '<b>' + esc(z.name) + '</b>｜' + esc(z.curator) + '：第 ' + (state.qi + 1) + ' / ' + list.length + ' 題';
  $('#qDiff').textContent = '難度：' + q.difficulty;
  $('#qText').textContent = q.question;
  const wrap = $('#qOpts');
  wrap.innerHTML = '';
  q.opts.forEach((o, idx) => {
    const b = document.createElement('button');
    b.className = 'opt';
    b.innerHTML = '<span class="n">' + (idx + 1) + '</span><span></span>';
    b.lastChild.textContent = o.text;
    b.addEventListener('click', () => answer(idx));
    wrap.appendChild(b);
  });
  const hb = $('#qHint');
  hb.disabled = false;
  hb.textContent = '🪧 呼叫導覽提示牌（H）：答對只得一半分';
  $('#qHintBox').classList.add('hidden');
  $('#qFb').classList.add('hidden');
  card.scrollTop = 0;
}

function showHint() {
  if (state.phase === 'explore') { toast('靠近策展人、開始答題後，才能呼叫導覽提示牌'); return; }
  if (state.phase !== 'quiz' || state.answered || state.hintUsed) return;
  const q = state.plan[state.zoneIdx][state.qi];
  state.hintUsed = true;
  const box = $('#qHintBox');
  box.innerHTML = HINT_SVG + '<div class="ht"></div>';
  box.lastChild.textContent = '導覽提示牌說：' + q.hint;
  box.classList.remove('hidden');
  const hb = $('#qHint');
  hb.disabled = true;
  hb.textContent = '🪧 提示牌已出動（本題答對得 ' + Math.round(CONFIG.hintFactor * 100) + '% 分數）';
  showHintBoard(q.hint);              // 3D 場景裡跑出一個會揮手、會講話的提示牌
  sfx('hint');
  setTimeout(() => speak(q.hint), 350);
  museum.pet.userData.jumpT = 0;
}

function answer(idx) {
  if (state.answered || state.phase !== 'quiz') return;
  state.answered = true;
  const q = state.plan[state.zoneIdx][state.qi];
  const correct = q.opts[idx].correct;
  const points = correct ? (state.hintUsed ? CONFIG.hintFactor : 1) : 0;
  const coin = correct ? (state.hintUsed ? 5 : 10) : 0;
  state.coins += coin;
  state.log.push({
    zone: state.zoneIdx, id: q.id, question: q.question, chosen: q.opts[idx].text,
    correctText: q.opts.find((o) => o.correct).text, correct, hint: state.hintUsed, points, coin, explanation: q.explanation,
  });
  document.querySelectorAll('#qOpts .opt').forEach((b, i) => {
    b.disabled = true;
    if (q.opts[i].correct) b.classList.add('correct');
    else if (i === idx) b.classList.add('wrong');
  });
  $('#qHint').disabled = true;
  const card = $('#qCard');
  const title = $('#qFbTitle');
  if (correct) {
    title.textContent = (state.hintUsed ? '✅ 答對了！（有用提示，得一半分）' : '✅ 答對了！') + '　+' + coin + ' 🪙';
    updateCoins(true);
    title.style.color = 'var(--ok)';
    card.classList.add('glow');
    sfx('ok');
    museum.haloT = 0;
    museum.pet.userData.jumpT = 0;
  } else {
    title.textContent = '❌ 答錯了，正確答案是「' + q.opts.find((o) => o.correct).text + '」';
    title.style.color = 'var(--bad)';
    void card.offsetWidth;
    card.classList.add('shake');
    sfx('bad');
  }
  $('#qFbExp').textContent = '解析：' + q.explanation;
  const isLast = state.qi >= state.plan[state.zoneIdx].length - 1;
  $('#qNext').textContent = isLast ? '完成本展區 ▶' : '下一題 ▶';
  $('#qFb').classList.remove('hidden');
  card.scrollTop = card.scrollHeight;
  $('#qNext').focus({ preventScroll: true });
}

function nextQuestion() {
  if (!state.answered) return;
  sfx('click');
  const list = state.plan[state.zoneIdx];
  if (state.qi < list.length - 1) { state.qi++; showQuestion(); return; }
  finishZone();
}

function finishZone() {
  hideHintBoard();
  const zi = state.zoneIdx, z = ZONES[zi], c = museum.curators[zi];
  const ls = state.log.filter((l) => l.zone === zi), n = ls.length, r = ls.filter((l) => l.correct).length;
  let earned = ls.reduce((a, l) => a + l.coin, 0), bonus = 0;
  if (r === n) { bonus = 10; state.coins += bonus; earned += bonus; updateCoins(true); }
  const tier = r === n ? 0 : (r / n >= 0.5 ? 1 : 2);
  const lines = [z.bye[tier].replace(/\{n\}/g, cfg.name), '這一區你答對 ' + r + ' / ' + n + ' 題，獲得 ' + earned + ' 枚金幣' + (bonus ? '（含全對獎勵 ' + bonus + '）' : '') + '。' + (zi === 0 ? '想買紀念品，可以到結算廳南側的商店逛逛。' : '')];
  c.waving = true;
  sfx(tier === 0 ? 'fanfare' : 'ok');
  startTalk(lines, '🎓 ' + z.curator, () => {
    setTimeout(() => { c.waving = false; }, 1200);
    state.zoneIdx++;
    refreshCuratorMarks();
    setPhase('explore');
    updateHud(true);
    if (state.zoneIdx >= ZONES.length) toast('六區全部完成！跟著地上的金色箭頭到東側結算廳領獎；想買紀念品，可先到南側商店', 5600);
    else toast('展區完成！跟著地上的箭頭走，下一站：第 ' + (state.zoneIdx + 1) + ' 區「' + ZONES[state.zoneIdx].name + '」', 4600);
  }, '謝謝，再見！ ▶');
}

/* ---------------------------- 地面導引路線 ----------------------------
   在地板上畫出「從玩家現在的位置，走到下一個目標」的發光箭頭。
   目標：作答中的下一位策展人；六區完成後則是東側結算廳。
   做法：載入時依真實的牆與展櫃建立「可走區域」網格（與玩家碰撞用同一份資料，並留出安全距離），
   再用 A* 找最短路徑、拉直成幾段，最後沿路徑鋪上箭頭。因此不論玩家站在哪裡，箭頭都不會穿牆或撞展櫃。 */
const ROUTE = { spacing: 2.2, skip: 1.6, max: 90, every: 0.25 };
const route = { group: null, chevs: [], beam: null, pts: [], spots: [], css: '#ffd166', key: '', t: -9, px: 0, pz: 0 };
const NAV = { cs: 0.5, x0: -47, z0: -36, W: 188, H: 144, clear: 0.8, free: null };

function pointInPoly(x, z, pts) {
  let c = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const xi = pts[i][0], zi = pts[i][1], xj = pts[j][0], zj = pts[j][1];
    if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c;
  }
  return c;
}
/* 建築物內部（中央大廳、入口大廳、結算廳＋商店、兩條通道、六間花瓣展廳） */
function navInside(x, z) {
  const R = LAYOUT.hubR, Lb = LAYOUT.lobby, F = LAYOUT.forum;
  if (Math.hypot(x, z) <= R) return true;
  if (x >= Lb.x0 && x <= Lb.x1 && z >= Lb.z0 && z <= Lb.z1) return true;
  if (x >= F.x0 && x <= F.x1 && z >= F.z0 && z <= SHOP.z1) return true;
  if (Math.abs(z) <= LAYOUT.corridorHalf && Math.abs(x) >= R - 0.2 && Math.abs(x) <= F.x0) return true;
  return shapes.petals.some((p) => pointInPoly(x, z, p));
}
function buildNav() {
  const N = NAV, free = new Uint8Array(N.W * N.H), m = N.clear;
  const cols = colliders.map((c) => ({
    c, rr: (c.r + m) * (c.r + m),
    x0: Math.min(c.x1, c.x2) - c.r - m, x1: Math.max(c.x1, c.x2) + c.r + m,
    z0: Math.min(c.z1, c.z2) - c.r - m, z1: Math.max(c.z1, c.z2) + c.r + m,
  }));
  const hit = (x, z) => {
    for (let k = 0; k < cols.length; k++) {
      const q = cols[k];
      if (x < q.x0 || x > q.x1 || z < q.z0 || z > q.z1) continue;
      if (segDist2(x, z, q.c) < q.rr) return true;
    }
    return false;
  };
  for (let j = 0; j < N.H; j++) {
    for (let i = 0; i < N.W; i++) {
      const x = N.x0 + (i + 0.5) * N.cs, z = N.z0 + (j + 0.5) * N.cs;
      if (navInside(x, z) && !hit(x, z)) free[j * N.W + i] = 1;
    }
  }
  N.free = free;
}

const NAV_DI = [1, -1, 0, 0, 1, 1, -1, -1], NAV_DJ = [0, 0, 1, -1, 1, -1, 1, -1];
/* 從 (sx,sz) 走到「離 (tx,tz) 不超過 goalR」的地方；找不到路或已經到了就回傳 null */
function navPath(sx, sz, tx, tz, goalR) {
  const N = NAV, W = N.W, H = N.H, cs = N.cs, free = N.free;
  if (!free) return null;
  const cx = (i) => N.x0 + (i + 0.5) * cs, cz = (j) => N.z0 + (j + 0.5) * cs;
  if (Math.hypot(sx - tx, sz - tz) <= goalR) return null;
  let si = clamp(Math.floor((sx - N.x0) / cs), 0, W - 1), sj = clamp(Math.floor((sz - N.z0) / cs), 0, H - 1);
  if (!free[sj * W + si]) {                       // 玩家貼著牆或展櫃：改從附近「直線走得過去」的最近可走格出發
    const cand = [];
    for (let dj = -8; dj <= 8; dj++) {
      for (let di = -8; di <= 8; di++) {
        const i = si + di, j = sj + dj;
        if (i < 0 || j < 0 || i >= W || j >= H || !free[j * W + i]) continue;
        cand.push([di * di + dj * dj, i, j]);
      }
    }
    cand.sort((a, b) => a[0] - b[0]);
    const reach = (x, z) => {
      const n = Math.max(1, Math.ceil(Math.hypot(x - sx, z - sz) / 0.2));
      for (let q = 1; q < n; q++) if (blocked(sx + (x - sx) * q / n, sz + (z - sz) * q / n, CONFIG.playerR * 0.9)) return false;
      return true;
    };
    let pick = null;
    for (let k = 0; k < cand.length && !pick; k++) if (reach(cx(cand[k][1]), cz(cand[k][2]))) pick = cand[k];
    if (!pick) return null;
    si = pick[1]; sj = pick[2];
  }
  const heur = (i, j) => Math.max(0, Math.hypot(cx(i) - tx, cz(j) - tz) - goalR) / cs;
  const g = new Float32Array(W * H).fill(1e9), from = new Int32Array(W * H).fill(-1), done = new Uint8Array(W * H);
  const hf = [], hi = [];
  const hpush = (f, id) => {
    let k = hf.length; hf.push(f); hi.push(id);
    while (k > 0) { const p = (k - 1) >> 1; if (hf[p] <= f) break; hf[k] = hf[p]; hi[k] = hi[p]; k = p; }
    hf[k] = f; hi[k] = id;
  };
  const hpop = () => {
    const id = hi[0], lf = hf.pop(), li = hi.pop(), n = hf.length;
    if (n) {
      let k = 0;
      for (;;) {
        let c = 2 * k + 1;
        if (c >= n) break;
        if (c + 1 < n && hf[c + 1] < hf[c]) c++;
        if (hf[c] >= lf) break;
        hf[k] = hf[c]; hi[k] = hi[c]; k = c;
      }
      hf[k] = lf; hi[k] = li;
    }
    return id;
  };
  const s0 = sj * W + si;
  g[s0] = 0; hpush(heur(si, sj), s0);
  let end = -1;
  while (hf.length) {
    const id = hpop();
    if (done[id]) continue;
    done[id] = 1;
    const i = id % W, j = (id / W) | 0;
    if (Math.hypot(cx(i) - tx, cz(j) - tz) <= goalR) { end = id; break; }
    for (let k = 0; k < 8; k++) {
      const di = NAV_DI[k], dj = NAV_DJ[k], ni = i + di, nj = j + dj;
      if (ni < 0 || nj < 0 || ni >= W || nj >= H) continue;
      const nid = nj * W + ni;
      if (!free[nid] || done[nid]) continue;
      if (di && dj && (!free[j * W + ni] || !free[nj * W + i])) continue;     // 不從牆角斜著切過去
      const ng = g[id] + (di && dj ? 1.414 : 1);
      if (ng < g[nid]) { g[nid] = ng; from[nid] = id; hpush(ng + heur(ni, nj), nid); }
    }
  }
  if (end < 0) return null;
  const cells = [];
  for (let id = end; id >= 0; id = from[id]) cells.push([cx(id % W), cz((id / W) | 0)]);
  cells.reverse();
  const pts = [[sx, sz]].concat(cells);

  // 拉直：能直接看見的點就不要繞（視線檢查也只允許走在可走格上）
  const los = (a, b, skipD) => {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L / 0.25));
    for (let q = 1; q <= n; q++) {
      const x = a[0] + (b[0] - a[0]) * q / n, z = a[1] + (b[1] - a[1]) * q / n;
      if (q * L / n < skipD) continue;
      const i = Math.floor((x - N.x0) / cs), j = Math.floor((z - N.z0) / cs);
      if (i < 0 || j < 0 || i >= W || j >= H || !free[j * W + i]) return false;
    }
    return true;
  };
  const out = [pts[0]];
  let a = 0;
  while (a < pts.length - 1) {
    let b = pts.length - 1;
    while (b > a + 1 && !los(pts[a], pts[b], a === 0 ? 1.0 : 0)) b--;
    out.push(pts[b]);
    a = b;
  }
  return out;
}

/* 從終點往回、每隔固定距離放一個箭頭（箭頭位置固定在地板上，不會隨玩家移動而抖動） */
function layoutRoute(pts) {
  const seg = [];
  let total = 0;
  for (let i = 0; i + 1 < pts.length; i++) {
    const a = pts[i], b = pts[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (L < 1e-4) continue;
    seg.push({ a, b, L, s0: total });
    total += L;
  }
  const spots = [];
  if (!seg.length) return spots;
  for (let s = total, k = 0; s >= ROUTE.skip && spots.length < ROUTE.max; s -= ROUTE.spacing, k++) {
    let g = seg[seg.length - 1];
    for (let j = 0; j < seg.length; j++) if (s <= seg[j].s0 + seg[j].L + 1e-6) { g = seg[j]; break; }
    const t = clamp((s - g.s0) / g.L, 0, 1);
    spots.push({ x: g.a[0] + (g.b[0] - g.a[0]) * t, z: g.a[1] + (g.b[1] - g.a[1]) * t, dx: (g.b[0] - g.a[0]) / g.L, dz: (g.b[1] - g.a[1]) / g.L, k });
  }
  return spots;
}

function routeTarget() {
  if (state.zoneIdx < ZONES.length) {
    const c = museum.curators[state.zoneIdx], z = ZONES[state.zoneIdx];
    return { t: 'petal', key: 'z' + state.zoneIdx, x: c.x, z: c.z, goalR: CONFIG.triggerRadius + 0.3, color: z.color, css: z.css };
  }
  return { t: 'forum', key: 'forum', x: LAYOUT.forum.cx, z: 0, goalR: 4.6, color: 0xffd166, css: '#ffd166' };
}

function buildRoute() {
  setTimeout(buildNav, 60);      // 先讓畫面出現，再建立可走區域（開始遊戲前就會完成）
  const g = new THREE.Group();
  const sh = new THREE.Shape();
  sh.moveTo(-0.5, -0.55); sh.lineTo(0, -0.55); sh.lineTo(0.5, 0); sh.lineTo(0, 0.55); sh.lineTo(-0.5, 0.55); sh.lineTo(0, 0); sh.closePath();
  const geo = new THREE.ShapeGeometry(sh);
  for (let i = 0; i < ROUTE.max; i++) {
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8, side: THREE.DoubleSide, depthWrite: false }));
    m.rotation.order = 'YXZ';
    m.rotation.x = -Math.PI / 2;
    m.renderOrder = 5;
    m.visible = false;
    g.add(m);
    route.chevs.push(m);
  }
  // 結算廳的金色光柱（遠遠就看得到目的地）
  route.beam = new THREE.Mesh(
    new THREE.CylinderGeometry(2.1, 2.1, 7.5, 32, 1, true),
    new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.14, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }),
  );
  route.beam.position.set(LAYOUT.forum.cx, 3.75, 0);
  route.beam.visible = false;
  g.add(route.beam);
  g.visible = false;
  museum.scene.add(g);
  route.group = g;
}

function updateRoute() {
  if (!route.group) return;
  const on = state.phase === 'explore' && museum.player;
  route.group.visible = !!on;
  if (!on) { route.pts = []; route.key = ''; return; }
  const P = museum.player, T = routeTarget();
  // 目標換了、時間到、或玩家走遠了才重算路線（A* 很快，但不必每一幀都算）
  if (T.key !== route.key || time - route.t > ROUTE.every || Math.hypot(P.position.x - route.px, P.position.z - route.pz) > 0.8) {
    route.key = T.key; route.t = time; route.px = P.position.x; route.pz = P.position.z;
    route.pts = navPath(P.position.x, P.position.z, T.x, T.z, T.goalR) || [];
    route.spots = layoutRoute(route.pts);
    route.css = T.css;
    route.color = new THREE.Color(T.color).lerp(new THREE.Color(0xffffff), 0.3);
  }
  route.chevs.forEach((m, i) => {
    const sp = route.spots[i];
    if (!sp) { m.visible = false; return; }
    const w = Math.max(0, Math.sin(sp.k * 0.7 + time * 5));      // 亮度波浪由遠而近推向目的地
    m.visible = true;
    m.position.set(sp.x, 0.07, sp.z);
    m.rotation.y = Math.atan2(-sp.dz, sp.dx);
    m.material.color.copy(route.color);
    m.material.opacity = 0.35 + 0.6 * w;
    m.scale.setScalar(0.92 + 0.14 * w);
  });
  route.beam.visible = T.t === 'forum';
  if (route.beam.visible) route.beam.material.opacity = 0.12 + Math.sin(time * 2.4) * 0.05;
}

/* ---------------------------- HUD 與小地圖 ---------------------------- */
let hudTimer = 0;
function updateHud(force) {
  if (!force && time - hudTimer < 0.2) return;
  hudTimer = time;
  if (state.phase !== 'explore' && state.phase !== 'quiz') return;
  const P = museum.player;
  if (state.zoneIdx >= ZONES.length) {
    $('#hudInfo').style.setProperty('--zc', '#ffd166');
    $('#hudZone').textContent = '六區全部完成';
    const d = Math.hypot(P.position.x - LAYOUT.forum.cx, P.position.z);
    $('#hudGoal').textContent = '跟著金色箭頭前往東側「分級結算廳」（約 ' + Math.round(d) + ' 公尺）；南側有紀念品商店';
    $('#hudBar i').style.width = '100%';
    $('#hudBar i').style.background = '#ffd166';
    return;
  }
  const idx = state.zoneIdx, z = ZONES[idx];
  $('#hudInfo').style.setProperty('--zc', z.css);
  $('#hudZone').textContent = '第 ' + (idx + 1) + ' / ' + ZONES.length + ' 區｜' + z.name;
  if (state.phase === 'explore') {
    const c = museum.curators[idx];
    const d = Math.hypot(P.position.x - c.x, P.position.z - c.z);
    $('#hudGoal').textContent = '前往「' + z.curator + '」（約 ' + Math.max(0, Math.round(d - CONFIG.triggerRadius)) + ' 公尺）｜跟著地上的箭頭走';
  } else $('#hudGoal').textContent = '正在向「' + z.curator + '」作答';
  $('#hudBar i').style.width = (state.zoneIdx / ZONES.length * 100) + '%';
  $('#hudBar i').style.background = z.css;
}

const mm = { cv: null, ctx: null, S: 420 / 92, x0: -46, z0: -34 };
const mmx = (x) => (x - mm.x0) * mm.S;
const mmz = (z) => (z - mm.z0) * mm.S;
const rgba = (n, a) => 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';

function drawMinimap() {
  const ctx = mm.ctx, S = mm.S, W = mm.cv.width, Hh = mm.cv.height;
  ctx.clearRect(0, 0, W, Hh);
  ctx.fillStyle = '#17141f';
  ctx.fillRect(0, 0, W, Hh);
  // 中央大廳、通道、入口大廳、結算廳
  ctx.fillStyle = '#34303f';
  ctx.beginPath(); ctx.arc(mmx(0), mmz(0), LAYOUT.hubR * S, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(mmx(-31), mmz(-1.7), 62 * S, 3.4 * S);
  const Lb = LAYOUT.lobby, F = LAYOUT.forum;
  ctx.fillStyle = 'rgba(191,200,255,.22)';
  ctx.fillRect(mmx(Lb.x0), mmz(Lb.z0), (Lb.x1 - Lb.x0) * S, (Lb.z1 - Lb.z0) * S);
  ctx.fillStyle = 'rgba(255,209,102,.28)';
  ctx.fillRect(mmx(F.x0), mmz(F.z0), (F.x1 - F.x0) * S, (F.z1 - F.z0) * S);
  ctx.fillStyle = 'rgba(255,158,203,.28)';
  ctx.fillRect(mmx(SHOP.x0), mmz(SHOP.z0), (SHOP.x1 - SHOP.x0) * S, (SHOP.z1 - SHOP.z0) * S);
  // 花瓣展廳
  shapes.petals.forEach((pts, i) => {
    ctx.fillStyle = rgba(ZONES[i].color, 0.34);
    ctx.beginPath();
    pts.forEach((p, k) => { if (k) ctx.lineTo(mmx(p[0]), mmz(p[1])); else ctx.moveTo(mmx(p[0]), mmz(p[1])); });
    ctx.closePath();
    ctx.fill();
  });
  // 牆
  ctx.strokeStyle = '#b3adc8';
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  wallLines.forEach((l) => { ctx.moveTo(mmx(l[0]), mmz(l[1])); ctx.lineTo(mmx(l[2]), mmz(l[3])); });
  ctx.stroke();
  // 展櫃
  ctx.fillStyle = 'rgba(207,232,255,.6)';
  caseRects.forEach((c) => ctx.fillRect(mmx(c[0]) - 3, mmz(c[1]) - 3, 6, 6));
  // 文字標示
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 22px sans-serif';
  ZONES.forEach((z, i) => {
    const p = petalPt(i, 28.5, 0);
    ctx.fillStyle = rgba(z.color, 0.95);
    ctx.fillText(String(i + 1), mmx(p[0]), mmz(p[1]));
  });
  ctx.font = 'bold 18px sans-serif';
  ctx.fillStyle = '#ffd166';
  ctx.fillText('★', mmx(F.cx), mmz(0));
  ctx.fillStyle = '#bfc8ff';
  ctx.font = '14px sans-serif';
  ctx.fillText('入口', mmx(-38), mmz(-6));
  ctx.fillText('結算廳', mmx(38), mmz(-6));
  ctx.fillStyle = '#ff9ecb';
  ctx.fillText('🛍 商店', mmx(38), mmz(15));
  ctx.fillText('中央大廳', mmx(0), mmz(7));
  // 前進路線（虛線，往目的地流動）
  if (route.pts.length > 1 && state.phase === 'explore') {
    ctx.save();
    ctx.setLineDash([12, 9]);
    ctx.lineDashOffset = -time * 40;
    ctx.strokeStyle = route.css;
    ctx.lineWidth = 4;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    route.pts.forEach((p, k) => { if (k) ctx.lineTo(mmx(p[0]), mmz(p[1])); else ctx.moveTo(mmx(p[0]), mmz(p[1])); });
    ctx.stroke();
    ctx.restore();
  }
  // 館長
  const dd = museum.director;
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(mmx(dd.x), mmz(dd.z), 7, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = '#000'; ctx.stroke();
  // 策展人
  museum.curators.forEach((c, i) => {
    const x = mmx(c.x), y = mmz(c.z), cur = i === state.zoneIdx && (state.phase === 'explore' || state.phase === 'quiz');
    ctx.globalAlpha = c.done ? 0.55 : 1;
    ctx.fillStyle = ZONES[i].css;
    ctx.beginPath(); ctx.arc(x, y, 8, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = '#000'; ctx.stroke();
    ctx.globalAlpha = 1;
    if (c.done) { ctx.fillStyle = '#fff'; ctx.font = 'bold 14px sans-serif'; ctx.fillText('✓', x, y + 1); }
    if (cur) {
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(x, y, 13 + Math.sin(time * 4) * 3, 0, Math.PI * 2); ctx.stroke();
    }
  });
  // 玩家：視野扇形 + 朝向箭頭
  const P = museum.player;
  if (P) {
    ctx.save();
    ctx.translate(mmx(P.position.x), mmz(P.position.z));
    ctx.save();
    ctx.rotate(-orbit.yaw);
    ctx.fillStyle = 'rgba(255,255,255,.2)';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 34, -Math.PI / 2 - 0.55, -Math.PI / 2 + 0.55); ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.rotate(Math.PI - P.rotation.y);
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(0, -11); ctx.lineTo(8, 9); ctx.lineTo(0, 4); ctx.lineTo(-8, 9); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.restore();
  }
}

/* ---------------------------- 結算 ---------------------------- */
function showResult() {
  const total = state.log.length;
  const pts = state.log.reduce((a, l) => a + l.points, 0);
  const score = Math.round(pts / total * 100);
  const tier = TIERS.find((t) => score >= t.min);
  const kind = letterKind(score);
  const fired = kind === 'fire';
  state.score = score;
  const right = state.log.filter((l) => l.correct).length;
  const hints = state.log.filter((l) => l.hint).length;
  const per = ZONES.map((z, i) => {
    const ls = state.log.filter((l) => l.zone === i);
    const p = ls.reduce((a, l) => a + l.points, 0);
    return { z, n: ls.length, rate: ls.length ? p / ls.length : 1, right: ls.filter((l) => l.correct).length };
  });
  const worst = per.reduce((a, b) => (b.rate < a.rate ? b : a), per[0]);
  const weakText = worst.rate >= 1 ? '沒有！每一區都很穩，太厲害了' : worst.z.name + '（' + worst.z.topic + '）';

  if (museum.treasure) museum.honor.remove(museum.treasure);
  museum.treasure = buildTreasure(tier.treasure);
  museum.treasure.position.set(0, 1.35, 0);
  museum.honor.add(museum.treasure);
  museum.honorLight.color.setHex(tier.light);
  museum.lock.visible = false;
  museum.player.position.set(LAYOUT.forum.cx - 3.4, 0, 3.2);
  museum.player.rotation.y = 0.7;
  museum.pet.position.set(LAYOUT.forum.cx - 2.0, 0, 4.2);
  museum.pet.rotation.y = 0.4;
  wardrobeOpen = false;
  Object.keys(keys).forEach((k) => { keys[k] = false; });
  setPhase('result');
  sfx(kind === 'fire' ? 'bad' : (kind === 'pending' ? 'ok' : 'fanfare'));
  const chat = { fire: '館長：「' + esc(cfg.name) + '，我們得談一談……」', pending: '館長：「' + esc(cfg.name) + '，你已經列入待聘用名單了，再加把勁！」', hire: '館長：「恭喜你，' + esc(cfg.name) + '！小知識都整理好了，歡迎正式加入！」' };
  const status = { fire: ['#ff8a8a', '人事結果：解僱'], pending: ['#ffc65c', '人事結果：待聘用（再 ' + (HIRE_MIN - score) + ' 分即可聘用）'], hire: ['#6fe3a8', '人事結果：正式聘用'] }[kind];

  let html = '<h2>分級結算廳</h2>'
    + '<div style="font-size:13px;color:var(--muted);margin-bottom:6px">' + chat[kind] + '</div>'
    + '<div class="score">' + score + '<small>/ 100</small></div>'
    + '<div class="medal">' + tier.medal + ' ' + esc(tier.badge) + '｜' + esc(tier.title) + '</div>'
    + '<div style="font-weight:700;font-size:15px;margin:2px 0 4px;color:' + status[0] + '">' + status[1] + '</div>'
    + '<div style="color:var(--muted);font-size:14px">獲得寶物：' + esc(tier.treasureName) + '</div>'
    + '<div class="stats"><div>答對題數<b>' + right + ' / ' + total + '</b></div><div>使用提示<b>' + hints + ' 次</b></div><div>剩餘金幣<b>🪙 ' + state.coins + '</b></div><div>紀念品<b>🎁 ' + state.owned.length + ' / ' + SOUV.length + '</b></div></div>'
    + '<h3>最需要再複習</h3><div style="font-size:15px">' + esc(weakText) + '</div>'
    + '<h3>各展區答對率</h3>';
  per.forEach((p) => {
    html += '<div class="zrow"><span class="nm" style="color:' + p.z.css + '">' + esc(p.z.name) + '</span>'
      + '<span class="bar"><i style="width:' + Math.round(p.rate * 100) + '%;background:' + p.z.css + '"></i></span>'
      + '<span>' + p.right + '/' + p.n + '</span></div>';
  });
  const wrong = state.log.filter((l) => !l.correct);
  html += '<h3>錯題複習（' + wrong.length + ' 題）</h3>';
  if (!wrong.length) html += '<div style="font-size:14px;color:var(--muted)">沒有錯題，全部答對！</div>';
  wrong.forEach((l) => {
    html += '<div class="wrongitem"><div>' + esc(ZONES[l.zone].name) + '：' + esc(l.question) + '</div>'
      + '<div class="a">你的答案：' + esc(l.chosen) + '</div><div class="c">正確答案：' + esc(l.correctText) + '</div>'
      + '<div class="e">' + esc(l.explanation) + '</div></div>';
  });
  html += '<h3>我的紀念品</h3><div style="font-size:26px;letter-spacing:.2em">' + (state.owned.length ? SOUV.filter((x) => state.owned.includes(x.id)).map((x) => x.icon).join(' ') : '<span style="font-size:14px;color:var(--muted);letter-spacing:0">還沒買任何紀念品</span>') + '</div>';
  html += '<button id="fireAgain" class="ghost" style="margin-top:12px;width:100%">' + LETTERS[kind].again + '</button>';
  html += '<button id="againBtn" class="primary" style="margin-top:14px">再玩一次（回到入口大廳）</button>';
  const res = $('#result');
  res.innerHTML = html;
  res.scrollTop = 0;
  $('#againBtn').addEventListener('click', resetWorld);
  $('#fireAgain').addEventListener('click', () => showLetter(kind));
  setTimeout(() => showLetter(kind), 900);
}

function resetWorld() {
  sfx('click');
  hideHintBoard();
  $('#fire').classList.add('hidden');
  if (museum.treasure) { museum.honor.remove(museum.treasure); museum.treasure = null; }
  museum.lock.visible = true;
  museum.honorLight.color.setHex(0xffffff);
  state.zoneIdx = 0;
  state.log = [];
  state.coins = 0; state.owned = []; shopLock = false; updateCoins();
  refreshCuratorMarks();
  museum.player.position.set(LAYOUT.spawn.x, 0, LAYOUT.spawn.z);
  museum.player.rotation.y = -Math.PI / 2;
  museum.pet.position.set(LAYOUT.spawn.x + 1.2, 0, LAYOUT.spawn.z + 1.6);
  orbit.yaw = -Math.PI / 2;
  wardrobeOpen = true;
  setPhase('intro');
}

/* ---------------------------- 輸入 ---------------------------- */
const KEYMAP = { w: 'up', arrowup: 'up', s: 'down', arrowdown: 'down', a: 'left', arrowleft: 'left', d: 'right', arrowright: 'right', q: 'rotL', e: 'rotR' };
window.addEventListener('keydown', (e) => {
  if (e.target && e.target.tagName === 'INPUT') return;
  const k = e.key.toLowerCase();
  if (k === 'escape' && state.phase === 'shop') { closeShop(); return; }
  if (state.phase === 'explore' && KEYMAP[k]) { keys[KEYMAP[k]] = true; e.preventDefault(); return; }
  if (state.phase === 'talk' && (k === 'enter' || k === ' ')) { e.preventDefault(); advanceTalk(); return; }
  if (k === 'h') { showHint(); return; }
  if (state.phase === 'quiz') {
    if (k >= '1' && k <= '4') answer(parseInt(k, 10) - 1);
    else if ((k === 'enter' || k === ' ') && state.answered) { e.preventDefault(); nextQuestion(); }
  }
});
window.addEventListener('keyup', (e) => {
  const k = e.key.toLowerCase();
  if (KEYMAP[k]) keys[KEYMAP[k]] = false;
});
window.addEventListener('blur', () => Object.keys(keys).forEach((k) => { keys[k] = false; }));

const jelm = $('#joy'), jknob = $('#joyKnob');
function joyMove(e) {
  const r = jelm.getBoundingClientRect(), R = r.width / 2 - 6;
  let dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
  const l = Math.hypot(dx, dy);
  if (l > R) { dx *= R / l; dy *= R / l; }
  jknob.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
  joy.x = dx / R; joy.y = -dy / R;
}
jelm.addEventListener('pointerdown', (e) => { e.preventDefault(); joy.id = e.pointerId; jelm.setPointerCapture(e.pointerId); joyMove(e); });
jelm.addEventListener('pointermove', (e) => { if (e.pointerId === joy.id) joyMove(e); });
['pointerup', 'pointercancel'].forEach((t) => jelm.addEventListener(t, (e) => {
  if (e.pointerId !== joy.id) return;
  joy.id = null; joy.x = joy.y = 0; jknob.style.transform = '';
}));
jelm.addEventListener('contextmenu', (e) => e.preventDefault());

$('#wMain').addEventListener('click', () => { if (state.phase === 'intro') startGame(); else closeWardrobe(); });
$('#wClose').addEventListener('click', closeWardrobe);
$('#wardBtn').addEventListener('click', openWardrobe);
$('#talkNext').addEventListener('click', advanceTalk);
$('#talkSkip').addEventListener('click', () => { sfx('click'); endTalkNow(); });
$('#shopClose').addEventListener('click', closeShop);
$('#fireClose').addEventListener('click', () => { $('#fire').classList.add('hidden'); sfx('click'); });
$('#qHint').addEventListener('click', showHint);
$('#qNext').addEventListener('click', nextQuestion);
$('#soundBtn').addEventListener('click', () => {
  soundOn = !soundOn;
  $('#soundBtn').textContent = soundOn ? '🔊' : '🔇';
  if (!soundOn && 'speechSynthesis' in window) window.speechSynthesis.cancel();
  else sfx('click');
});

function onResize() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h, false);
  museum.cam.aspect = w / h;
  museum.cam.updateProjectionMatrix();
}
window.addEventListener('resize', onResize);

/* ---------------------------- 主迴圈 ---------------------------- */
function animateWalk(P, moving, dt) {
  const sw = moving ? Math.sin(time * 11) * 0.7 : 0;
  const k = Math.min(1, dt * 14);
  const u = P.userData;
  u.legs[0].rotation.x += (sw - u.legs[0].rotation.x) * k;
  u.legs[1].rotation.x += (-sw - u.legs[1].rotation.x) * k;
  u.arms[0].rotation.x += (-sw * 0.8 - u.arms[0].rotation.x) * k;
  u.arms[1].rotation.x += (sw * 0.8 - u.arms[1].rotation.x) * k;
}

function petJump(pet, dt, moving) {
  let y = 0;
  if (moving) y += Math.abs(Math.sin(time * 9)) * 0.08;
  if (pet.userData.jumpT >= 0) {
    pet.userData.jumpT += dt / 0.6;
    if (pet.userData.jumpT >= 1) pet.userData.jumpT = -1;
    else y += Math.sin(pet.userData.jumpT * Math.PI) * 0.8;
  }
  pet.position.y = y;
}

let lastWarn = -99;
function updateWorld(dt) {
  const P = museum.player, pet = museum.pet;
  let moving = false;

  if (keys.rotL) orbit.yaw += 1.8 * dt;
  if (keys.rotR) orbit.yaw -= 1.8 * dt;

  if (state.phase === 'explore') {
    // 移動方向依「相機看的方向」決定：W 永遠是畫面前方
    const fw = (keys.up ? 1 : 0) - (keys.down ? 1 : 0) + joy.y, st = (keys.right ? 1 : 0) - (keys.left ? 1 : 0) + joy.x;
    const mag = Math.min(1, Math.hypot(fw, st));
    if (mag > 0.12) {
      const fx = -Math.sin(orbit.yaw), fz = -Math.cos(orbit.yaw);
      let dx = fx * fw + (-fz) * st, dz = fz * fw + fx * st;
      const l = Math.hypot(dx, dz);
      dx /= l; dz /= l;
      moveWithCollision(P, dx * CONFIG.moveSpeed * mag * dt, dz * CONFIG.moveSpeed * mag * dt, CONFIG.playerR);
      P.rotation.y = lerpAngle(P.rotation.y, Math.atan2(dx, dz), 1 - Math.exp(-12 * dt));
      moving = true;
    }
    museum.curators.forEach((c, i) => {
      const d = Math.hypot(P.position.x - c.x, P.position.z - c.z);
      if (i === state.zoneIdx && d < CONFIG.triggerRadius) startZoneQuiz();
      else if (i > state.zoneIdx && d < CONFIG.triggerRadius && time - lastWarn > 4) {
        lastWarn = time;
        toast('請依序參觀！下一站是第 ' + (state.zoneIdx + 1) + ' 區「' + ZONES[state.zoneIdx].name + '」', 2600);
      }
    });
    if (state.zoneIdx >= ZONES.length && Math.hypot(P.position.x - LAYOUT.forum.cx, P.position.z) < 4.3) showResult();
    const sd = Math.hypot(P.position.x - SHOP.clerk.x, P.position.z - SHOP.clerk.z);
    if (sd > 7.5) shopLock = false; else if (!shopLock && sd < 5) openShop();
    updateHud(false);
  }
  animateWalk(P, moving, dt);

  // 小寵物跟在後面（一樣會被牆與展櫃擋住）
  if (state.phase !== 'result') {
    const r = P.rotation.y;
    const tx = P.position.x - Math.sin(r) * 1.4 + Math.cos(r) * 0.9;
    const tz = P.position.z - Math.cos(r) * 1.4 - Math.sin(r) * 0.9;
    const dxp = tx - pet.position.x, dzp = tz - pet.position.z;
    const dist = Math.hypot(dxp, dzp);
    const k = 1 - Math.exp(-4 * dt);
    moveWithCollision(pet, dxp * k, dzp * k, 0.3);
    if (dist > 0.25) pet.rotation.y = lerpAngle(pet.rotation.y, Math.atan2(dxp, dzp), 1 - Math.exp(-8 * dt));
    petJump(pet, dt, dist > 0.25);
  } else petJump(pet, dt, false);

  museum.curators.forEach((c, i) => {
    c.group.rotation.y = lerpAngle(c.group.rotation.y, Math.atan2(P.position.x - c.x, P.position.z - c.z), 1 - Math.exp(-3 * dt));
    c.mark.position.y = 3.1 + Math.sin(time * 3 + i) * 0.12;
    curatorAnim(c.group, c.waving, dt);
    if (c.ring.visible) c.ring.material.opacity = 0.28 + Math.sin(time * 3) * 0.12;
  });
  const dr = museum.director;
  dr.group.rotation.y = lerpAngle(dr.group.rotation.y, Math.atan2(P.position.x - dr.x, P.position.z - dr.z), 1 - Math.exp(-3 * dt));
  dr.mark.position.y = 3.1 + Math.sin(time * 3) * 0.12;
  const ck = museum.clerk;
  ck.group.rotation.y = lerpAngle(ck.group.rotation.y, Math.atan2(P.position.x - ck.x, P.position.z - ck.z), 1 - Math.exp(-3 * dt));
  curatorAnim(ck.group, state.phase === 'shop', dt);
  museum.nameTag.position.set(P.position.x, 2.2 * cfg.height + 0.45, P.position.z);
  museum.bobbers.forEach((b, k) => { b.sp.position.y = b.y + Math.sin(time * 2 + k) * 0.07; });
  museum.spinners.forEach((s, i) => { s.rotation.y += dt * (0.5 + (i % 3) * 0.15); });
  if (museum.lock.visible) museum.lock.position.y = 2.4 + Math.sin(time * 2) * 0.1;

  if (museum.haloT >= 0) {
    museum.haloT += dt / 0.9;
    const t = museum.haloT;
    if (t >= 1) { museum.haloT = -1; museum.halo.material.opacity = 0; }
    else {
      museum.halo.position.set(P.position.x, 0.05 + t * 1.8, P.position.z);
      museum.halo.scale.setScalar(1 + t * 1.2);
      museum.halo.material.opacity = 0.85 * (1 - t);
    }
  }
  if (state.phase === 'result' && museum.treasure) {
    museum.treasure.rotation.y += dt * 1.1;
    museum.treasure.position.y = 1.35 + Math.sin(time * 2) * 0.08;
  }
  updateRoute();
  updateTalk(dt);
  updateHintBoard(dt);
}

let last = performance.now(), mapT = 0;
function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  time += dt;
  updateWorld(dt);
  updateCamera(dt);
  mapT += dt;
  if (mapT > 0.04) { mapT = 0; drawMinimap(); }
  renderer.render(museum.scene, museum.cam);
}

/* ---------------------------- 啟動 ---------------------------- */
function init() {
  mm.cv = $('#minimap');
  mm.ctx = mm.cv.getContext('2d');
  buildMuseum();
  buildRoute();
  buildOptionsUI();
  initBodyUI();
  rebuildPlayer();
  rebuildPet();
  refreshCuratorMarks();
  onResize();
  orbit.yaw = Math.PI / 2;
  startTalk(TALK, '🏛️ 博物館館長', endTalk, '去設定角色 ▶');   // 進場先聽館長獨白，再設定角色
  requestAnimationFrame(loop);

  loadQuestions().then((bank) => {
    state.bank = bank;
    state.bankReady = true;
    syncUi();
  }).catch((err) => {
    state.loadError = err.message;
    const msg = $('#loadMsg');
    msg.className = 'err';
    msg.textContent = '無法讀取 data/questions.csv（' + err.message + '）。請用 GitHub Pages 或本機伺服器（例如 python -m http.server）開啟，不要直接雙擊 index.html。';
    syncUi();
  });
}
init();