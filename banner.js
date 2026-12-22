"use strict";

/* Banner rotativo: cambia cada 4 segundos */
(() => {
  const root = document.getElementById("banner-carousel");
  if (!root) return;

  const track = root.querySelector(".banner-track");
  const dots = root.querySelector(".banner-dots");
  const arrows = root.querySelectorAll(".banner-arrow");
  let index = 0;
  let timer;

  const slides = () => [...track.children];

  function show(next) {
    const total = slides().length;
    if (!total) return;
    index = (next + total) % total;
    track.style.transform = `translateX(-${index * 100}%)`;
    slides().forEach((slide, i) => { slide.inert = i !== index; });
    [...dots.children].forEach((dot, i) =>
      dot.setAttribute("aria-current", String(i === index)));
    restart();
  }

  function restart() {
    clearInterval(timer);
    if (slides().length > 1) timer = setInterval(() => show(index + 1), 4000);
  }

  function build() {
    const total = slides().length;
    root.hidden = total === 0;
    arrows.forEach(arrow => { arrow.hidden = total < 2; });
    dots.innerHTML = "";
    if (total > 1) {
      slides().forEach((_, i) => {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.setAttribute("aria-label", `Ver banner ${i + 1}`);
        dot.addEventListener("click", () => show(i));
        dots.appendChild(dot);
      });
    }
    show(0);
  }

  // Si una imagen todavía no existe, ese banner se quita solo.
  slides().forEach(slide => {
    const img = slide.querySelector("img");
    const remove = () => { slide.remove(); build(); };
    if (img.complete && !img.naturalWidth) slide.remove();
    else img.addEventListener("error", remove, { once: true });
  });

  root.querySelector(".banner-prev").addEventListener("click", () => show(index - 1));
  root.querySelector(".banner-next").addEventListener("click", () => show(index + 1));

  // Deslizar con el dedo en celular.
  let startX = null;
  root.addEventListener("touchstart", e => {
    startX = e.touches[0].clientX;
    clearInterval(timer);
  }, { passive: true });
  root.addEventListener("touchend", e => {
    if (startX === null) return;
    const diff = e.changedTouches[0].clientX - startX;
    startX = null;
    if (Math.abs(diff) > 40) show(index + (diff < 0 ? 1 : -1));
    else restart();
  });

  build();
})();

/* Clic en un banner con data-search: muestra solo esa colección */
(() => {
  const input = document.getElementById("search-input");
  const allPill = document.querySelector('#category-pills [data-category="Todos"]');
  if (!input || !allPill) return;

  document.querySelectorAll(".banner-slide[data-search]").forEach(slide => {
    slide.addEventListener("click", () => {
      input.value = "";
      allPill.click(); // quita el filtro de categoría
      input.value = slide.dataset.search;
      input.dispatchEvent(new Event("input"));
    });
  });

  // Al tocar "Todo bonito" se vuelve a ver todo el catálogo.
  allPill.addEventListener("click", event => {
    if (event.isTrusted) input.value = "";
  });
})();