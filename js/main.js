/* ==========================================================================
   Marija van Velzen - main.js
   ========================================================================== */

const viewport = document.querySelector(".carousel-viewport");
const track    = document.querySelector(".carousel-track");
const current  = document.querySelector(".carousel-current");
const total    = document.querySelector(".carousel-total");
const progress = document.querySelector(".carousel-progress span");
const filters  = document.querySelector(".filters");
const lightbox = document.querySelector(".lightbox");
const cursor   = document.querySelector(".cursor");

const projects = [...track.children];

let visible = projects;
let items = [];
let setLength = 0;
let index = 0;
let offset = 0;
let activeFilter = null;


/* Ontbrekende foto's: het lege vlak blijft staan
   ========================================================================== */

document.addEventListener(
  "error",
  (event) => event.target.closest?.(".project-media") && event.target.remove(),
  true
);


/* Carrousel
   ========================================================================== */

const pad = (number) => String(number).padStart(2, "0");

function setOffset(value, animate = true) {
  offset = value;
  track.classList.toggle("is-jumping", !animate);
  track.style.transform = `translateX(${offset}px)`;

  if (!animate) {
    track.offsetWidth;
    track.classList.remove("is-jumping");
  }
}

function update(animate = true) {
  setOffset(-items[index].offsetLeft, animate);

  const position = (index % visible.length) + 1;
  current.textContent = pad(position);
  total.textContent = `/ ${pad(visible.length)}`;
  progress.style.width = `${(position / visible.length) * 100}%`;
}

function render(start = 0) {
  visible = projects.filter(
    (project) => !activeFilter || project.dataset.category === activeFilter
  );

  // Herhaal de reeks tot hij breder is dan het scherm, zodat hij rond kan lopen
  track.replaceChildren(...visible);
  const repeats = Math.max(1, Math.ceil(viewport.clientWidth / track.scrollWidth));
  const set = Array.from({ length: repeats }, () => visible).flat();

  items = [0, 1, 2].flatMap((copy) =>
    set.map((project, i) => {
      if (copy === 1 && i < visible.length) return project;

      const clone = project.cloneNode(true);
      clone.setAttribute("aria-hidden", "true");
      return clone;
    })
  );

  track.replaceChildren(...items);
  setLength = set.length;
  index = setLength + start;
  update(false);
}

function normalize() {
  if (index < setLength) index += setLength;
  else if (index >= setLength * 2) index -= setLength;
  else return;

  update(false);
}

function go(direction) {
  if (index + direction < 0 || index + direction >= items.length) normalize();
  index += direction;
  update();
}

track.addEventListener("transitionend", (event) => {
  if (event.target === track) normalize();
});

document.querySelectorAll(".carousel-button").forEach((button) => {
  button.addEventListener("click", () => go(Number(button.dataset.direction)));
});

document.addEventListener("keydown", (event) => {
  if (lightbox.open) return;
  if (event.key === "ArrowLeft") go(-1);
  if (event.key === "ArrowRight") go(1);
});

let resizeTimer;
window.addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => render(index % visible.length), 200);
});


/* Slepen en swipen
   ========================================================================== */

let drag = null;

viewport.addEventListener("pointerdown", (event) => {
  if (event.button !== 0) return;
  normalize();
  drag = { x: event.clientX, start: offset, distance: 0 };
  track.classList.add("is-dragging");
});

window.addEventListener("pointermove", (event) => {
  if (!drag) return;

  drag.distance = event.clientX - drag.x;
  setOffset(drag.start + drag.distance, false);
});

window.addEventListener("pointerup", () => {
  if (!drag) return;
  track.classList.remove("is-dragging");

  if (Math.abs(drag.distance) > 40) {
    // Spring naar het project dat het dichtst bij de linkerkant staat
    const nearest = items.reduce((best, item, i) =>
      Math.abs(item.offsetLeft + offset) < Math.abs(items[best].offsetLeft + offset) ? i : best
    , index);

    const direction = drag.distance < 0 ? 1 : -1;
    index = nearest === index ? index + direction : nearest;
  }

  update();
  setTimeout(() => (drag = null));
});

window.addEventListener("pointercancel", () => {
  if (!drag) return;
  track.classList.remove("is-dragging");
  update();
  drag = null;
});


/* Cursor
   ========================================================================== */

window.addEventListener("pointermove", (event) => {
  if (event.pointerType !== "mouse") return;

  cursor.style.translate = `${event.clientX}px ${event.clientY}px`;
  cursor.classList.toggle(
    "is-visible",
    Boolean(event.target.closest(".project")) && !drag?.distance
  );
});

document.addEventListener("pointerleave", () => cursor.classList.remove("is-visible"));


/* Filters
   ========================================================================== */

filters.querySelectorAll("button").forEach((button) => {
  const count = projects.filter((p) => p.dataset.category === button.dataset.filter).length;
  button.insertAdjacentHTML("beforeend", `<sup>${count}</sup>`);
});

filters.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;

  const filter = button.dataset.filter;
  activeFilter = activeFilter === filter ? null : filter;

  filters.querySelectorAll("button").forEach((b) => {
    b.setAttribute("aria-pressed", b.dataset.filter === activeFilter);
  });
  filters.classList.toggle("is-filtered", Boolean(activeFilter));

  track.animate(
    [{ opacity: 0, translate: "40px 0" }, { opacity: 1, translate: "0 0" }],
    { duration: 600, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
  );
  render();
});


/* Lightbox
   ========================================================================== */

viewport.addEventListener("click", (event) => {
  const project = event.target.closest(".project");
  if (!project || Math.abs(drag?.distance ?? 0) > 5) return;

  const media = lightbox.querySelector(".lightbox-media");
  media.className = `lightbox-media ${project.className}`;
  media.replaceChildren(project.querySelector(".project-media").cloneNode(true));

  lightbox.querySelector("figcaption").replaceChildren(
    ...[...project.querySelector("figcaption").children].map((el) => el.cloneNode(true))
  );

  cursor.classList.remove("is-visible");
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

document.querySelectorAll("main section[id]").forEach((section) => observer.observe(section));


render();
