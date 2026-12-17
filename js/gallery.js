function gallery(d, photos) {
  if (!photos.length) return "";
  const grid = d.layout === "Grid";
  return `<div class="${grid ? "grid" : "swiper photos"}"><div class="${grid ? "tiles" : "swiper-wrapper"}">${photos.map((p) => `<figure class="${grid ? "" : "swiper-slide"}"><img loading="lazy" tabindex="0" src="${asset(p.url)}" alt="${safe(p.caption || "Wedding photograph")}"><figcaption>${safe(p.caption)}</figcaption></figure>`).join("")}</div>${grid ? "" : controls(photos.length)}</div>`;
}
function controls(n) {
  return n < 2
    ? ""
    : '<div class="navigation"><button aria-label="Previous" class="prev">‹</button><div class="dots"></div><button aria-label="Next" class="next">›</button></div>';
}
let sliders = [];
function interactive(d) {
  document.querySelectorAll(".swiper").forEach((node) => {
    const horizontal = node.classList.contains("Horizontal");
    const style = node.classList.contains("photos")
      ? d.carousel
      : horizontal
        ? "Slide"
        : d.eventLayout === "Carousel"
          ? "Coverflow"
          : d.cardMotion;
    sliders.push(
      new Swiper(node, {
        autoHeight: true,
        slidesPerView: horizontal ? 1.12 : 1,
        breakpoints: horizontal ? { 650: { slidesPerView: 2 } } : undefined,
        coverflowEffect: { rotate: 34, depth: 130, slideShadows: false },
        rewind: true,
        spaceBetween: style === "Slide" ? 22 : 0,
        effect:
          style === "Coverflow"
            ? "coverflow"
            : style === "Fade"
              ? "fade"
              : "slide",
        fadeEffect: { crossFade: true },
        speed: reduced || style === "None" ? 0 : 600,
        navigation: {
          prevEl: node.querySelector(".prev"),
          nextEl: node.querySelector(".next"),
        },
        pagination: { el: node.querySelector(".dots"), clickable: true },
      }),
    );
  });
  bindEventBackgrounds();
  const modal = document.querySelector("dialog");
  const images = [...document.querySelectorAll("section img:not(.art)")];
  let current = 0;
  function show(i) {
    current = (i + images.length) % images.length;
    const image = images[current];
    modal.querySelector("img").src = image.src;
    modal.querySelector("p").textContent = image.alt;
    if (!modal.open) modal.showModal();
  }
  images.forEach((img, i) => {
    img.onclick = () => show(i);
    img.tabIndex = 0;
    img.onkeydown = (e) => {
      if (e.key === "Enter") show(i);
    };
  });
  modal.querySelector(".exit").onclick = () => modal.close();
  modal.querySelector(".left").onclick = () => show(current - 1);
  modal.querySelector(".right").onclick = () => show(current + 1);
  modal.onkeydown = (e) => {
    if (e.key === "ArrowRight") show(current + 1);
    if (e.key === "ArrowLeft") show(current - 1);
  };
  let x;
  modal.ontouchstart = (e) => (x = e.touches[0].clientX);
  modal.ontouchend = (e) => {
    const dx = e.changedTouches[0].clientX - x;
    if (Math.abs(dx) > 50) show(current - Math.sign(dx));
  };
}
