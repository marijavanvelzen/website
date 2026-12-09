/* ==========================================================================
   Marija van Velzen - main.js
   ========================================================================== */

const lightbox = document.querySelector(".lightbox");
const cursor   = document.querySelector(".cursor");

let drag = null;


/* Ontbrekende foto's: het lege vlak blijft staan
   ========================================================================== */

document.addEventListener(
  "error",
  (event) => event.target.closest?.(".project-media, .about-media") && event.target.remove(),
  true
);

document.querySelectorAll(".project-media img, .about-media img").forEach((img) => {
  if (img.complete && img.naturalWidth === 0) img.remove();
});


/* Verhouding van elke foto overnemen, zodat de hele foto te zien is
   ========================================================================== */

function applyRatio(img) {
  const project = img.closest(".project, .lightbox-media");
  if (!project || !img.naturalWidth) return;

  project.style.setProperty("--ratio", (img.naturalWidth / img.naturalHeight).toFixed(4));
}

document.addEventListener(
  "load",
  (event) => event.target.tagName === "IMG" && applyRatio(event.target),
  true
);

document.querySelectorAll(".project img").forEach((img) => {
  if (img.complete) applyRatio(img);
});


/* Projecten opbouwen uit projecten.js
   ========================================================================== */

const LABELS = {
  kalligrafie: "Kalligrafie",
  letterschilderingen: "Letterschildering",
  logos: "Logo"
};

function buildProject(project, index) {
  const item = document.createElement("li");
  item.className = "project";
  item.dataset.index = index;

  const figure = document.createElement("figure");
  const media = document.createElement("div");
  media.className = "project-media";

  const img = document.createElement("img");
  img.src = `images/${project.fotos[0]}`;
  img.alt = project.titel;
  img.loading = "lazy";
  media.append(img);

  if (project.fotos.length > 1) {
    const badge = document.createElement("span");
    badge.className = "project-badge";
    badge.textContent = `1 / ${project.fotos.length}`;
    media.append(badge);
  }

  const caption = document.createElement("figcaption");
  const title = document.createElement("span");
  title.className = "project-title";
  title.textContent = project.titel;
  const type = document.createElement("span");
  type.className = "project-type";
  type.textContent = LABELS[project.categorie] ?? "";
  caption.append(title, type);

  figure.append(media, caption);
  item.append(figure);
  return item;
}


/* Lightbox
   ========================================================================== */

let slides = [];
let slideIndex = 0;

function showSlide() {
  const { project, photo, number } = slides[slideIndex];
  const media = lightbox.querySelector(".lightbox-media");

  const frame = document.createElement("div");
  frame.className = "project-media";

  const img = new Image();
  img.src = `images/${photo}`;
  img.alt = project.titel;
  frame.append(img);
  media.replaceChildren(frame);
  if (img.complete) applyRatio(img);

  const title = document.createElement("span");
  title.className = "project-title";
  title.textContent = project.titel;

  const type = document.createElement("span");
  type.className = "project-type";
  type.textContent = project.fotos.length > 1
    ? `${number} / ${project.fotos.length}`
    : LABELS[project.categorie] ?? "";

  lightbox.querySelector("figcaption").replaceChildren(title, type);

  // Volgende foto alvast laden
  const next = slides[(slideIndex + 1) % slides.length];
  new Image().src = `images/${next.photo}`;
}

function openLightbox(projects, index) {
  slides = projects.flatMap((project) =>
    project.fotos.map((photo, i) => ({ project, photo, number: i + 1 }))
  );
  slideIndex = slides.findIndex((slide) => slide.project === projects[index]);
  showSlide();

  lightbox.querySelector(".lightbox-buttons").hidden = slides.length < 2;
  cursor.classList.remove("is-visible");
  lightbox.showModal();
}

function stepLightbox(direction) {
  slideIndex = (slideIndex + direction + slides.length) % slides.length;
  showSlide();
}

let lightboxClick = true;

lightbox.addEventListener("click", (event) => {
  const button = event.target.closest("[data-direction]");

  if (button) stepLightbox(Number(button.dataset.direction));
  else if (event.target.closest(".lightbox-close")) lightbox.close();
  else if (event.target === lightbox && lightboxClick) lightbox.close();
});

