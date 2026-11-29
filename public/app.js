(() => {
  "use strict";

  const SECTIONS = ["inicio", "nosotros", "mision-vision", "organigrama"];
  const TITLES = {
    "inicio": "Little Beauty · Maquillaje infantil",
    "nosotros": "Nosotros · Little Beauty",
    "mision-vision": "Misión y Visión · Little Beauty",
    "organigrama": "Organigrama · Little Beauty",
  };
  const panels = Object.fromEntries(SECTIONS.map((id) => [id, document.getElementById(id)]));
  const navLinks = document.querySelectorAll("[data-go]");
  const blob = document.querySelector(".nav-blob");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Retraso escalonado para cada elemento que se revela
  Object.values(panels).forEach((panel) => {
    panel.querySelectorAll(".rv").forEach((el, i) => el.style.setProperty("--d", i));
  });

  let current = null;
  let lock = false;

  function moveBlob() {
    const active = document.querySelector(".nav a.active");
    if (!active || !blob) return;
    blob.style.width = active.offsetWidth + "px";
    blob.style.transform = `translateX(${active.offsetLeft}px)`;
  }

  function show(id, { push = true } = {}) {
    if (!panels[id]) id = "inicio";
    if (id === current) return;
    const prev = current;
    const dir = prev ? (SECTIONS.indexOf(id) > SECTIONS.indexOf(prev) ? 1 : -1) : 1;

    document.documentElement.style.setProperty("--dir", dir);
    if (prev) {
      const old = panels[prev];
      old.style.setProperty("--dir", dir);
      old.classList.add("is-leaving");
      old.classList.remove("is-active");
      old.setAttribute("aria-hidden", "true");
      old.inert = true;
      setTimeout(() => old.classList.remove("is-leaving"), 800);
    }
    const next = panels[id];
    next.style.setProperty("--dir", dir);
    next.classList.remove("is-leaving");
    next.scrollTop = 0;
    next.inert = false;
    next.removeAttribute("aria-hidden");
    // Forzar reflujo para reiniciar las animaciones de entrada
    void next.offsetWidth;
    next.classList.add("is-active");

    navLinks.forEach((a) => {
      const on = a.dataset.go === id;
      a.classList.toggle("active", on);
      if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    moveBlob();
    document.title = TITLES[id];
    if (push && location.hash !== "#" + id) history.pushState(null, "", "#" + id);
    current = id;
  }

  function step(delta) {
    if (lock) return;
    const idx = SECTIONS.indexOf(current) + delta;
    if (idx < 0 || idx >= SECTIONS.length) return;
    lock = true;
    show(SECTIONS[idx]);
    setTimeout(() => (lock = false), 900);
  }

  // Inicializar: todos ocultos excepto el actual
  Object.values(panels).forEach((p) => { p.inert = true; p.setAttribute("aria-hidden", "true"); });
  show(location.hash.slice(1), { push: false });
  if (!location.hash) history.replaceState(null, "", "#inicio");

  // Enlaces internos
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute("href").slice(1);
    if (panels[id]) { e.preventDefault(); show(id); }
  });
  window.addEventListener("popstate", () => show(location.hash.slice(1), { push: false }));
  window.addEventListener("resize", moveBlob);
  document.fonts && document.fonts.ready.then(moveBlob);

  // ¿Puede el panel desplazarse en esa dirección? (solo pasa en pantallas pequeñas)
  function canScroll(panel, delta) {
    if (panel.scrollHeight <= panel.clientHeight + 2) return false;
    return delta > 0
      ? panel.scrollTop + panel.clientHeight < panel.scrollHeight - 2
      : panel.scrollTop > 2;
  }

  // Rueda del ratón / trackpad → siguiente o anterior sección
  let wheelAcc = 0, wheelTimer;
  window.addEventListener("wheel", (e) => {
    if (document.querySelector("dialog[open]")) return;
    const panel = panels[current];
    if (canScroll(panel, e.deltaY)) return;
    wheelAcc += e.deltaY;
    clearTimeout(wheelTimer);
    wheelTimer = setTimeout(() => (wheelAcc = 0), 180);
    if (Math.abs(wheelAcc) > 60) { step(wheelAcc > 0 ? 1 : -1); wheelAcc = 0; }
  }, { passive: true });

  // Teclado
  window.addEventListener("keydown", (e) => {
    if (document.querySelector("dialog[open]")) return;
    if (["ArrowDown", "PageDown", "ArrowRight"].includes(e.key)) { e.preventDefault(); step(1); }
    if (["ArrowUp", "PageUp", "ArrowLeft"].includes(e.key)) { e.preventDefault(); step(-1); }
    if (e.key === "Home") show(SECTIONS[0]);
    if (e.key === "End") show(SECTIONS[SECTIONS.length - 1]);
  });

  // Deslizar en pantallas táctiles (horizontal: siempre; vertical: solo en los bordes del panel)
  let tx = 0, ty = 0, startTop = 0, startBottom = false;
  window.addEventListener("touchstart", (e) => {
    const t = e.touches[0]; tx = t.clientX; ty = t.clientY;
    const p = panels[current];
    startTop = p.scrollTop <= 2;
    startBottom = p.scrollTop + p.clientHeight >= p.scrollHeight - 2;
  }, { passive: true });
  window.addEventListener("touchend", (e) => {
    if (document.querySelector("dialog[open]")) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - tx, dy = t.clientY - ty;
    if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.4) step(dx < 0 ? 1 : -1);
    else if (Math.abs(dy) > 90 && Math.abs(dy) > Math.abs(dx) * 1.4) {
      if (dy < 0 && startBottom) step(1);
      if (dy > 0 && startTop) step(-1);
    }
  }, { passive: true });

  // ---------- Fichas del organigrama ----------
  const PEOPLE = {
    "allison": {
      name: "Allison Toro Cota", role: "Directora General", level: "Dirección",
      desc: "Encabeza Little Beauty: define el rumbo de la empresa, coordina a todas las áreas y vela por que cada decisión cumpla nuestra misión.",
      reports: "Coordina a: Subdirección y todas las direcciones",
    },
    "yalitza": {
      name: "Yalitza Mariat Hernández Leyva", role: "Subdirectora", level: "Dirección",
      desc: "Apoya a la Dirección General, da seguimiento a los proyectos y enlaza el trabajo diario de todas las direcciones.",
      reports: "Reporta a: Directora General",
    },
    "camila-isabel": {
      name: "Camila Isabel González Acuña", role: "Directora de Marketing", level: "Direcciones de área",
      desc: "Da vida a la imagen de la marca y comunica a niñas y familias todo lo que hace especial a Little Beauty.",
      reports: "Reporta a: Subdirectora",
    },
    "dannia": {
      name: "Dannia Michelle González González", role: "Directora de Ventas", level: "Direcciones de área",
      desc: "Construye la relación con clientes y aliados, y acerca nuestros productos a más familias.",
      reports: "Reporta a: Subdirectora",
    },
    "anayli": {
      name: "Anayli Maldonado Borrayo", role: "Directora de Operaciones", level: "Direcciones de área",
      desc: "Organiza los procesos de la empresa para que todo funcione en orden, a tiempo y con calidad.",
      reports: "Reporta a: Subdirectora · Coordina a: Jefa de Producción",
    },
    "camila": {
      name: "Camila Ramos Ramos", role: "Jefa de Producción", level: "Jefatura",
      desc: "Cuida la elaboración de cada producto para que sea colorido, divertido y seguro para las niñas.",
      reports: "Reporta a: Directora de Operaciones",
    },
    "jade": {
      name: "Jade Rubi Arce Castellanos", role: "Directora de Finanzas", level: "Direcciones de área",
      desc: "Administra los recursos de la empresa y planea su crecimiento de forma responsable.",
      reports: "Reporta a: Subdirectora",
    },
    "karla": {
      name: "Karla Michelle Serrano Neri", role: "Directora de Recursos Humanos", level: "Direcciones de área",
      desc: "Cuida al equipo: impulsa un buen ambiente de trabajo, la colaboración y el crecimiento de cada integrante.",
      reports: "Reporta a: Subdirectora",
    },
  };

  const dlg = document.querySelector(".profile");
  const pfImg = dlg.querySelector(".pf-photo img");
  let lastNode = null;

  document.querySelectorAll(".node").forEach((btn) => {
    btn.addEventListener("click", () => {
      const p = PEOPLE[btn.dataset.person];
      if (!p) return;
      lastNode = btn;
      pfImg.src = `img/equipo/${btn.dataset.person}.jpg`;
      pfImg.alt = `Fotografía de ${p.name}`;
      dlg.querySelector(".pf-level").textContent = p.level;
      dlg.querySelector("#pf-name").textContent = p.name;
      dlg.querySelector(".pf-role").textContent = p.role;
      dlg.querySelector(".pf-desc").textContent = p.desc;
      dlg.querySelector(".pf-reports").textContent = p.reports;
      dlg.showModal();
    });
  });
  dlg.querySelector(".pf-close").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener("close", () => lastNode && lastNode.focus());

  // ---------- Destellos de estrellas al hacer clic ----------
  if (!reduceMotion) {
    const COLORS = ["#fc67c3", "#ffa07a", "#ffc2e6", "#ffd49a"];
    document.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      for (let i = 0; i < 7; i++) {
        const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        s.setAttribute("viewBox", "0 0 24 24");
        s.setAttribute("class", "spark");
        s.innerHTML = '<use href="#star"/>';
        const ang = (Math.PI * 2 * i) / 7 + Math.random() * .5;
        const dist = 30 + Math.random() * 30;
        s.style.left = e.clientX + "px";
        s.style.top = e.clientY + "px";
        s.style.color = COLORS[i % COLORS.length];
        s.style.setProperty("--x", Math.cos(ang) * dist + "px");
        s.style.setProperty("--y", Math.sin(ang) * dist + "px");
        const size = 10 + Math.random() * 10;
        s.style.width = s.style.height = size + "px";
        document.body.appendChild(s);
        s.addEventListener("animationend", () => s.remove());
      }
    });
  }
})();
