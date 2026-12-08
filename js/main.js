/* ==========================================================================
   Marija van Velzen - main.js
   ========================================================================== */

const track    = document.querySelector(".carousel-track");
const prevBtn  = document.querySelector(".carousel-button--prev");
const nextBtn  = document.querySelector(".carousel-button--next");
const filters  = document.querySelector(".filters");
const lightbox = document.querySelector(".lightbox");

const projects = [...track.children];
let activeFilter = null;


/* Afbeeldingen die (nog) niet bestaan: placeholder laten staan
   ========================================================================== */

track.addEventListener(
  "error",
  (event) => event.target.tagName === "IMG" && event.target.remove(),
  true
);


/* Carrousel (oneindig rond)
   ========================================================================== */

function setWidth() {
  const first = track.querySelector("[data-set='1']");
  const second = track.querySelector("[data-set='2']");
  return second.offsetLeft - first.offsetLeft;
}

function snapOffset() {
  return parseFloat(getComputedStyle(track).scrollPaddingLeft) || 0;
}

function jump(left) {
  track.style.scrollSnapType = "none";
  track.scrollLeft = left;
  track.offsetWidth;
  track.style.scrollSnapType = "";
}

function render() {
  const visible = projects.filter(
    (p) => !activeFilter || p.dataset.category === activeFilter
  );

  track.replaceChildren(...visible);

  // Herhaal de reeks tot hij breder is dan het scherm
  const base = track.scrollWidth;
  const repeats = Math.max(1, Math.ceil(track.clientWidth / base));
  const set = Array.from({ length: repeats }, () => visible).flat();

  const items = [0, 1, 2].flatMap((n) =>
    set.map((p, i) => {
      const item = n === 1 && i < visible.length ? p : p.cloneNode(true);
      if (item !== p) {
        item.setAttribute("aria-hidden", "true");
      }
      if (i === 0) item.dataset.set = n;
      else delete item.dataset.set;
      return item;
    })
  );

  track.replaceChildren(...items);
  jump(track.querySelector("[data-set='1']").offsetLeft - snapOffset());
}

function keepInLoop() {
  const width = setWidth();
  const start = track.querySelector("[data-set='1']").offsetLeft - snapOffset();

  if (track.scrollLeft < start - width / 2) jump(track.scrollLeft + width);
  if (track.scrollLeft > start + width / 2) jump(track.scrollLeft - width);
}

function step(direction) {
  const position = track.scrollLeft + snapOffset();
  const items = [...track.children];

  const target = direction > 0
    ? items.find((item) => item.offsetLeft > position + 2)
    : items.reverse().find((item) => item.offsetLeft < position - 2);

  if (target) {
    track.scrollTo({ left: target.offsetLeft - snapOffset(), behavior: "smooth" });
  }
}

let scrollTimer;
track.addEventListener("scroll", () => {
  clearTimeout(scrollTimer);
  scrollTimer = setTimeout(keepInLoop, 150);
});

prevBtn.addEventListener("click", () => step(-1));
nextBtn.addEventListener("click", () => step(1));

document.addEventListener("keydown", (event) => {
  if (lightbox.open || event.target.closest("input, textarea")) return;
  if (event.key === "ArrowLeft") step(-1);
  if (event.key === "ArrowRight") step(1);
});

let resizeTimer;
window.addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(render, 200);
});


/* Slepen met de muis
   ========================================================================== */

let drag = null;

track.addEventListener("pointerdown", (event) => {
  if (event.pointerType !== "mouse") return;
  drag = { x: event.clientX, left: track.scrollLeft, moved: false };
});

window.addEventListener("pointermove", (event) => {
  if (!drag) return;

  const distance = event.clientX - drag.x;
  if (Math.abs(distance) > 5 && !drag.moved) {
    drag.moved = true;
    track.classList.add("is-dragging");
  }
  if (drag.moved) track.scrollLeft = drag.left - distance;
});

window.addEventListener("pointerup", () => {
  if (!drag) return;

  if (drag.moved) {
    track.classList.remove("is-dragging");
    step(track.scrollLeft > drag.left ? 1 : -1);
  }
  setTimeout(() => (drag = null));
});


/* Filters
   ========================================================================== */

filters.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;

  const filter = button.dataset.filter;
  activeFilter = activeFilter === filter ? null : filter;

  filters.querySelectorAll("button").forEach((b) => {
    b.setAttribute("aria-pressed", b.dataset.filter === activeFilter);
  });
  filters.classList.toggle("is-filtered", Boolean(activeFilter));

  track.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, easing: "ease-out" });
  render();
});


/* Lightbox
   ========================================================================== */

track.addEventListener("click", (event) => {
  const project = event.target.closest(".project");
  if (!project || drag?.moved) return;

  const media = lightbox.querySelector(".lightbox-media");
  media.className = `lightbox-media ${project.className}`;
  media.replaceChildren(project.querySelector(".project-media").cloneNode(true));
  lightbox.querySelector("figcaption").textContent =
    project.querySelector("figcaption").textContent;

  lightbox.showModal();
});

lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox || event.target.closest(".lightbox-close")) {
    lightbox.close();
  }
});


/* Actief menu-item
   ========================================================================== */

const navLinks = document.querySelectorAll(".site-nav a");

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((link) => {
        link.classList.toggle("is-active", link.hash === `#${entry.target.id}`);
      });
    });
  },
  { rootMargin: "-45% 0px -45% 0px" }
);

document.querySelectorAll("main section[id]").forEach((s) => observer.observe(s));


render();
