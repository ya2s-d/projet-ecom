// Série 6 (1er déc.) : un concours avec voix, puis 4 angles neufs sans voix (ajouter un son dans l'appli).
// Vraies photos du produit uniquement (assets/produit/detoures), jamais redessinées par l'IA.
const VIDS = {};
const PIMG = '../../../../../../assets/produit/detoures/';
const PRELOAD = ['cut-face.png'].map(f => PIMG + f);
const prod = (f, w) => `<img src="${PIMG}${f}" style="width:${w}px;display:block;filter:drop-shadow(0 30px 30px rgba(20,20,20,.25))">`;
function build(fn) {
  const scenes = [], cues = []; let T = 0;
  const add = (sc, voice = []) => { scenes.push(sc); voice.forEach(([f, t]) => cues.push({ f, t: T + t })); T += sc.d; };
  fn(add); return { scenes, cues };
}

// ===== G0 : concours (voix : « Follow and comment to win a huge Plush discount. ») =====
VIDS.G0 = Object.assign(build(add => {
  add({ d: 4.5, html: `<div class="main" style="gap:30px">
    <div class="big" style="font-size:250px;color:#FBF8F3" data-in="pop 0 .45">giveaway</div>
    <div data-in="up .3 .5"><div data-bob="12 2.6">${prod('cut-face.png', 470)}</div></div>
    <div class="h" style="color:#FBF8F3" data-in="up .8 .45">Win a <em style="color:#FFD9BF">huge discount</em><br>on your Plush</div>
  </div>` }, [['voix/G0-giveaway.mp3', .35]]);
  add({ d: 6, html: `<div class="main" style="gap:26px">
    <div class="big" style="font-size:150px;color:#FBF8F3" data-in="up 0 .4">how to enter</div>
    <div class="step" data-in="left .25 .4"><b>1</b><span>Follow @tryplush</span></div>
    <div class="step" data-in="left .45 .4"><b>2</b><span>Comment your city</span></div>
    <div class="step" data-in="left .65 .4"><b>3</b><span>3 winners get <em style="font-style:normal;color:#8A4524">50% off</em></span></div>
    <div data-in="pop 1 .4"><span class="pill lt">ends dec 7</span></div>
    <div class="fine" data-in="up 1.3 .4">US residents 18+ · No purchase necessary · Random draw · Not sponsored by TikTok or Instagram · Rules in the pinned comment</div>
  </div>` });
}), { cls: 'brand' });

// ===== G1 : cadeau de Noël =====
const GIFT = `<svg width="300" height="300" viewBox="0 0 300 300"><rect x="50" y="130" width="200" height="140" rx="14" fill="#8A4524" stroke="#141414" stroke-width="8"/><rect x="36" y="96" width="228" height="46" rx="12" fill="#A86B45" stroke="#141414" stroke-width="8"/><rect x="134" y="96" width="32" height="174" fill="#F6F2ED" stroke="#141414" stroke-width="6"/><path d="M150 96C120 50 70 60 92 90C104 104 130 98 150 96ZM150 96C180 50 230 60 208 90C196 104 170 98 150 96Z" fill="#F6F2ED" stroke="#141414" stroke-width="7" stroke-linejoin="round"/></svg>`;
VIDS.G1 = build(add => {
  add({ d: 2.8, html: `<div class="main" style="gap:40px">
    <div data-in="pop 0 .4"><span class="pill">gift idea</span></div>
    <div class="big" style="font-size:190px" data-in="up .15 .45">for the one<br>who has<br>everything</div>
    <div data-in="pop .55 .5" data-r="-6"><div data-bob="10 2.2 0 3">${GIFT}</div></div>
  </div>` });
  add({ d: 2.8, html: `<div class="main" style="gap:24px">
    <div class="h" data-in="up 0 .4">They shower<br><em>every single day.</em></div>
    <div class="big" style="font-size:330px;color:#8A4524" data-num="365 0 .35 1.3" data-in="pop .3 .4">0</div>
    <div class="p" data-in="up .6 .4">showers a year</div>
  </div>` });
  add({ d: 3.3, html: `<div class="main" style="gap:34px">
    <div data-in="up 0 .5">${prod('cut-face.png', 520)}</div>
    <div class="h" data-in="up .35 .4">A <em>filter shower head.</em></div>
    <div style="display:flex;gap:16px;flex-wrap:wrap;justify-content:center;max-width:900px">
      <span class="pill lt" data-in="pop .7 .35">no tools</span><span class="pill lt" data-in="pop .85 .35">no plumber</span><span class="pill" data-in="pop 1 .35">2 cartridges = 6 months</span></div>
  </div>` });
  add({ d: 3.4, html: `<div class="main" style="gap:28px">
    <div class="big" style="font-size:240px;color:#8A4524" data-in="pop 0 .45">$74.99</div>
    <div class="h" data-in="up .3 .4">The gift they’ll<br><em>actually use.</em></div>
    <div data-in="pop .75 .4"><span class="pill red">order by dec 4 for christmas</span></div>
    <div class="cap" data-in="up 1 .4">the Duo · US delivery · myplush.us</div>
    <div class="wm" style="margin-top:10px" data-in="up 1.2 .4">plush</div>
  </div>` });
});

