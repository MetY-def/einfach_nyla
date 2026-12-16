/*!
 * AetheriaRP Seasonal Effects
 * Eigenständiges, einzelnes JavaScript-Modul für Webseiten und GitHub Pages.
 * Fügt saisonale Effekte hinzu, ohne vorhandene Seiteninhalte zu verändern.
 */
(() => {
  "use strict";

  const SCRIPT = document.currentScript;
  if (!SCRIPT || document.getElementById("aetheria-seasonal-effects")) return;

  // Vorschau zum Testen: data-preview="winter|spring|summer|autumn|halloween|christmas|newyear"
  const preview = SCRIPT.dataset.preview || "";
  const now = new Date();
  const month = now.getMonth() + 1;
  const day = now.getDate();

  const inRange = (m, d, startMonth, startDay, endMonth, endDay) =>
    (m > startMonth || (m === startMonth && d >= startDay)) &&
    (m < endMonth || (m === endMonth && d <= endDay));

  // Automatische Jahreszeiten anhand des lokalen Datums der Besucher.
  let effect = "";
  if (preview) {
    effect = preview;
  } else if (month === 12 || month === 1) {
    effect = "winter";                         // 01.12. – 31.01.
  } else if (month === 10) {
    effect = "halloween";                      // 01.10. – 31.10.
  } else if (inRange(month, day, 3, 1, 4, 30)) {
    effect = "spring";                         // 01.03. – 30.04.
  } else if (month >= 6 && month <= 8) {
    effect = "summer";                         // 01.06. – 31.08.
  } else if (month === 9 || month === 11) {
    effect = "autumn";                         // September und November
  }

  const christmas = preview === "christmas" ||
    (!preview && month === 12 && day <= 24);
  const newYear = preview === "newyear" ||
    (!preview && month === 12 && day === 31);

  if (!effect && !christmas && !newYear) return;
  if (window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  // CSS wird direkt aus dieser Datei injiziert – keine zweite Datei nötig.
  const style = document.createElement("style");
  style.id = "aetheria-seasonal-effects-style";
  style.textContent = `
    #aetheria-seasonal-effects {
      position:fixed; inset:0; z-index:2147483000; overflow:hidden;
      pointer-events:none; contain:strict;
    }
    #aetheria-seasonal-effects .aep {
      position:absolute; top:-12vh; left:var(--x); opacity:0;
      will-change:transform,opacity;
      animation:aep-fall var(--duration) linear var(--delay) infinite;
    }
    @keyframes aep-fall {
      0% { opacity:0; transform:translate3d(0,-12vh,0) rotate(0); }
      10%,88% { opacity:var(--alpha,.75); }
      100% { opacity:0; transform:translate3d(var(--drift),112vh,0) rotate(var(--spin,240deg)); }
    }
    #aetheria-seasonal-effects .aep-snow {
      width:var(--size); height:var(--size); border-radius:50%;
      background:rgba(255,255,255,.94); box-shadow:0 0 8px rgba(255,255,255,.5);
      filter:blur(.25px);
    }
    #aetheria-seasonal-effects .aep-petal {
      width:var(--size); height:calc(var(--size)*1.5); border-radius:85% 15% 85% 15%;
      background:linear-gradient(145deg,#fff8fc,#e8a8cf);
      box-shadow:0 0 9px rgba(245,174,218,.4);
      animation-name:aep-petal-fall;
    }
    @keyframes aep-petal-fall {
      0% { opacity:0; transform:translate3d(0,-12vh,0) rotate(0); }
      10%,88% { opacity:var(--alpha,.7); }
      50% { transform:translate3d(var(--sway),50vh,0) rotate(170deg); }
      100% { opacity:0; transform:translate3d(var(--drift),112vh,0) rotate(var(--spin)); }
    }
    #aetheria-seasonal-effects .aep-firefly {
      width:var(--size); height:var(--size); border-radius:50%; background:#d8ffac;
      box-shadow:0 0 9px 3px rgba(197,255,153,.65),0 0 24px rgba(197,255,153,.35);
      animation-name:aep-glow;
    }
    @keyframes aep-glow {
      0%,100% { opacity:0; transform:translateY(-10vh) scale(.6); }
      20%,75% { opacity:var(--alpha); }
      50% { transform:translate3d(var(--sway),50vh,0) scale(1.4); }
    }
    #aetheria-seasonal-effects .aep-leaf {
      color:#d9a64e; font-size:var(--size); text-shadow:0 1px 5px rgba(231,151,53,.3);
    }
    #aetheria-seasonal-effects .aep-leaf:nth-child(3n+2) { color:#b96c3c; }
    #aetheria-seasonal-effects .aep-leaf:nth-child(3n) { color:#b7a34f; }
    #aetheria-seasonal-effects .aep-ghost {
      width:var(--size); height:calc(var(--size)*1.16); border-radius:52% 52% 13% 13%;
      background:linear-gradient(145deg,rgba(255,255,255,.78),rgba(174,151,255,.48));
      border:1px solid rgba(255,255,255,.55);
      box-shadow:0 0 14px rgba(193,158,255,.5),inset 0 0 12px rgba(255,255,255,.25);
      filter:hue-rotate(var(--hue)); animation-name:aep-ghost-float;
    }
    #aetheria-seasonal-effects .aep-ghost:before {
      content:""; position:absolute; left:22%; top:34%; width:9%; height:9%;
      border-radius:50%; background:rgba(38,30,73,.75);
      box-shadow:calc(var(--size)*.34) 0 0 rgba(38,30,73,.75);
    }
    #aetheria-seasonal-effects .aep-ghost:after {
      content:""; position:absolute; left:0; right:0; bottom:-1px; height:18%;
      background:radial-gradient(ellipse at 20% 0,transparent 45%,rgba(255,255,255,.25) 48% 65%,transparent 68%) 0 0/50% 100% repeat-x;
    }
    @keyframes aep-ghost-float {
      0% { opacity:0; transform:translate3d(0,-10vh,0) rotate(-8deg); }
      12%,82% { opacity:var(--alpha); }
      50% { transform:translate3d(var(--sway),48vh,0) rotate(8deg) scale(1.08); }
      100% { opacity:0; transform:translate3d(var(--drift),112vh,0) rotate(var(--spin)); }
    }
    #aetheria-seasonal-effects .aep-sparkle {
      top:var(--y); left:var(--x);
      color:#e7d2ff; font-size:var(--size);
      text-shadow:0 0 8px #c4a3ff,0 0 18px rgba(255,226,164,.75);
      animation:aep-twinkle var(--duration) ease-in-out var(--delay) infinite;
    }
    @keyframes aep-twinkle {
      0%,100% { opacity:0; }
      45%,55% { opacity:var(--alpha); }
    }
    @media (prefers-reduced-motion:reduce) {
      #aetheria-seasonal-effects { display:none !important; }
    }
  `;
  (document.head || document.documentElement).appendChild(style);

  const layer = document.createElement("div");
  layer.id = "aetheria-seasonal-effects";
  layer.setAttribute("aria-hidden", "true");
  (document.body || document.documentElement).appendChild(layer);

  const random = (min, max) => min + Math.random() * (max - min);

  function addParticle(type, text = "") {
    const node = document.createElement("span");
    node.className = `aep aep-${type}`;
    if (text) node.textContent = text;

    const size = type === "ghost" ? random(27, 49) :
      type === "leaf" ? random(14, 24) :
      type === "sparkle" ? random(9, 17) : random(3, 8);

    const vars = {
      "--x": `${random(0, 100)}%`,
      "--size": `${size}px`,
      "--duration": `${random(type === "ghost" ? 16 : type === "sparkle" ? 5 : 11, type === "ghost" ? 32 : type === "sparkle" ? 9 : 30)}s`,
      "--delay": `${-random(0, type === "sparkle" ? 9 : 26)}s`,
      "--y": `${random(5, 90)}%`,
      "--drift": `${random(-155, 155)}px`,
      "--spin": `${random(-420, 420)}deg`,
      "--alpha": random(type === "ghost" ? .32 : .4, type === "ghost" ? .62 : .9).toFixed(2),
      "--hue": `${random(0, 340)}deg`,
      "--sway": `${random(-40, 40)}px`
    };
    Object.entries(vars).forEach(([key, value]) => node.style.setProperty(key, value));
    layer.appendChild(node);
  }

  if (effect === "winter") {
    for (let i = 0; i < 62; i++) addParticle("snow");
  } else if (effect === "spring") {
    for (let i = 0; i < 34; i++) addParticle("petal");
  } else if (effect === "summer") {
    for (let i = 0; i < 38; i++) addParticle("firefly");
  } else if (effect === "autumn") {
    const leaves = ["✦", "❧", "◆"];
    for (let i = 0; i < 35; i++) addParticle("leaf", leaves[i % leaves.length]);
  } else if (effect === "halloween") {
    for (let i = 0; i < 13; i++) addParticle("ghost");
    for (let i = 0; i < 14; i++) addParticle("sparkle", "✧");
  }

  if (christmas && effect === "winter") {
    for (let i = 0; i < 17; i++) addParticle("sparkle", "✦");
  }
  if (newYear) {
    for (let i = 0; i < 34; i++) addParticle("sparkle", "✧");
  }
})();