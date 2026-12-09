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


/* Lightbox
   ========================================================================== */

let gallery = [];
let galleryIndex = 0;

function showProject() {
  const project = gallery[galleryIndex];
  const media = lightbox.querySelector(".lightbox-media");

  media.className = `lightbox-media ${project.className}`;
  media.replaceChildren(project.querySelector(".project-media").cloneNode(true));

  lightbox.querySelector("figcaption").replaceChildren(
    ...[...project.querySelector("figcaption").children].map((el) => el.cloneNode(true))
  );
}

function openLightbox(projects, index) {
  gallery = projects;
  galleryIndex = index;
  showProject();

  lightbox.querySelector(".lightbox-buttons").hidden = gallery.length < 2;
  cursor.classList.remove("is-visible");
  lightbox.showModal();
}

function stepLightbox(direction) {
  galleryIndex = (galleryIndex + direction + gallery.length) % gallery.length;
  showProject();
}

lightbox.addEventListener("click", (event) => {
  const button = event.target.closest("[data-direction]");

  if (button) stepLightbox(Number(button.dataset.direction));
  else if (event.target === lightbox || event.target.closest(".lightbox-close")) lightbox.close();
});

lightbox.addEventListener("keydown", (event) => {
  if (event.key === "ArrowLeft") stepLightbox(-1);
  if (event.key === "ArrowRight") stepLightbox(1);
});


/* Raster (categoriepagina's)
   ========================================================================== */

const grid = document.querySelector(".grid");

if (grid) {
  const projects = [...grid.querySelectorAll(".project")];

  grid.addEventListener("click", (event) => {
    const project = event.target.closest(".project");
    if (project) openLightbox(projects, projects.indexOf(project));
  });
}


/* Carrousel (homepagina)
   ========================================================================== */

const viewport = document.querySelector(".carousel-viewport");

if (viewport) {
  const track    = viewport.querySelector(".carousel-track");
  const current  = document.querySelector(".carousel-current");
  const total    = document.querySelector(".carousel-total");
  const progress = document.querySelector(".carousel-progress span");

  const projects = [...track.children];
  projects.forEach((project, i) => (project.dataset.index = i));

  let items = [];
  let setLength = 0;
  let index = 0;
  let offset = 0;

  const pad = (number) => String(number).padStart(2, "0");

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

    const position = (index % projects.length) + 1;
    current.textContent = pad(position);
    total.textContent = `/ ${pad(projects.length)}`;
    progress.style.width = `${(position / projects.length) * 100}%`;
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

    openLightbox(projects, Number(project.dataset.index));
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