// ===== G2 : 5 petits achats qui rendent un appart plus chic =====
const PLANT = `<svg width="300" height="300" viewBox="0 0 300 300"><path d="M150 190C150 140 120 110 80 100C90 150 115 180 150 190ZM150 190C150 130 175 90 220 80C215 135 190 175 150 190ZM150 190C140 140 150 80 150 50C170 90 165 150 150 190Z" fill="#2E6B4F" stroke="#141414" stroke-width="7" stroke-linejoin="round"/><path d="M96 190H204L190 270Q188 280 178 280H122Q112 280 110 270Z" fill="#C2783F" stroke="#141414" stroke-width="8" stroke-linejoin="round"/><rect x="88" y="180" width="124" height="24" rx="8" fill="#A86B45" stroke="#141414" stroke-width="7"/></svg>`;
const CURTAIN = `<svg width="300" height="300" viewBox="0 0 300 300"><line x1="30" y1="40" x2="270" y2="40" stroke="#141414" stroke-width="12" stroke-linecap="round"/><path d="M48 52Q70 64 92 52Q114 64 136 52Q158 64 180 52Q202 64 224 52Q240 62 252 52V270Q236 280 220 270Q198 280 176 270Q154 280 132 270Q110 280 88 270Q68 278 48 270Z" fill="#FBF8F3" stroke="#141414" stroke-width="7" stroke-linejoin="round"/><path d="M92 60V266M136 60V266M180 60V266M224 60V266" stroke="#C9C2B8" stroke-width="5"/><path d="M150 12V32" stroke="#8A4524" stroke-width="8" stroke-linecap="round"/><path d="M138 22L150 8L162 22" fill="none" stroke="#8A4524" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
VIDS.G2 = build(add => {
  add({ d: 2.6, html: `<div class="main" style="gap:34px">
    <div class="big" style="font-size:200px;color:#8A4524" data-in="pop 0 .45">5 cheap<br>upgrades</div>
    <div class="h" data-in="up .35 .45">that make your place<br>feel <em>expensive</em></div>
    <div data-in="up .8 .4"><span class="pill lt">save the best for last</span></div>
  </div>` });
  const L = [[ICON.bulb, 'Warm bulbs', '2700K. Never the blue ones.'], [PLANT, 'One real plant', 'Even a small one counts.'],
    [ICON.bottles, 'Matching bottles', 'Refill the cheap stuff into them.'], [CURTAIN, 'Hang the curtain higher', 'Rod near the ceiling, longer curtain.'],
    [prod('cut-face.png', 440), 'A filter shower head', 'The one you feel every morning.']];
  L.forEach(([ic, t, s], i) => add({ d: i === 4 ? 2.6 : 2, html: `<div class="main" style="gap:34px">
    <div style="font:500 40px Mono;color:#8A4524" data-in="up 0 .3">${i + 1} / 5</div>
    <div data-in="pop .05 .4" style="height:340px;display:flex;align-items:center">${ic}</div>
    <div class="h" data-in="up .2 .4">${t}</div>
    <div class="p" style="color:#5b524a" data-in="up .35 .4">${s}</div>
  </div>` }));
  add({ d: 2.4, html: `<div class="main" style="gap:34px">
    <div class="h" data-in="up 0 .4">Which one are you<br><em>doing first?</em></div>
    <div data-in="pop .35 .4"><span class="pill">save this for your next move</span></div>
    <div class="wm" style="margin-top:20px" data-in="up .6 .4">plush</div>
  </div>` });
});

// ===== G3 : la garantie, « 59 jours pour le détester » =====
VIDS.G3 = Object.assign(build(add => {
  add({ d: 2.8, html: `<div class="main" style="gap:20px">
    <div class="h" style="color:#FBF8F3" data-in="up 0 .4">We give you</div>
    <div class="big" style="font-size:380px;color:#E0A57E" data-in="pop .2 .45">59 days</div>
    <div class="h" style="color:#FBF8F3" data-in="up .55 .4">to hate it.</div>
  </div>` });
  add({ d: 3.8, html: `<div class="main" style="gap:60px">
    <div class="h" style="color:#FBF8F3" data-in="up 0 .4">Try it. Every morning.</div>
    <div style="position:relative;width:860px;height:210px">
      <div class="ab" style="left:0;right:0;top:86px;height:24px;border-radius:12px;background:#3d3834"></div>
      <div id="tb" class="ab" style="left:0;top:86px;height:24px;border-radius:12px;background:#E0A57E;width:0"></div>
      <div id="mk" class="ab" style="top:58px;left:0;width:80px;height:80px;margin-left:-40px;border-radius:50%;background:#FBF8F3;border:8px solid #E0A57E"></div>
      ${[[0, 'day 1'], [50, 'day 30'], [100, 'day 59']].map(([x, l]) => `<div class="ab" style="left:${x}%;top:166px;transform:translateX(-50%);font:500 34px Mono;color:#E9DFD4;white-space:nowrap">${l}</div>`).join('')}
    </div>
    <div id="dd" class="big" style="font-size:200px;color:#FBF8F3">day 1</div>
  </div>`, fx(t) { const p = P(t, .5, 2.6, 'io'); $('#tb').style.width = (p * 100) + '%'; $('#mk').style.left = (p * 100) + '%'; $('#dd').textContent = 'day ' + Math.max(1, Math.round(1 + 58 * p)); } });
  add({ d: 3.6, html: `<div class="main" style="gap:40px">
    <div class="h" style="color:#FBF8F3;font-size:74px" data-in="up 0 .45">On day 59,<br>if you don’t love it,</div>
    <div class="h" style="color:#E0A57E;font-size:74px" data-in="up .6 .45">you get all your<br>money back.</div>
  </div>` });
  add({ d: 2.2, html: `<div class="main" style="gap:30px">
    <div class="wm" style="font-size:120px;color:#FBF8F3" data-in="pop 0 .45">plush</div>
    <div data-in="up .3 .4"><span class="pill">60-day guarantee</span></div>
    <div class="cap" style="color:#BFB3A7" data-in="up .5 .4">myplush.us</div>
  </div>` });
}), { cls: 'dark' });

// ===== G4 : devine le prix =====
const PRICES = ['$19.99', '$129', '$34.50', '$249', '$9.99', '$59', '$189', '$44.99', '$99'];
VIDS.G4 = build(add => {
  add({ d: 2.5, html: `<div class="main" style="gap:40px">
    <div class="big" style="font-size:230px" data-in="pop 0 .45">guess<br>the price</div>
    <div data-in="up .4 .4"><span class="pill">comment before the reveal</span></div>
  </div>` });
  add({ d: 3.6, html: `<div class="main" style="gap:40px">
    <div data-in="up 0 .5"><div data-bob="8 2.4">${prod('cut-face.png', 470)}</div></div>
    <div class="card" style="width:640px;height:220px" data-in="pop .3 .4"><span id="pr" style="font:400 150px Anton;color:#141414">?</span></div>
    <div class="cap" data-in="up .5 .4">shower head + 2 cartridges</div>
  </div>`, fx(t) { const e = $('#pr'); if (t < .7 || t > 3.2) { e.textContent = '?'; return; } let k = 0, x = .7, s = .09; while (x + s < t && k < 40) { x += s; s *= 1.12; k++; } e.textContent = PRICES[k % PRICES.length]; } });
  add({ d: 3.4, html: `<div class="main" style="gap:26px">
    <div class="big" style="font-size:300px;color:#8A4524" data-in="pop 0 .45">$74.99</div>
    <div class="h" data-in="up .3 .4">for the <em>Duo</em></div>
    <div class="p" data-in="up .55 .4">2 cartridges = 6 months</div>
    <div data-in="pop .9 .4"><span class="pill lt">≈ 41¢ a day</span></div>
  </div>` });
  add({ d: 2.2, html: `<div class="main" style="gap:34px">
    <div class="h" data-in="up 0 .4">How close<br><em>were you?</em></div>
    <div class="wm" style="margin-top:16px" data-in="up .35 .4">plush</div>
    <div class="cap" data-in="up .5 .4">myplush.us</div>
  </div>` });
});
