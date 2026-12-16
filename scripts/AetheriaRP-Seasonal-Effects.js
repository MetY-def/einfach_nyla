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
    effect = preview === "christmas" ? "winter" : preview;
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
      animation-name:aep-leaf-wind;
    }
    @keyframes aep-leaf-wind {
      0% { opacity:0; transform:translate3d(-12vw,-12vh,0) rotate(-35deg); }
      12%,86% { opacity:var(--alpha,.8); }
      50% { transform:translate3d(var(--sway),48vh,0) rotate(190deg); }
      100% { opacity:0; transform:translate3d(var(--travel-x),112vh,0) rotate(var(--spin,300deg)); }
    }
    #aetheria-seasonal-effects .aep-leaf:nth-child(3n+2) { color:#b96c3c; }
    #aetheria-seasonal-effects .aep-leaf:nth-child(3n) { color:#b7a34f; }
    #aetheria-seasonal-effects .aep-ghost {
      top:var(--start-y); left:var(--start-x);
      width:var(--size); height:calc(var(--size)*1.16); border-radius:52% 52% 13% 13%;
      background:linear-gradient(145deg,rgba(255,255,255,.78),rgba(174,151,255,.48));
      border:1px solid rgba(255,255,255,.55);
      box-shadow:0 0 14px rgba(193,158,255,.5),inset 0 0 12px rgba(255,255,255,.25);
      filter:hue-rotate(var(--hue)); animation-name:aep-ghost-cross;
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
    @keyframes aep-ghost-cross {
      0% { opacity:0; transform:translate3d(0,0,0) rotate(var(--angle)); }
      12%,82% { opacity:var(--alpha); }
      50% { transform:translate3d(var(--mid-x),var(--mid-y),0) rotate(var(--angle)) scale(1.08); }
      100% { opacity:0; transform:translate3d(var(--end-x),var(--end-y),0) rotate(var(--angle)); }
    }
    #aetheria-seasonal-effects .aep-sparkle {
      color:#e7d2ff; font-size:var(--size);
      text-shadow:0 0 8px #c4a3ff,0 0 18px rgba(255,226,164,.75);
      animation-name:aep-twinkle;
    }
    #aetheria-seasonal-effects .aep-firework {
      position:absolute; top:var(--fy); left:var(--fx); width:0; height:0;
      animation:aep-firework-burst var(--duration) ease-out var(--delay) infinite;
    }
    #aetheria-seasonal-effects .aep-firework-ray {
      position:absolute; left:0; top:0; width:4px; height:4px; border-radius:50%;
      background:var(--firework-color); box-shadow:0 0 8px 2px var(--firework-color);
      transform:translate(-50%,-50%); animation:aep-firework-ray var(--duration) ease-out var(--delay) infinite;
    }
    @keyframes aep-firework-burst {
      0%,8% { opacity:0; }
      18%,70% { opacity:1; }
      100% { opacity:0; }
    }
    @keyframes aep-firework-ray {
      0% { opacity:0; transform:translate(-50%,-50%) scale(.2); }
      18% { opacity:1; }
      100% { opacity:0; transform:translate(-50%,-50%) translate(var(--ray-x),var(--ray-y)) scale(.35); }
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
      "--duration": `${random(type === "ghost" ? 15 : 11, type === "ghost" ? 25 : 30)}s`,
      "--delay": `${-random(0, 26)}s`,
      "--drift": `${random(-155, 155)}px`,
      "--spin": `${random(-420, 420)}deg`,
      "--alpha": random(type === "ghost" ? .32 : .4, type === "ghost" ? .62 : .9).toFixed(2),
      "--hue": `${random(0, 340)}deg`,
      "--sway": `${random(-40, 40)}px`,
      "--travel-x": `${random(28, 72)}vw`
    };
    if (type === "ghost") {
      // Jede Spukgestalt kreuzt den Bildschirm auf einer eigenen diagonalen Flugbahn.
      const fromLeft = Math.random() < .5;
      const startX = fromLeft ? -12 : 112;
      const endX = fromLeft ? 112 : -12;
      const startY = random(-5, 95);
      const endY = random(-5, 95);
      const dx = (endX - startX) * window.innerWidth / 100;
      const dy = (endY - startY) * window.innerHeight / 100;
      const angle = Math.atan2(dy, dx) * 180 / Math.PI + 90;
      vars["--start-x"] = `${startX}vw`;
      vars["--start-y"] = `${startY}vh`;
      vars["--end-x"] = `${endX - startX}vw`;
      vars["--end-y"] = `${endY - startY}vh`;
      vars["--mid-x"] = `${(endX - startX) * .5}vw`;
      vars["--mid-y"] = `${(endY - startY) * .5}vh`;
      vars["--angle"] = `${angle}deg`;
    }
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
    const leaves = ["🍂", "🍁", "🍃"];
    for (let i = 0; i < 35; i++) addParticle("leaf", leaves[i % leaves.length]);
  } else if (effect === "halloween") {
    for (let i = 0; i < 13; i++) addParticle("ghost");
    for (let i = 0; i < 14; i++) addParticle("sparkle", "✧");
  }

  if (christmas && effect === "winter") {
    for (let i = 0; i < 17; i++) addParticle("sparkle", "✦");
  }
  if (newYear) {
    const colors = ["#ffd36e", "#ff8fc7", "#9edcff", "#d5b5ff", "#ffffff"];
    for (let i = 0; i < 7; i++) {
      const burst = document.createElement("span");
      burst.className = "aep-firework";
      burst.style.setProperty("--fx", `${random(12, 88)}vw`);
      burst.style.setProperty("--fy", `${random(12, 62)}vh`);
      burst.style.setProperty("--duration", `${random(2.8, 4.8)}s`);
      burst.style.setProperty("--delay", `${-random(0, 4.5)}s`);
      layer.appendChild(burst);

      const rayCount = 22;
      for (let j = 0; j < rayCount; j++) {
        const ray = document.createElement("span");
        ray.className = "aep-firework-ray";
        const angle = (Math.PI * 2 * j) / rayCount + random(-0.08, 0.08);
        const distance = random(42, 105);
        ray.style.setProperty("--ray-x", `${Math.cos(angle) * distance}px`);
        ray.style.setProperty("--ray-y", `${Math.sin(angle) * distance}px`);
        ray.style.setProperty("--firework-color", colors[Math.floor(random(0, colors.length))]);
        ray.style.setProperty("--duration", burst.style.getPropertyValue("--duration"));
        ray.style.setProperty("--delay", burst.style.getPropertyValue("--delay"));
        burst.appendChild(ray);
      }
    }
  }
})();