lightbox.addEventListener("keydown", (event) => {
  if (event.key === "ArrowLeft") stepLightbox(-1);
  if (event.key === "ArrowRight") stepLightbox(1);
});

// Swipen in de lightbox
let swipe = null;

lightbox.addEventListener("pointerdown", (event) => {
  if (event.target.closest("button")) return;
  swipe = { x: event.clientX, y: event.clientY };
});

lightbox.addEventListener("pointerup", (event) => {
  if (!swipe) return;

  const dx = event.clientX - swipe.x;
  const dy = event.clientY - swipe.y;
  lightboxClick = Math.abs(dx) < 10 && Math.abs(dy) < 10;

  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) stepLightbox(dx < 0 ? 1 : -1);
  swipe = null;
});


/* Raster (categoriepagina's)
   ========================================================================== */

const grid = document.querySelector(".grid");

if (grid) {
  const projects = PROJECTEN.filter((p) => p.categorie === grid.dataset.categorie);

  if (projects.length) {
    grid.replaceChildren(...projects.map(buildProject));
  } else {
    grid.innerHTML = '<li class="grid-empty">Binnenkort meer werk.</li>';
  }

  grid.addEventListener("click", (event) => {
    const item = event.target.closest(".project");
    if (item) openLightbox(projects, Number(item.dataset.index));
  });
}


/* Carrousel (homepagina)
   ========================================================================== */

const viewport = document.querySelector(".carousel-viewport");

if (viewport) {
  const track = viewport.querySelector(".carousel-track");

  const homeProjects = PROJECTEN.filter((p) => p.opHome);
  const projects = homeProjects.map(buildProject);

  let items = [];
  let setLength = 0;
  let index = 0;
  let offset = 0;

  const setOffset = (value, animate = true) => {
    offset = value;
    track.classList.toggle("is-jumping", !animate);
    track.style.transform = `translateX(${offset}px)`;

    if (!animate) {
      track.offsetWidth;
      track.classList.remove("is-jumping");
    }
  };

  const update = (animate = true) => {
    setOffset(-items[index].offsetLeft, animate);
  };

  const render = (start = 0) => {
    // Herhaal de reeks tot hij breder is dan het scherm, zodat hij rond kan lopen
    track.replaceChildren(...projects);
    const repeats = Math.max(1, Math.ceil(viewport.clientWidth / track.scrollWidth));
    const set = Array.from({ length: repeats }, () => projects).flat();

    items = [0, 1, 2].flatMap((copy) =>
      set.map((project, i) => {
        if (copy === 1 && i < projects.length) return project;

        const clone = project.cloneNode(true);
        clone.setAttribute("aria-hidden", "true");
        return clone;
      })
    );

    track.replaceChildren(...items);
    setLength = set.length;
    index = setLength + start;
    update(false);
  };

  const normalize = () => {
    if (index < setLength) index += setLength;
    else if (index >= setLength * 2) index -= setLength;
    else return;

    update(false);
  };

  const go = (direction) => {
    if (index + direction < 0 || index + direction >= items.length) normalize();
    index += direction;
    update();
  };

  let loadTimer;
  track.addEventListener(
    "load",
    () => {
      clearTimeout(loadTimer);
      loadTimer = setTimeout(() => {
        if (!drag) render(index % projects.length);
      }, 100);
    },
    true
  );

  track.addEventListener("transitionend", (event) => {
    if (event.target === track) normalize();
  });

  document.querySelectorAll(".carousel-buttons .arrow-button").forEach((button) => {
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
    resizeTimer = setTimeout(() => render(index % projects.length), 200);
  });

  // Slepen en swipen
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

  // Klik opent het project groot
  viewport.addEventListener("click", (event) => {
    const project = event.target.closest(".project");
    if (!project || Math.abs(drag?.distance ?? 0) > 5) return;

    openLightbox(homeProjects, Number(project.dataset.index));
  });

  render();
}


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


/* E-mailadres kopiëren
   ========================================================================== */

document.querySelectorAll(".copy-button").forEach((button) => {
  button.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(button.dataset.copy);
      button.textContent = "Gekopieerd";
      button.classList.add("is-copied");

      setTimeout(() => {
        button.textContent = "Kopieer";
        button.classList.remove("is-copied");
      }, 2000);
    } catch {
      window.location.href = `mailto:${button.dataset.copy}`;
    }
  });
});
