function addressOf(e) {
  return [e.venue, e.address, e.city]
    .map((x) => x?.trim())
    .filter(Boolean)
    .join(", ");
}
function mapInfo(e) {
  const address = addressOf(e);
  const exact = hasMap(e.maps) ? e.maps : "";
  let destination = address;
  let embed = "";
  if (exact) {
    const u = new URL(exact);
    const google = /^(www\.|maps\.)?google\.(com|co\.in|co\.uk)$/.test(
      u.hostname,
    );
    const target =
      google &&
      (u.searchParams.get("destination") ||
        u.searchParams.get("q") ||
        u.searchParams.get("query"));
    if (target) destination = target;
    else if (google && /^\/maps\/embed\b/.test(u.pathname)) embed = exact;
    else destination = "";
  }
  const encoded = encodeURIComponent(destination);
  const search = "https://www.google.com/maps/search/?api=1&query=" + encoded;
  const open = exact || search;
  return {
    directions: destination
      ? "https://www.google.com/maps/dir/?api=1&destination=" + encoded
      : open,
    embed:
      embed ||
      (destination && (e.address || e.city || exact)
        ? "https://www.google.com/maps?q=" + encoded + "&output=embed"
        : ""),
  };
}
function place(e, mainVenue = false) {
  if (!addressOf(e) && !hasMap(e.maps)) return "";
  const map = mapInfo(e);
  const pin =
    '<svg class="venuePin" viewBox="0 0 32 38" aria-hidden="true"><path d="M16 36S2 22 2 15a14 14 0 1 1 28 0c0 7-14 21-14 21Z" fill="currentColor"/><circle cx="16" cy="15" r="5" fill="var(--bg)"/></svg>';
  const show = mainVenue ? e.map !== "None" : true;
  const allow = !mainVenue || e.directions;
  return `<div class="place ${mainVenue ? "mainVenue" : ""}">
 ${show ? pin : ""}<strong>${safe(e.venue)}</strong>
 <address>${safe([e.address, e.city].filter(Boolean).join(", "))}</address>
 ${
   allow
     ? `<a href="${safe(map.directions)}" target="_blank" rel="noopener">Get Directions ↗</a>`
     : ""
 }
 ${show && map.embed ? `<details class="mapPreview ${e.map === "Oval" ? "Oval" : ""}"><summary>Interactive map</summary><iframe title="Map of ${safe(e.venue)}" loading="lazy" data-src="${safe(map.embed)}" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe></details>` : ""}
 </div>`;
}
function bindPlaces() {
  document.querySelectorAll(".mapPreview").forEach(
    (details) =>
      (details.ontoggle = () => {
        const frame = details.querySelector("iframe");
        if (details.open && !frame.src) frame.src = frame.dataset.src;
        details.closest(".swiper")?.swiper?.updateAutoHeight();
      }),
  );
}
function venue(d) {
  return title("The venue") + place(d, true);
}
function eventCard(e, t, i) {
  const motifs = {
    Rose: '<i class="roseIcon" aria-hidden="true"></i>',
    Rings:
      '<circle cx="32" cy="30" r="18"/><circle cx="53" cy="30" r="18"/><path d="m42 2 6 5-6 6-6-6Z"/>',
    Music:
      '<path d="M29 41V13L58 6v29M29 20l29-7"/><ellipse cx="21" cy="42" rx="8" ry="6"/><ellipse cx="50" cy="36" rx="8" ry="6"/>',
    Lotus:
      '<path d="M42 48Q22 25 42 3Q62 25 42 48ZM42 48Q7 45 10 14Q36 17 42 48ZM42 48Q77 45 74 14Q48 17 42 48ZM10 33Q42 63 74 33"/>',
  };
  const icon =
    e.motif === "Rose"
      ? motifs.Rose
      : Object.hasOwn(motifs, e.motif)
        ? `<svg class="eventIcon" viewBox="0 0 84 58" stroke="currentColor" fill="none" stroke-width="2" aria-hidden="true">${motifs[e.motif]}</svg>`
        : "";
  const image = (url, cls) =>
    url
      ? `<img class="${cls}" loading="lazy" alt="${safe(e.name)}" src="${asset(url)}">`
      : "";
  const cover = asset(e.coverImage);
  const images =
    (e.illustration === cover ? "" : image(e.illustration, "illustration")) +
    icon;
  const name = `<h3>${safe(e.name)}</h3>`;
  const date = `<strong>${day(e.date)}</strong><p>${hours(e.start)} – ${hours(e.end)}</p>`;
  const info =
    text(e.description) +
    place(e) +
    (e.dress
      ? `<small><i class="swatch" style="background:${color(e.dressColor || e.color)}"></i> Dress code · ${safe(e.dress)}</small>`
      : "") +
    text(e.notes);
  const body =
    t.event({ name, date, images, info, num: String(i + 1).padStart(2, "0") }) +
    `<div class="eventPhotos">${e.photos
      .filter((x) => x !== cover)
      .map((x) => image(x, "memory"))
      .join("")}</div>`;
  const content = cover ? `<div class="eventDetails">${body}</div>` : body;
  return `<article data-event="${i}" ${cover ? `class="photoEvent" data-cover="${safe(cover)}"` : ""} style="--theme:${color(e.color)}">${content}</article>`;
}
function events(d, t) {
  const entries = d.events.filter((e) => !e.hidden);
  if (!entries.length) return "";
  const layout = d.eventLayout || "Carousel";
  if (layout === "Timeline" || layout === "Stacked")
    return `<div class="eventList ${layout}">${entries.map((e, i) => eventCard(e, t, i)).join("")}</div>`;
  return `<div class="swiper celebrations ${safe(layout)}"><div class="swiper-wrapper">${entries.map((e, i) => `<div class="swiper-slide">${eventCard(e, t, i)}</div>`).join("")}</div>${controls(entries.length)}</div>`;
}

function bindEventBackgrounds() {
  document.querySelectorAll("article.photoEvent").forEach((card) => {
    const background =
      'url("' + new URL(card.dataset.cover, document.baseURI).href + '")';
    card.style.setProperty("--event-photo", background);
    if (card.closest("#reception")) {
      card.closest("section").style.setProperty("--active-photo", background);
    }
  });
  const slider = document.querySelector("#events .celebrations")?.swiper;
  if (!slider) return;
  const sync = () => {
    const card = slider.slides[slider.activeIndex]?.querySelector("article");
    const background = card?.style.getPropertyValue("--event-photo");
    const section = slider.el.closest("section");
    if (background) section.style.setProperty("--active-photo", background);
    else section.style.removeProperty("--active-photo");
  };
  slider.on("slideChange", sync);
  sync();
}
