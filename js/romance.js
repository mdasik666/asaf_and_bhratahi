// A single transparent atlas holds three colours of open roses, buds and petals.
function roseSprite(d, i, row) {
  const col = { Red: 0, Blush: 1, Pink: 2 }[d.roseColour] ?? i % 3;
  return `background-position:${col * 50}% ${row * 50}%`;
}
function wreath(d) {
  const kind = d.roseFrame;
  if (kind !== "Arch" && kind !== "Circle") return "";
  const count = kind === "Arch" ? 30 : 56;
  let html = "";
  for (let i = 0; i < count; i++) {
    const a = (2 * Math.PI * i) / count;
    let x, y;
    if (kind === "Arch") {
      const b = (Math.PI * i) / (count - 1);
      x = 50 - 46 * Math.cos(b);
      y = 81 - 70 * Math.sin(b);
    } else {
      x = 50 + 45 * Math.cos(a);
      y = 50 + 44 * Math.sin(a);
    }
    const size = 14 + 3 * Math.sin(i * 5) + (i % 3);
    html += `<i style="left:${x}%;top:${y}%;width:${size}%;--turn:${i * 137}deg;animation-delay:${(i % 9) * 0.06}s;${roseSprite(d, i, i % 4 === 0 ? 1 : 0)}"></i>`;
  }
  return `<div aria-hidden="true" class="wreath">${html}</div>`;
}
function floatingRoses(d) {
  if (d.roseShower === false || reduced) return "";
  return (
    '<div aria-hidden="true" class="floatRoses">' +
    [0, 1, 2, 3]
      .map((i) => '<i style="' + roseSprite(d, i, i % 2) + '"></i>')
      .join("") +
    "</div>"
  );
}
function sprinkle(d, mode = "opening") {
  if (reduced || !Element.prototype.animate) return;
  const opening = mode === "opening";
  if (opening && d.roseShower === false) return;
  const host = document.createElement("div");
  host.className = "confettiCloud";
  host.setAttribute("aria-hidden", "true");
  document.body.append(host);
  const intensity = Math.max(0, Math.min(100, d.roseIntensity ?? 60)) / 100;
  const n = opening
    ? Math.round(9 + Math.min(100, Math.max(0, d.roseDensity ?? 55)) * 0.42)
    : 18;
  const rect = document.querySelector(".dateCard")?.getBoundingClientRect();
  for (let i = 0; i < n; i++) {
    const item = document.createElement("i"),
      gold = mode === "gold" || i % 5 === 1;
    const depth = Math.random(),
      side = Math.random() - 0.5;
    const size = gold ? 6 + depth * 10 : (i % 4 === 0 ? 28 : 11) * (1 + depth);
    item.style.cssText = `width:${size}px;height:${size}px;${roseSprite(d, i, i % 4 === 0 ? (i % 3 === 0 ? 1 : 0) : 2)}`;
    if (gold) item.className = "glint";
    host.append(item);
    const x = opening
      ? Math.random() * innerWidth
      : (rect?.left ?? 0) + (rect?.width ?? innerWidth) * 0.5;
    const y = opening ? -size : rect?.top + rect?.height * 0.5;
    const drop = opening ? innerHeight + size * 2 : 100 + Math.random() * 180;
    const drift = (opening ? 120 : 380) * side * (0.6 + intensity);
    const spin = side * 650 * intensity;
    const at = (dx, dy, r, opacity) => ({
      opacity,
      transform: `translate3d(${x + dx}px,${y + dy}px,0) rotate(${r}deg) rotateX(${r / 2}deg)`,
    });
    item.animate(
      [
        at(0, 0, 0, 0.1),
        at(
          drift * 0.5 + 24,
          opening ? drop * 0.23 : -80 - depth * 80,
          spin * 0.3,
          0.92,
        ),
        at(drift - 25, drop * 0.63, spin * 0.75, 0.8),
        at(drift, drop, spin, 0),
      ],
      {
        duration: opening
          ? 2000 + 1200 * (1 - depth) + 650 * (1 - intensity)
          : 1300,
        delay: Math.random() * (opening ? 750 : 220),
        easing: "ease-in-out",
        fill: "both",
      },
    );
  }
  setTimeout(() => host.remove(), 4900);
}
// Each foil, paper backing and inset line shares the same 300-unit silhouette.
function petals(count, depth) {
  const point = (step, r) => {
    const a = (step * Math.PI) / count;
    return [150 + r * Math.sin(a), 150 - r * Math.cos(a)].join(" ");
  };
  let path = "M" + point(-1, depth);
  for (let i = 0; i < count; i++)
    path += " Q" + point(2 * i, 174) + " " + point(2 * i + 1, depth);
  return path + " Z";
}
const scratchShapes = [
  null,
  [
    "heart",
    "M150 69 C84 -14 5 40 7 116 C9 181 94 232 150 282 C206 232 291 181 293 116 C295 40 216 -14 150 69Z",
    "♥",
    "#ac5967",
    "#f5b9b0",
    "#fff0df",
    "#702539",
  ],
  [
    "diamond",
    "M150 4 L296 150 150 296 4 150Z",
    "❉",
    "#a45419",
    "#edaa43",
    "#fff1af",
    "#632910",
  ],
  [
    "circle",
    "M150 7 A143 143 0 1 1 149.99 7Z",
    "✧",
    "#97836c",
    "#d9caad",
    "#fff8e8",
    "#33281d",
  ],
  [
    "arch",
    "M28 280 V126 Q28 97 54 94 Q48 57 87 60 Q90 43 112 39 Q139 32 150 9 Q161 32 188 39 Q210 43 213 60 Q252 57 246 94 Q272 97 272 126 V280Z",
    "♛",
    "#9f5725",
    "#dfa559",
    "#ffe9ab",
    "#642512",
  ],
  ["flower", petals(10, 119), "⚘", "#6b8355", "#b5c79e", "#fff2cf", "#2d492d"],
  [
    "emerald",
    "M82 19 H218 L276 77 V223 L218 281 H82 L24 223 V77Z",
    "✦",
    "#176051",
    "#448872",
    "#84b19b",
    "#fff6cc",
  ],
  ["star", petals(6, 107), "✿", "#a284cc", "#d3bef4", "#ffe6de", "#442f64"],
];
function shapedCard(d, shape, hint) {
  const [name, path, mark, edge, , , ink] = shape;
  const date = day(d.date),
    comma = date.indexOf(",");
  return `<div class="dateCard Scratch shaped foil-${name}" style="--edge:${edge};--hintInk:${ink}">
 <div class="hinge">
 <div class="keepsake" aria-hidden="true">
 <svg viewBox="0 0 300 300" aria-hidden="true"><path d="${path}" fill="var(--bg)"/></svg>
 <strong>${date ? `<span>${safe(date.slice(0, comma))}</span>${safe(date.slice(comma + 2).replace(", ", "\n"))}` : ""}</strong>
 </div>
 <div class="foil" role="button" tabindex="0" aria-label="${hint}">
 <canvas width="600" height="600"></canvas>
 <div class="foilHint"><b>${mark}</b>Scratch to reveal<br>our wedding date</div>
 </div>
 <svg class="rim" viewBox="0 0 300 300" aria-hidden="true" fill="none">
 <path d="${path}" stroke="var(--edge)" stroke-width="2"/>
 <path d="${path}" transform="translate(6 6) scale(.96)" stroke="#fff1be" stroke-width="1.5"/>
 <path d="${path}" transform="translate(10.5 10.5) scale(.93)" stroke="var(--edge)" stroke-dasharray="1 4" stroke-linecap="round" stroke-width="1.6"/>
 </svg></div>
 <button class="revealButton">Reveal date</button><span class="announcement" aria-live="polite"></span></div>`;
}
function dateCard(d) {
  const kind = d.reveal || "Scratch";
  const hint = {
    Scratch: "Scratch to reveal our wedding date",
    Flip: "Tap to flip the card",
    Scroll: "Pull down to unroll",
    Envelope: "Open the envelope",
    Tap: "Tap to reveal our date",
  }[kind];
  if (kind === "Scratch" && scratchShapes[d.template])
    return shapedCard(d, scratchShapes[d.template], hint);
  return `<div class="dateCard ${safe(kind)}">
 <div class="hinge"><div class="keepsake" aria-hidden="true"><span>✧</span><strong>${safe(day(d.date))}</strong><span>❦</span></div>
 <div class="foil" role="button" tabindex="0" aria-label="${hint}">${kind === "Scratch" ? '<canvas width="660" height="360"></canvas>' : ""}
 <div class="foilHint"><b>${kind === "Scroll" ? "☟" : kind === "Flip" ? "↻" : kind === "Envelope" ? "♥" : "❦"}</b>${hint}</div></div></div>
 <button class="revealButton">Reveal date</button><span class="announcement" aria-live="polite"></span></div>`;
}
function bindReveal(d) {
  const card = document.querySelector(".dateCard");
  if (!card) return;
  const layer = card.querySelector(".foil"),
    button = card.querySelector("button");
  function reveal() {
    if (card.classList.contains("done")) return;
    card.classList.add("done");
    layer.tabIndex = -1;
    layer.setAttribute("aria-hidden", "true");
    card.querySelector(".keepsake").removeAttribute("aria-hidden");
    card.querySelector(".announcement").textContent = day(d.date);
    button.textContent = "Replay reveal";
    sprinkle(d, ["Envelope", "Scroll"].includes(d.reveal) ? "petals" : "gold");
  }
  button.onclick = () => {
    if (!card.classList.contains("done")) return reveal();
    card.outerHTML = dateCard(d);
    bindReveal(d);
  };
  layer.onkeydown = (e) => {
    if (["Enter", " "].includes(e.key)) {
      e.preventDefault();
      reveal();
    }
  };
  if (!["Scratch", "Scroll"].includes(d.reveal)) {
    layer.onclick = reveal;
    return;
  }
  let start, last;
  const canvas = card.querySelector("canvas");
  const ctx = canvas?.getContext("2d", { willReadFrequently: true });
  const width = canvas?.width,
    height = canvas?.height;
  const samples = [];
  if (ctx) {
    const shape = scratchShapes[d.template];
    const fill = ctx.createLinearGradient(0, 0, width - 10, height);
    let tones = ["#ab7431", "#f7d89b", "#cc9a4d", "#ffedbf", "#bb8137"];
    if (shape) {
      const [, path, , edge, mid, light] = shape;
      const silhouette = new Path2D(path);
      ctx.scale(2, 2);
      ctx.clip(silhouette);
      ctx.resetTransform();
      tones = [edge, light, mid, light, edge];
    }
    tones.forEach((c, i) => fill.addColorStop(i / 4, c));
    ctx.fillStyle = fill;
    ctx.fillRect(0, 0, width, height);
    for (let i = 0; i < 15000; i++) {
      ctx.fillStyle = i % 2 ? "#fffa" : "#71390738";
      ctx.fillRect(Math.random() * width, Math.random() * height, 2, 1);
    }
    // Count only the covered area. Transparent corners never unlock a reveal.
    const mask = ctx.getImageData(0, 0, width, height).data;
    for (let y = 6; y < height; y += 12)
      for (let x = 6; x < width; x += 12) {
        const alpha = (y * width + x) * 4 + 3;
        if (mask[alpha] > 240) samples.push(alpha);
      }
    ctx.globalCompositeOperation = "destination-out";
    ctx.lineCap = "round";
  }
  let frame = 0,
    progress = 0;
  function stroke(e) {
    if (start === undefined || card.classList.contains("done")) return;
    const r = layer.getBoundingClientRect();
    if (!ctx) {
      progress = Math.min(1, Math.max(0, (e.clientY - start) / r.height));
      layer.style.setProperty("--pull", progress * 100 + "%");
      if (progress > 0.68) reveal();
      return;
    }
    layer.classList.add("scratching");
    const x = ((e.clientX - r.left) * width) / r.width,
      y = ((e.clientY - r.top) * height) / r.height;
    ctx.lineWidth = Math.max(48, (width * 42) / r.width);
    ctx.beginPath();
    ctx.moveTo(last?.x ?? x - 0.1, last?.y ?? y);
    ctx.lineTo(x, y);
    ctx.stroke();
    last = { x, y };
    if (!frame)
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (!card.isConnected) return;
        const pixels = ctx.getImageData(0, 0, width, height).data;
        let cleared = 0;
        for (const index of samples) if (pixels[index] < 50) cleared++;
        if (cleared > samples.length * 0.48) reveal();
      });
  }
  layer.onpointerdown = (e) => {
    if (!e.isPrimary) return;
    layer.setPointerCapture(e.pointerId);
    start = e.clientY;
    stroke(e);
  };
  layer.onpointermove = (e) => {
    if (e.isPrimary) stroke(e);
  };
  layer.onpointercancel = layer.onpointerup = () => {
    start = undefined;
    last = null;
    if (!ctx && !card.classList.contains("done"))
      layer.style.setProperty("--pull", "0%");
  };
}

