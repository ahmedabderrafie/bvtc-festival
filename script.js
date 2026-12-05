/* =========================================================
   Buena Vista Tanger Festival — Entre Deux Rives
   Vanilla JS: data rendering + interactions + animations
   ========================================================= */
(() => {
  "use strict";

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  // Morocco is UTC+1 in June.
  const FESTIVAL_START = new Date("2027-06-19T16:00:00+01:00");
  const EARLY_BIRD_END = new Date("2027-04-01T00:00:00+01:00");
  const DAY_DATES = { d1: "2027-06-19", d2: "2027-06-20" };

  const commons = (file, w = 900) =>
    `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(file)}?width=${w}`;
  const commonsPage = (file) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replace(/ /g, "_"))}`;

  /* ---------------- Data ---------------- */
  const ARTISTS = [
    { name: "Souad Massi", day: "d1", origin: "Algérie", style: "Folk, chaâbi & chanson", file: "Souad_Massi_TFF_01.JPG", headliner: true },
    { name: "Vicente Amigo", day: "d2", origin: "Andalousie", style: "Guitare flamenca", headliner: true,
      img: "https://live.staticflickr.com/2446/4001944182_f245d9b6ce_c.jpg", pos: "center 30%",
      credit: "© flamenco.cat · CC BY-NC", creditUrl: "https://www.flickr.com/photos/zinuzanu/4001944182/" },
    { name: "Hindi Zahra", day: "d1", origin: "Maroc", style: "Folk, blues & amazigh", file: "Hindi-Zahra_2010.jpg" },
    { name: "Hamid El Kasri", day: "d1", origin: "Nord du Maroc", style: "Maâlem gnaoua", file: "Hamid_el_Kasri.jpg" },
    { name: "Oum", day: "d1", origin: "Maroc", style: "Soul saharienne", file: "Oum_01_(fcm).jpg" },
    { name: "El Dey", day: "d2", origin: "Algérie", style: "Chaâbi fusion", file: "El Dey 2.jpg" },
    { name: "Dhafer Youssef", day: "d2", origin: "Tunisie", style: "Oud & jazz oriental", file: "Dhafer_Youssef,_Tunisia,_2023.jpg" },
    { name: "Majid Bekkas", day: "d2", origin: "Maroc", style: "Afro-gnaoua blues", file: "Majid_Bekkas.jpg" },
    { name: "Buena Vista Tanger Club Band", day: "both", origin: "Tanger", style: "Son cubano, salsa & jam", file: null },
  ];

  const STAGES = { main: "Scène du Détroit", terrace: "Terrasse Hercule", site: "Tout le site", beach: "Plage" };

  // Official logos from Wikimedia Commons; entries without `file` render as a wordmark tile.
  const PARTNERS = [
    { name: "Ministère de la Jeunesse, de la Culture et de la Communication", short: "Ministère de la Culture", group: "inst", file: "Coat of arms of Morocco.svg" },
    { name: "Région Tanger-Tétouan-Al Hoceïma", short: "Région TTA", sub: "Tanger · Tétouan · Al Hoceïma", group: "inst" },
    { name: "Commune de Tanger", short: "Ville de Tanger", sub: "Commune urbaine", group: "inst" },
    { name: "Conseil Régional du Tourisme Tanger", short: "CRT Tanger", sub: "Conseil Régional du Tourisme", group: "inst" },
    { name: "Institut français du Maroc", group: "cult", file: "IF Logo Sans Bleu RVB.svg" },
    { name: "Instituto Cervantes", group: "cult", file: "Logotipo del Instituto Cervantes.svg" },
    { name: "Junta de Andalucía", group: "cult", file: "Logotipo de la Junta de Andalucía 2020.svg" },
    { name: "Cinémathèque de Tanger", short: "Cinémathèque", sub: "de Tanger · Cinéma Rif", group: "cult" },
    { name: "Médi1", group: "media", file: "Medi 1 TV logo.png" },
    { name: "2M", group: "media", file: "2M TV logo.svg" },
    { name: "Hit Radio", group: "media", file: "HITRADIOMAROC.png" },
    { name: "Le360", group: "media", file: "Le360-actu-maroc.svg" },
    { name: "TelQuel", short: "TelQuel", sub: "Magazine", group: "media" },
    { name: "Royal Air Maroc", group: "priv", file: "Logo Royal Air Maroc.svg" },
    { name: "Maroc Telecom", group: "priv", file: "Maroc Telecom logo.png" },
    { name: "ONCF · Al Boraq", short: "ONCF", sub: "Al Boraq · Train à grande vitesse", group: "priv" },
    { name: "Ferries Tarifa – Tanger", short: "Ferries", sub: "Tarifa ⇄ Tanger Ville", group: "priv" },
    { name: "Hôtels & riads de Tanger", short: "Hôtels & Riads", sub: "de Tanger", group: "priv" },
  ];
  const PARTNER_GROUPS = { inst: "Institutionnel", cult: "Culturel", media: "Média", priv: "Mobilité & privé" };

  const PROGRAM = {
    d1: [
      { t: "16:00", end: "16:30", title: "Ouverture des portes & Souk créatif", desc: "Artisans de la médina, vinyles, saveurs des deux rives.", stage: "site" },
      { t: "16:30", end: "17:30", title: "Atelier qraqeb & rythmes gnaoua", desc: "Initiation ouverte à tous, petits et grands.", stage: "terrace" },
      { t: "17:30", end: "18:45", title: "Open Mic du Détroit · Session 1", desc: "10 talents sélectionnés lors des auditions.", stage: "terrace" },
      { t: "18:45", end: "19:45", title: "Oum", desc: "Sunset session — soul saharienne face au détroit.", stage: "main" },
      { t: "20:00", end: "21:00", title: "Hamid El Kasri", desc: "Gnaoua du Nord, transe et fusion.", stage: "main" },
      { t: "21:15", end: "22:30", title: "Hindi Zahra", desc: "Folk, blues et chants amazighs.", stage: "main" },
      { t: "22:45", end: "00:15", title: "Souad Massi", desc: "Tête d’affiche — la voix des deux rives.", stage: "main", hl: true },
      { t: "00:15", end: "01:30", title: "Buena Vista Tanger Club Band", desc: "Noche cubana & jam session ouverte.", stage: "terrace" },
    ],
    d2: [
      { t: "11:00", end: "13:00", title: "Plage propre & brunch méditerranéen", desc: "Action éco-citoyenne suivie d’un brunch partagé.", stage: "beach" },
      { t: "16:00", end: "16:30", title: "Ouverture des portes", desc: "Souk créatif & exposition « Le détroit en musique ».", stage: "site" },
      { t: "16:30", end: "17:30", title: "Table ronde « Tanger, ville-monde »", desc: "De Paul Bowles à aujourd’hui : la ville qui inspire.", stage: "terrace" },
      { t: "17:30", end: "18:45", title: "Open Mic · Finale & Prix du Détroit", desc: "Le public et le jury désignent le lauréat 2027.", stage: "terrace" },
      { t: "18:45", end: "19:45", title: "Majid Bekkas", desc: "Afro-gnaoua blues au coucher du soleil.", stage: "main" },
      { t: "20:00", end: "21:00", title: "El Dey", desc: "Chaâbi algérois revisité, énergie festive.", stage: "main" },
      { t: "21:15", end: "22:30", title: "Dhafer Youssef", desc: "Oud, voix et jazz oriental.", stage: "main" },
      { t: "22:45", end: "00:15", title: "Vicente Amigo", desc: "Tête d’affiche — le flamenco de Cordoue face à Tanger.", stage: "main", hl: true },
      { t: "00:15", end: "01:30", title: "Grande Jam des Deux Rives", desc: "Buena Vista Band & artistes invités — final collectif.", stage: "main" },
    ],
  };

  const TICKETS = [
    { id: "j1", name: "Pass Samedi", sub: "19 juin · Rive Sud", early: 350, price: 450, perks: ["Accès aux 2 scènes", "Open Mic & ateliers", "Navette gratuite"] },
    { id: "j2", name: "Pass Dimanche", sub: "20 juin · Rive Nord", early: 350, price: 450, perks: ["Accès aux 2 scènes", "Finale Open Mic & table ronde", "Navette gratuite"] },
    { id: "2j", name: "Pass 2 Jours", sub: "19 & 20 juin", early: 600, price: 800, featured: true, ribbon: "Le plus populaire", perks: ["Tous les concerts", "Gobelet collector", "Accès prioritaire", "After au Buena Vista Club"] },
    { id: "vip", name: "Pass VIP Capri", sub: "19 & 20 juin · places limitées", early: 1500, price: 1800, vip: true, ribbon: "VIP", perks: ["Transat réservé au bord de la piscine", "Dîner méditerranéen inclus", "Lounge & rencontre artistes", "Navette privée"] },
  ];

  const EVENTS = {
    "2027-05-01": { type: "mic", title: "Ouverture des inscriptions Open Mic", desc: "Candidatures en ligne jusqu’au 30 mai.", link: "#openmic" },
    "2027-05-30": { type: "mic", title: "Clôture des inscriptions Open Mic", desc: "Dernier jour pour envoyer votre candidature.", link: "#openmic" },
    "2027-06-05": { type: "club", title: "Auditions Open Mic", desc: "Au Buena Vista Tanger Club, médina — dès 15h, entrée libre." },
    "2027-06-12": { type: "club", title: "Soirée de lancement", desc: "Annonce des lauréats open mic & concert surprise au Buena Vista Tanger Club." },
    "2027-06-19": { type: "fest", title: "Jour 1 · Rive Sud — Les racines", desc: "Souad Massi, Hindi Zahra, Hamid El Kasri, Oum… Petit Capri, dès 16h.", day: "d1" },
    "2027-06-20": { type: "fest", title: "Jour 2 · Rive Nord — L’Andalousie", desc: "Vicente Amigo, Dhafer Youssef, El Dey, Majid Bekkas… Petit Capri, dès 11h.", day: "d2" },
    "2027-06-21": { type: "club", title: "Fête de la Musique · After", desc: "Soirée gratuite de clôture au Buena Vista Tanger Club." },
  };

  /* ---------------- Utilities ---------------- */
  const toast = (() => {
    const el = $("#toast");
    let timer;
    return (msg) => {
      el.textContent = msg;
      el.classList.add("is-visible");
      clearTimeout(timer);
      timer = setTimeout(() => el.classList.remove("is-visible"), 3800);
    };
  })();
  const fmtMAD = (n) => `${n.toLocaleString("fr-FR")} MAD`;
  const escapeHTML = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------------- Reveal on scroll ---------------- */
  const revealIO = new IntersectionObserver(
    (entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("is-in"); revealIO.unobserve(e.target); }
    }),
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );
  const observeReveals = (root = document) => {
    $$(".reveal:not(.is-in)", root).forEach((el) => {
      // Stagger siblings for a cascading effect.
      const siblings = [...el.parentElement.children].filter((c) => c.classList.contains("reveal"));
      el.style.setProperty("--d", `${Math.min(siblings.indexOf(el), 6) * 0.08}s`);
      revealIO.observe(el);
    });
  };

  /* ---------------- Split hero title ---------------- */
  const splitTitle = () => {
    let i = 0;
    $$("[data-split]").forEach((el) => {
      const text = el.textContent;
      el.textContent = "";
      el.setAttribute("aria-label", text);
      [...text].forEach((ch) => {
        const span = document.createElement("span");
        span.className = "char";
        span.setAttribute("aria-hidden", "true");
        span.textContent = ch === " " ? "\u00A0" : ch;
        span.style.transitionDelay = `${0.2 + i++ * 0.05}s`;
        el.appendChild(span);
      });
      requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add("is-in")));
    });
  };

  /* ---------------- Countdown ---------------- */
  const startCountdown = () => {
    const els = { days: $('[data-cd="days"]'), hours: $('[data-cd="hours"]'), minutes: $('[data-cd="minutes"]'), seconds: $('[data-cd="seconds"]') };
    const tick = () => {
      let diff = Math.max(0, FESTIVAL_START - Date.now());
      const d = Math.floor(diff / 864e5); diff -= d * 864e5;
      const h = Math.floor(diff / 36e5); diff -= h * 36e5;
      const m = Math.floor(diff / 6e4); diff -= m * 6e4;
      const s = Math.floor(diff / 1e3);
      els.days.textContent = String(d).padStart(3, "0");
      els.hours.textContent = String(h).padStart(2, "0");
      els.minutes.textContent = String(m).padStart(2, "0");
      els.seconds.textContent = String(s).padStart(2, "0");
    };
    tick();
    setInterval(tick, 1000);
  };

  /* ---------------- Hero waves (canvas) ---------------- */
  const startWaves = () => {
    const canvas = $(".waves");
    const ctx = canvas.getContext("2d");
    const layers = [
      { amp: 16, len: 0.007, speed: 0.6, y: 0.42, color: "rgba(242,177,52,0.55)" },
      { amp: 18, len: 0.006, speed: -0.45, y: 0.55, color: "rgba(15,123,131,0.55)" },
      { amp: 12, len: 0.011, speed: 0.8, y: 0.7, color: "rgba(45,75,196,0.75)" },
      { amp: 8, len: 0.014, speed: -0.9, y: 0.84, color: "#2d4bc4" },
    ];
    let w, h, t = 0, running = true;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      layers.forEach((l) => {
        ctx.beginPath();
        ctx.moveTo(0, h);
        for (let x = 0; x <= w; x += 8) {
          const y = h * l.y + Math.sin(x * l.len + t * l.speed) * l.amp + Math.sin(x * l.len * 2.3 + t * l.speed * 0.7) * l.amp * 0.35;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(w, h);
        ctx.closePath();
        ctx.fillStyle = l.color;
        ctx.fill();
      });
    };
    const loop = () => {
      if (!running) return;
      t += 0.02;
      draw();
      requestAnimationFrame(loop);
    };
    resize();
    window.addEventListener("resize", resize);
    if (reduceMotion) { draw(); return; }
    new IntersectionObserver(([e]) => {
      const was = running;
      running = e.isIntersecting;
      if (running && !was) loop();
    }).observe(canvas);
    loop();
  };

  /* ---------------- Scroll-driven effects ---------------- */
  const initScroll = () => {
    const bar = $(".scroll-progress");
    const topbar = $(".topbar");
    const parallax = $$("[data-parallax]");
    const mobileCta = $(".mobile-cta");
    const tickets = $("#billetterie");
    let ticking = false;
    const update = () => {
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
      topbar.classList.toggle("is-scrolled", y > 30);
      if (!reduceMotion && y < innerHeight * 1.3) parallax.forEach((el) => (el.style.translate = `0 ${y * +el.dataset.parallax}px`));
      // Sticky phone CTA: after the hero, hidden while the ticket section is on screen.
      const tr = tickets.getBoundingClientRect();
      mobileCta.classList.toggle("is-visible", y > innerHeight * 0.8 && !(tr.top < innerHeight && tr.bottom > 0));
      ticking = false;
    };
    window.addEventListener("scroll", () => {
      if (!ticking) { requestAnimationFrame(update); ticking = true; }
    }, { passive: true });
    update();

    // Active link highlighting
    const links = $$(".menu a");
    const map = new Map(links.map((a) => [a.getAttribute("href").slice(1), a]));
    const navIO = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        links.forEach((l) => l.classList.toggle("is-active", l === map.get(e.target.id)));
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    $$("main section[id]").forEach((s) => navIO.observe(s));
  };

  /* ---------------- Mobile menu ---------------- */
  const initMenu = () => {
    const burger = $(".burger");
    const menu = $("#menu");
    const close = () => { menu.classList.remove("is-open"); burger.setAttribute("aria-expanded", "false"); };
    burger.addEventListener("click", () => {
      const open = menu.classList.toggle("is-open");
      burger.setAttribute("aria-expanded", String(open));
    });
    $$("a", menu).forEach((a) => a.addEventListener("click", close));
    document.addEventListener("keydown", (e) => e.key === "Escape" && close());
  };

  /* ---------------- Counters ---------------- */
  const initCounters = () => {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        const el = e.target;
        const target = +el.dataset.count;
        const suffix = el.dataset.suffix || "";
        const dur = reduceMotion ? 0 : 1600;
        const t0 = performance.now();
        const step = (now) => {
          const p = dur ? Math.min(1, (now - t0) / dur) : 1;
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = Math.round(target * eased) + suffix;
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });
    }, { threshold: 0.6 });
    $$("[data-count]").forEach((el) => io.observe(el));
  };

  /* ---------------- Pointer effects: tilt, magnetic, glow ---------------- */
  const addTilt = (el, max = 8) => {
    if (!finePointer || reduceMotion) return;
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(900px) rotateX(${-y * max}deg) rotateY(${x * max}deg) translateY(-4px)`;
    });
    el.addEventListener("pointerleave", () => (el.style.transform = ""));
  };
  const initPointer = () => {
    if (!finePointer || reduceMotion) return;
    $$(".tilt").forEach((el) => addTilt(el));
    $$(".magnetic").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.22}px, ${(e.clientY - r.top - r.height / 2) * 0.3}px)`;
      });
      el.addEventListener("pointerleave", () => (el.style.transform = ""));
    });
  };

  /* ---------------- Line-up poster ---------------- */
  const renderPoster = () => {
    const col = (day, label, sub) => {
      const list = ARTISTS.filter((a) => a.day === day);
      const head = list.find((a) => a.headliner);
      const rest = list.filter((a) => !a.headliner).map((a) => escapeHTML(a.name)).join("<i>✦</i>");
      return `<div class="poster-day"><small>${label}</small><div class="poster-head">${escapeHTML(head.name)}</div><div class="poster-list">${rest}</div><small style="margin-top:.6rem">${sub}</small></div>`;
    };
    $("#poster").innerHTML = `
      <div class="poster-kicker">Buena Vista Tanger Festival · Juin 2027</div>
      <div class="poster-cols">
        ${col("d1", "Samedi 19 juin", "Rive Sud — Les racines")}
        <svg class="poster-sep" viewBox="0 0 100 100" aria-hidden="true"><use href="#khatam" /></svg>
        ${col("d2", "Dimanche 20 juin", "Rive Nord — L’Andalousie")}
      </div>
      <div class="poster-foot"><strong>+ Buena Vista Tanger Club Band</strong> · Open Mic du Détroit · Ateliers · Table ronde · Souk créatif</div>`;
  };

  /* ---------------- Partners logo wall ---------------- */
  const renderPartners = () => {
    const wall = $("#logo-wall");
    const wordmark = (p) => `<span class="wordmark"><strong>${escapeHTML(p.short || p.name)}</strong>${p.sub ? `<small>${escapeHTML(p.sub)}</small>` : ""}</span>`;
    wall.innerHTML = PARTNERS.map((p) => `
      <figure class="logo-tile reveal" data-group="${p.group}" title="${escapeHTML(p.name)}">
        ${p.file ? `<img src="${commons(p.file, 360)}" alt="Logo ${escapeHTML(p.name)}" loading="lazy" decoding="async" />` : wordmark(p)}
        <figcaption>${PARTNER_GROUPS[p.group]}</figcaption>
      </figure>`).join("");
    // Fallback to a wordmark if a remote logo fails to load.
    $$("img", wall).forEach((img, i) => img.addEventListener("error", () => {
      const p = PARTNERS.filter((x) => x.file)[i];
      img.outerHTML = wordmark(p);
    }, { once: true }));
    observeReveals(wall);

    $$("[data-pfilter]").forEach((btn) => btn.addEventListener("click", () => {
      $$("[data-pfilter]").forEach((b) => { b.classList.toggle("is-active", b === btn); b.setAttribute("aria-selected", String(b === btn)); });
      const f = btn.dataset.pfilter;
      let i = 0;
      $$(".logo-tile", wall).forEach((tile) => {
        const show = f === "all" || tile.dataset.group === f;
        tile.classList.toggle("is-hidden", !show);
        if (show && !reduceMotion) tile.animate([{ opacity: 0, transform: "scale(0.9)" }, { opacity: 1, transform: "none" }], { duration: 450, delay: i++ * 40, easing: "cubic-bezier(0.22,1,0.36,1)", fill: "backwards" });
      });
    }));
  };

  /* ---------------- Artists ---------------- */
  const renderArtists = () => {
    const wrap = $("#artists");
    const dayLabel = { d1: "Samedi 19", d2: "Dimanche 20", both: "Sam. & dim." };
    wrap.innerHTML = ARTISTS.map((a) => `
      <article class="artist reveal" data-day="${a.day}">
        <div class="artist-media">
        ${a.file || a.img
          ? `<img src="${a.img || commons(a.file, 800)}" alt="${escapeHTML(a.name)} en concert" loading="lazy" decoding="async"${a.pos ? ` style="object-position:${a.pos}"` : ""} />
             <a class="artist-credit" href="${a.creditUrl || commonsPage(a.file)}" target="_blank" rel="noopener" title="Source et licence de la photo">${escapeHTML(a.credit || "© Wikimedia Commons")}</a>`
          : `<div class="artist-ph" aria-hidden="true"><svg viewBox="0 0 100 100"><use href="#khatam" /></svg></div>`}
        ${a.headliner ? `<span class="badge-hl">Tête d’affiche</span>` : ""}
        </div>
        <div class="artist-body">
          <span class="day">${dayLabel[a.day]}</span>
          <h3>${escapeHTML(a.name)}</h3>
          <p>${escapeHTML(a.style)}</p>
          <span class="artist-origin">${escapeHTML(a.origin)}</span>
        </div>
      </article>`).join("");
    $$(".artist", wrap).forEach((el) => addTilt(el, 5));
    observeReveals(wrap);

    $$("[data-filter]").forEach((btn) => btn.addEventListener("click", () => {
      $$("[data-filter]").forEach((b) => { b.classList.toggle("is-active", b === btn); b.setAttribute("aria-selected", String(b === btn)); });
      const f = btn.dataset.filter;
      $$(".artist", wrap).forEach((card, i) => {
        const show = f === "all" || card.dataset.day === f || card.dataset.day === "both";
        card.classList.toggle("is-hidden", !show);
        if (show && !reduceMotion) {
          card.animate([{ opacity: 0, transform: "translateY(24px) scale(0.97)" }, { opacity: 1, transform: "none" }],
            { duration: 550, delay: i * 50, easing: "cubic-bezier(0.22,1,0.36,1)", fill: "backwards" });
        }
      });
    }));
  };

  /* ---------------- Programme ---------------- */
  const toDate = (day, hhmm) => {
    const [h] = hhmm.split(":").map(Number);
    const base = new Date(`${DAY_DATES[day]}T${hhmm}:00+01:00`);
    // Slots after midnight belong to the following calendar day.
    if (h < 6) base.setDate(base.getDate() + 1);
    return base;
  };
  const renderProgram = (day) => {
    const tl = $("#timeline");
    const now = Date.now();
    tl.innerHTML = PROGRAM[day].map((s, i) => {
      const live = now >= toDate(day, s.t) && now < toDate(day, s.end);
      return `
      <div class="slot${s.hl ? " is-highlight" : ""}${live ? " is-live" : ""}" style="animation-delay:${reduceMotion ? 0 : i * 0.07}s">
        <time datetime="${DAY_DATES[day]}T${s.t}">${s.t}</time>
        <div><h4>${escapeHTML(s.title)}</h4><p>${escapeHTML(s.desc)}</p></div>
        <span class="stage stage--${s.stage}">${STAGES[s.stage]}</span>
      </div>`;
    }).join("");
  };
  const setDay = (day) => {
    const tabs = $(".day-tabs");
    tabs.dataset.active = day;
    $$(".day-tab").forEach((t) => {
      const on = t.dataset.day === day;
      t.classList.toggle("is-active", on);
      t.setAttribute("aria-selected", String(on));
    });
    renderProgram(day);
  };
  const initProgram = () => {
    $$(".day-tab").forEach((t) => t.addEventListener("click", () => setDay(t.dataset.day)));
    setDay("d1");
  };

  /* ---------------- Calendar ---------------- */
  const initCalendar = () => {
    const months = [new Date(2027, 4, 1), new Date(2027, 5, 1)];
    let idx = 1;
    const title = $("#cal-title");
    const grid = $("#cal-days");
    const detail = $("#cal-detail");
    const prev = $('[data-cal="-1"]');
    const next = $('[data-cal="1"]');

    const showDetail = (key) => {
      const ev = EVENTS[key];
      const date = new Date(`${key}T12:00:00`).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
      let action = "";
      if (ev.day) action = `<a href="#programme" class="link-arrow" data-goto-day="${ev.day}">Voir le programme →</a>`;
      else if (ev.link) action = `<a href="${ev.link}" class="link-arrow">En savoir plus →</a>`;
      detail.innerHTML = `<strong>${escapeHTML(ev.title)}</strong><span style="text-transform:capitalize">${date}</span> · ${escapeHTML(ev.desc)}<br>${action}`;
      const goto = $("[data-goto-day]", detail);
      if (goto) goto.addEventListener("click", () => setDay(goto.dataset.gotoDay));
    };

    const render = () => {
      const m = months[idx];
      title.textContent = m.toLocaleDateString("fr-FR", { month: "long", year: "numeric" });
      prev.disabled = idx === 0;
      next.disabled = idx === months.length - 1;
      const offset = (m.getDay() + 6) % 7; // Monday-first
      const days = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
      let html = "";
      for (let i = 0; i < offset; i++) html += `<span class="cal-day is-empty"></span>`;
      for (let d = 1; d <= days; d++) {
        const key = `${m.getFullYear()}-${String(m.getMonth() + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
        const ev = EVENTS[key];
        const delay = reduceMotion ? 0 : (offset + d) * 0.012;
        html += ev
          ? `<button class="cal-day has-event ev-${ev.type}" data-key="${key}" style="animation-delay:${delay}s" aria-label="${d} — ${escapeHTML(ev.title)}">${d}</button>`
          : `<span class="cal-day" style="animation-delay:${delay}s">${d}</span>`;
      }
      grid.innerHTML = html;
      $$(".has-event", grid).forEach((b) => b.addEventListener("click", () => {
        $$(".is-selected", grid).forEach((x) => x.classList.remove("is-selected"));
        b.classList.add("is-selected");
        showDetail(b.dataset.key);
      }));
    };
    prev.addEventListener("click", () => { idx = Math.max(0, idx - 1); render(); });
    next.addEventListener("click", () => { idx = Math.min(months.length - 1, idx + 1); render(); });
    render();

    // .ics export (times in UTC; Morocco = UTC+1 in June)
    $("#ics-btn").addEventListener("click", () => {
      const stamp = new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
      const ev = (uid, start, end, summary, desc) => [
        "BEGIN:VEVENT", `UID:${uid}@buenavistatangerclub.com`, `DTSTAMP:${stamp}`, `DTSTART:${start}`, `DTEND:${end}`,
        `SUMMARY:${summary}`, `DESCRIPTION:${desc}`, "LOCATION:Petit Capri\\, Tanger\\, Maroc", "END:VEVENT",
      ].join("\r\n");
      const ics = [
        "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Buena Vista Tanger Festival//FR", "CALSCALE:GREGORIAN",
        ev("bvtf-2027-j1", "20270619T150000Z", "20270620T003000Z", "Buena Vista Tanger Festival · Jour 1 (Rive Sud)", "Souad Massi\\, Hindi Zahra\\, Hamid El Kasri\\, Oum\\, Open Mic"),
        ev("bvtf-2027-j2", "20270620T100000Z", "20270621T003000Z", "Buena Vista Tanger Festival · Jour 2 (Rive Nord)", "Vicente Amigo\\, Dhafer Youssef\\, El Dey\\, Majid Bekkas\\, Finale Open Mic"),
        "END:VCALENDAR",
      ].join("\r\n");
      const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
      const a = Object.assign(document.createElement("a"), { href: url, download: "buena-vista-tanger-festival-2027.ics" });
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast("📅 Fichier agenda téléchargé — à bientôt à Tanger !");
    });
  };

  /* ---------------- Tickets & cart ---------------- */
  const initTickets = () => {
    const isEarly = Date.now() < EARLY_BIRD_END;
    const priceOf = (t) => (isEarly ? t.early : t.price);
    const cart = Object.fromEntries(TICKETS.map((t) => [t.id, 0]));
    const wrap = $("#tickets");

    wrap.innerHTML = TICKETS.map((t) => `
      <article class="ticket reveal${t.featured ? " is-featured" : ""}${t.vip ? " is-vip" : ""}">
        ${t.ribbon ? `<span class="ribbon">${t.ribbon}</span>` : ""}
        <h3>${t.name}</h3>
        <p class="sub">${t.sub}</p>
        <div class="price"><strong>${fmtMAD(priceOf(t))}</strong>${isEarly ? `<s>${fmtMAD(t.price)}</s>` : ""}</div>
        <ul>${t.perks.map((p) => `<li>${p}</li>`).join("")}</ul>
        <div class="qty">
          <span class="muted">Quantité</span>
          <div class="qty-ctrl">
            <button type="button" data-id="${t.id}" data-delta="-1" aria-label="Retirer un ${t.name}">−</button>
            <output id="qty-${t.id}" aria-live="polite">0</output>
            <button type="button" data-id="${t.id}" data-delta="1" aria-label="Ajouter un ${t.name}">+</button>
          </div>
        </div>
      </article>`).join("");
    observeReveals(wrap);
    $$(".ticket", wrap).forEach((el) => addTilt(el, 5));

    const lines = () => TICKETS.filter((t) => cart[t.id] > 0).map((t) => ({ ...t, qty: cart[t.id], sum: cart[t.id] * priceOf(t) }));
    const total = () => lines().reduce((s, l) => s + l.sum, 0);
    const linesHTML = () => {
      const l = lines();
      return l.length
        ? l.map((x) => `<li><span>${x.qty} × ${x.name}</span><strong>${fmtMAD(x.sum)}</strong></li>`).join("")
        : `<li class="muted">Aucun billet sélectionné.</li>`;
    };
    const badge = $("[data-cart-count]");
    const render = () => {
      $("#cart-lines").innerHTML = linesHTML();
      $("#cart-total").textContent = fmtMAD(total());
      $("#checkout-btn").disabled = total() === 0;
      const count = Object.values(cart).reduce((a, b) => a + b, 0);
      badge.hidden = count === 0;
      badge.textContent = count;
      badge.classList.remove("bump"); void badge.offsetWidth; badge.classList.add("bump");
      TICKETS.forEach((t) => ($(`#qty-${t.id}`).textContent = cart[t.id]));
    };
    wrap.addEventListener("click", (e) => {
      const b = e.target.closest("button[data-id]");
      if (!b) return;
      cart[b.dataset.id] = Math.max(0, Math.min(10, cart[b.dataset.id] + +b.dataset.delta));
      render();
    });

    // Checkout modal
    const modal = $("#checkout-modal");
    let lastFocus;
    const openModal = () => {
      lastFocus = document.activeElement;
      $("#modal-lines").innerHTML = linesHTML();
      $("#modal-total").textContent = fmtMAD(total());
      $('[data-step="form"]', modal).hidden = false;
      $('[data-step="done"]', modal).hidden = true;
      modal.hidden = false;
      document.body.style.overflow = "hidden";
      $("input", modal).focus();
    };
    const closeModal = () => {
      modal.hidden = true;
      document.body.style.overflow = "";
      lastFocus && lastFocus.focus();
    };
    $("#checkout-btn").addEventListener("click", openModal);
    $$("[data-close]", modal).forEach((el) => el.addEventListener("click", closeModal));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !modal.hidden) closeModal(); });

    $("#checkout-form").addEventListener("submit", (e) => {
      e.preventDefault();
      if (!validate(e.target)) return;
      // Demo only — plug a real payment gateway (CMI, Stripe, YouCan Pay…) here.
      $("#order-id").textContent = "#BVTF-" + Math.random().toString(36).slice(2, 8).toUpperCase();
      $('[data-step="form"]', modal).hidden = true;
      $('[data-step="done"]', modal).hidden = false;
      TICKETS.forEach((t) => (cart[t.id] = 0));
      e.target.reset();
      render();
    });
  };

  /* ---------------- Forms ---------------- */
  const validate = (form) => {
    let ok = true;
    $$("input, select", form).forEach((f) => {
      const target = f.type === "checkbox" ? f.closest("label") : f;
      const valid = f.checkValidity();
      target.classList.toggle("is-invalid", !valid);
      if (!valid && ok) { f.focus(); ok = false; }
    });
    if (!ok) toast("Merci de compléter les champs obligatoires.");
    return ok;
  };
  const initForms = () => {
    $("#openmic-form").addEventListener("submit", (e) => {
      e.preventDefault();
      if (!validate(e.target)) return;
      const name = new FormData(e.target).get("name");
      e.target.reset();
      toast(`🎤 Merci ${name} ! Candidature reçue, réponse avant le 1er juin.`);
    });
    $("#newsletter-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const input = $("input", e.target);
      if (!input.checkValidity()) { input.classList.add("is-invalid"); toast("Adresse e-mail invalide."); return; }
      input.classList.remove("is-invalid");
      e.target.reset();
      toast("✉️ Inscription confirmée. Rendez-vous en juin 2027 !");
    });
    document.addEventListener("input", (e) => {
      const f = e.target;
      if (f.checkValidity && f.checkValidity()) (f.type === "checkbox" ? f.closest("label") : f).classList.remove("is-invalid");
    });
  };

  /* ---------------- Boot ---------------- */
  document.addEventListener("DOMContentLoaded", () => {
    splitTitle();
    renderPoster();
    renderArtists();
    renderPartners();
    initProgram();
    initCalendar();
    initTickets();
    observeReveals();
    startCountdown();
    startWaves();
    initScroll();
    initMenu();
    initCounters();
    initPointer();
    initForms();
  });
})();
