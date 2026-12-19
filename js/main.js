const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const main = document.querySelector("main");
let active,
  observer,
  opened = false,
  opening = false;
const safe = (x) =>
  String(x ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const asset = (x) =>
  /^(?:\/invitation\/assets\/(?:backgrounds|music)\/|\/uploads\/|assets\/(?:images|music|backgrounds)\/)[\w.-]+$|^data:(?:image\/webp|audio\/mpeg);base64,[\w+/=]+$/.test(
    x,
  )
    ? x
    : "";
const color = (x) => (/^#[\da-f]{6}$/i.test(x) ? x : "#835151");
const hasMap = (x) => {
  try {
    return ["http:", "https:"].includes(new URL(x).protocol);
  } catch {
    return false;
  }
};
const text = (x) => (x ? "<p>" + safe(x) + "</p>" : "");
const title = (x) => "<h2>" + safe(x) + "</h2>";
const photo = (x) =>
  x
    ? `<img class="portrait" loading="lazy" src="${asset(x)}" alt="The couple">`
    : "";

function sections(d, t, names) {
  const pair =
    title(d.groom) +
    text(d.groomParents ? "Son of " + d.groomParents : "") +
    "<em>&</em>" +
    title(d.bride) +
    text(d.brideParents ? "Daughter of " + d.brideParents : "");
  const clock =
    '<div class="clock">' +
    ["Days", "Hours", "Minutes", "Seconds"]
      .map((x) => `<span><b></b>${x}</span>`)
      .join("") +
    "</div>";
  const date =
    dateCard(d) +
    text(d.ceremony) +
    text(hours(d.start) + " – " + hours(d.end));
  const photos = d.photos.filter((p) => p.gallery);
  const story = d.photos.filter((p) => p.story);
  // Keep the gallery independently movable and hideable in the editor.
  const combined =
    photos.length > 0 &&
    !d.hidden.includes("story") &&
    !d.hidden.includes("gallery") &&
    d.order.indexOf("gallery") === d.order.indexOf("story") + 1;
  const memories = combined
    ? '<div id="gallery">' +
      gallery(d, d.photos.filter((p) => p.story || p.gallery)) +
      "</div>"
    : gallery(d, story);
  const blocks = {
    couple: t.couple({
      pair,
      portrait: photo(d.portrait),
      family: text(d.family),
      message: text(d.intro) + text(d.message),
    }),
    date:
      t.date({
        label: "<small>Save the date</small>",
        date,
        clock: d.hidden.includes("countdown") ? "" : clock,
      }) + '<button id="calendar">Add to calendar</button>',
    gallery: !combined && photos.length ? title("Our moments") + gallery(d, photos) : "",
    story: title("Our story") + text(d.story) + memories,
    events: d.events.some((e) => !e.hidden)
      ? title("Wedding festivities") + events(d, t)
      : "",
    reception: title("Reception") + eventCard(d.reception, t, 0),
    venue: venue(d),
    closing: t.close({ names, parents: "", message: text(d.closing) }),
  };
  return d.order
    .filter(
      (k) => Object.hasOwn(blocks, k) && blocks[k] && !d.hidden.includes(k),
    )
    .map(
      (k) =>
        `<section id="${safe(k)}" class="${safe(k === "closing" ? d.closeMotion : d.scroll ? d.transition : "None")}"><div class="sheet">${d.decor ? '<div class="motif">' + t.motif + "</div>" : ""}${blocks[k]}</div></section>`,
    )
    .join("");
}
function effects(d) {
  if (reduced) return "";
  return (
    '<div class="effects">' +
    Array.from({ length: 12 }, (_, i) => {
      const flower = i % 3 === 0;
      if (flower ? !d.flowers : !d.petals) return "";
      const symbol = flower
        ? "❀"
        : { 4: "✧", 5: "🦋", 6: "✦", 7: "●" }[d.template] || "";
      return `<i style="left:${(i * 37) % 100}%;animation-delay:-${i * 2.3}s;animation-duration:${10 + i}s">${symbol}</i>`;
    }).join("") +
    "</div>"
  );
}
function cover(d, t, names) {
  const dayText =
    d.showCoverDate && d.date ? d.date.split("-").reverse().join(" · ") : "";
  const words = t.cover({
    names,
    day: "<small>" + dayText + "</small>",
    invite: "<small>Wedding invitation</small>",
  });
  return `<header class="${safe(d.opening)}"><div class="book">${wreath(d)}${floatingRoses(d)}<div class="innerPage" aria-hidden="true">${names}<small>${dayText}</small></div><div class="face" style="background-image:url('${asset(d.art)}')">${d.cover ? `<div class="arch" style="background-image:url('${asset(d.cover)}')"></div>` : ""}<div class="flap"></div><div class="words">${words}<button id="open">Open invitation</button></div></div></div></header>`;
}
function openInvitation() {
  if (opening) return;
  opening = true;
  beginMusic();
  sprinkle(active);
  const header = document.querySelector("header");
  header.classList.add("opening");
  main.classList.remove("waiting");
  observe();
  setTimeout(
    () => {
      if (!header.isConnected) return;
      opened = true;
      opening = false;
      header.remove();
      document.body.classList.remove("locked");
      main.classList.remove("waiting");
      window.scrollTo(0, 0);
      const hint = document.createElement("button");
      hint.id = "scrollHint";
      hint.type = "button";
      hint.setAttribute("aria-label", "Scroll down for more");
      hint.innerHTML = 'Scroll down for more <span aria-hidden="true">↓</span>';
      hint.onclick = () => {
        hint.remove();
        document.querySelector("main section")?.scrollIntoView({
          behavior: reduced ? "instant" : "smooth",
        });
      };
      main.append(hint);
      const hideHintOnScroll = () => {
        if (scrollY <= 40) return;
        hint.remove();
        removeEventListener("scroll", hideHintOnScroll);
      };
      addEventListener("scroll", hideHintOnScroll, { passive: true });
      syncSectionMusic();
      observe();
    },
    reduced || active.opening === "None" ? 0 : 1350,
  );
}
function observe() {
  observer?.disconnect();
  observer = new IntersectionObserver(
    (entries) =>
      entries.forEach(({ target, isIntersecting }) => {
        target.classList.toggle("inview", isIntersecting);
        if (!isIntersecting || target.classList.contains("visible")) return;
        target.classList.add("visible");
        if (!reduced && active.textMotion === "Typewriter")
          target.querySelectorAll("h2").forEach((el) => {
            const str = el.textContent;
            let n = 0;
            const timer = setInterval(() => {
              el.textContent = str.slice(0, ++n);
              if (n >= str.length || !el.isConnected) clearInterval(timer);
            }, 55);
          });
      }),
    { threshold: 0 },
  );
  document.querySelectorAll("section").forEach((x) => observer.observe(x));
}
function render(d, go) {
  const oldY = window.scrollY;
  const previous = active;
  let eventIndex;
  if (go?.startsWith("events/")) {
    eventIndex = Number(go.split("/")[1]);
    go = "events";
  }
  const editing =
    opened &&
    previous &&
    previous.template === d.template &&
    previous.textMotion === d.textMotion &&
    previous.transition === d.transition &&
    previous.closeMotion === d.closeMotion &&
    previous.photoMotion === d.photoMotion;
  const shown = editing
    ? [...document.querySelectorAll(".visible")].map((x) => x.id)
    : [];
  if (!active || active.template !== d.template || go === "opening")
    opened = false;
  if (go && go !== "opening") opened = true;
  if (d.hidden.includes("opening")) opened = true;
  opening = false;
  d.reveal ||= "Scratch";
  active = d;
  d.art = d.art || "/invitation/assets/backgrounds/" + d.template + ".webp";
  const t = designs[d.template === 8 ? 0 : d.template];
  document.title = d.groom + " & " + d.bride;
  const body = document.body;
  body.className =
    (d.template === 8 ? "t0 t8" : "t" + d.template) + (opened ? "" : " locked") + (d.decor ? "" : " plain");
  const choices = ["border", "shape", "button", "textMotion", "photoMotion"];
  choices.forEach((k) => (body.dataset[k.toLowerCase()] = d[k]));
  const vars = {
    roses:
      document.body.style.getPropertyValue("--roses") ||
      "url('" +
        new URL(
          initial
            ? "assets/flowers/roses.webp"
            : "/invitation/" + "assets/flowers/" + "roses.webp",
          document.baseURI,
        ).href +
        "')",
    primary: color(d.colors[0]),
    secondary: color(d.colors[1]),
    accent: color(d.colors[2]),
    bg: color(d.colors[3]),
    ink: color(d.colors[4]),
    heading: d.heading,
    body: d.body,
    space: d.spacing + "px",
    art: `url('${new URL(asset(d.art), document.baseURI).href}')`,
    back: d.background
      ? `url('${new URL(asset(d.background), document.baseURI).href}')`
      : "none",
  };
  Object.entries(vars).forEach(([k, v]) => body.style.setProperty("--" + k, v));
  const names = `<h1>${safe(d.groom)} <em>&</em> ${safe(d.bride)}</h1>`;
  const indices = sliders.map((x) => x.activeIndex);
  sliders.forEach((x) => x.destroy());
  sliders = [];
  main.className = opened ? "" : "waiting";
  main.innerHTML =
    (opened ? "" : cover(d, t, names)) +
    sections(d, t, names) +
    effects(d) +
    '<dialog><button class="exit" aria-label="Close">×</button><img alt="Enlarged"><p></p><button class="left">‹</button><button class="right">›</button></dialog>';
  interactive(d);
  bindPlaces();
  bindReveal(d);
  clock(d);
  if (!opened && wanted) setPlayback(false);
  sliders.forEach((x, i) => x.slideTo(indices[i] || 0, 0));
  const titleNode = document.querySelector(".words h1");
  if (titleNode)
    document.fonts.ready.then(() => {
      const box = titleNode.parentElement;
      if (!box || !box.isConnected) return;
      let font = parseFloat(getComputedStyle(titleNode).fontSize);
      while (
        box.clientHeight > box.parentElement.clientHeight * (d.template === 8 ? 0.46 : 0.61) &&
        font > 14
      ) {
        titleNode.style.fontSize = --font + "px";
      }
    });
  const bind = (id, fn) => {
    const node = document.getElementById(id);
    if (node) node.onclick = fn;
  };
  bind("open", openInvitation);
  bind("calendar", () => calendar(d));
  if (opened) {
    for (const id of shown)
      document.getElementById(id)?.classList.add("visible", "editing");
    observe();
  }
  if (eventIndex !== undefined)
    document.querySelector(".celebrations")?.swiper?.slideTo(eventIndex, 0);
  window.scrollTo(0, go ? 0 : oldY);
  if (go) document.getElementById(go)?.scrollIntoView({ behavior: "instant" });
  if (eventIndex !== undefined)
    document
      .querySelector(`.eventList [data-event="${eventIndex}"]`)
      ?.scrollIntoView({ behavior: "instant" });
  sound(d);
}
setInterval(() => {
  if (active && !document.hidden) clock(active);
}, 1000);
if (initial) {
  render(initial);
  if (opened)
    document.addEventListener(
      "click",
      (e) => {
        if (!e.target.closest("#sound")) beginMusic();
      },
      { once: true },
    );
} else
  addEventListener("message", (e) => {
    if (e.origin === window.origin && e.source === parent && e.data?.wedding)
      render(e.data.wedding, e.data.go);
  });

if (!initial && parent !== window)
  parent.postMessage({ vowlyReady: true }, window.origin);
