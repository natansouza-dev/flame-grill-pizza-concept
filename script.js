// Flame Grill & Pizza Kitchen concept: dependency-free interactions.
(() => {
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const PHONE = "020 3876 0868";

  // Mobile menu: toggle, close on link tap, outside tap or Escape
  const toggle = document.querySelector(".nav-toggle");
  const links = document.getElementById("nav-links");
  const setMenu = (open) => { toggle.setAttribute("aria-expanded", String(open)); links.classList.toggle("open", open); };
  toggle.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
  links.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("click", (e) => {
    if (!links.classList.contains("open") || links.contains(e.target) || toggle.contains(e.target)) return;
    e.preventDefault(); e.stopPropagation(); setMenu(false);
  }, true);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && links.classList.contains("open")) { setMenu(false); toggle.focus(); } });

  // Floating call button appears once the hero is out of view
  const fab = document.querySelector(".fab");
  const heroEl = document.querySelector(".hero");
  const showFab = () => fab.classList.toggle("show", scrollY > heroEl.offsetHeight - 120);
  showFab(); addEventListener("scroll", showFab, { passive: true });

  // Reveal on scroll
  const io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add("visible"); io.unobserve(en.target); }
  }), { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

  // "Open from 11am": show "Open now" after 11:00 London time
  const hour = +new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", hour: "numeric", hour12: false }).format(new Date()) % 24;
  if (hour >= 11) document.getElementById("open-line").innerHTML = "<b>Open now</b> · from 11am";

  // Craving cards: pick one or more, get a ready-made line to say on the phone
  const cards = [...document.querySelectorAll(".card")];
  const out = document.querySelector(".craving");
  cards.forEach((c) => c.addEventListener("click", () => {
    c.setAttribute("aria-pressed", String(c.getAttribute("aria-pressed") !== "true"));
    const picked = cards.filter((x) => x.getAttribute("aria-pressed") === "true").map((x) => x.dataset.cat.toLowerCase());
    if (!picked.length) { out.textContent = "Tap what you fancy, then give us a call."; return; }
    const list = picked.length > 1 ? `${picked.slice(0, -1).join(", ")} and ${picked.at(-1)}` : picked[0];
    out.innerHTML = `Craving ${list}? Call <a href="tel:+442038760868">${PHONE}</a> and we'll fire it up.`;
  }));

  // Embers rising from the bottom of the hero
  const canvas = document.querySelector(".embers");
  if (canvas && !reduceMotion) {
    const ctx = canvas.getContext("2d");
    let w, h, parts = [];
    const size = () => { const r = canvas.getBoundingClientRect(); w = canvas.width = r.width * devicePixelRatio; h = canvas.height = r.height * devicePixelRatio; };
    size(); addEventListener("resize", size);
    const spawn = () => ({ x: Math.random() * w, y: h + 10, r: (Math.random() * 2 + .8) * devicePixelRatio, vy: (Math.random() * .8 + .4) * devicePixelRatio, vx: (Math.random() - .5) * .4, life: 1, hue: 20 + Math.random() * 30 });
    let visible = true;
    new IntersectionObserver((e) => { visible = e[0].isIntersecting; }).observe(canvas);
    const tick = () => {
      if (visible) {
        if (parts.length < 70) parts.push(spawn());
        ctx.clearRect(0, 0, w, h);
        parts.forEach((p) => {
          p.y -= p.vy; p.x += p.vx + Math.sin(p.y / 40) * .3; p.life -= .0035;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `hsla(${p.hue},100%,60%,${Math.max(p.life, 0)})`;
          ctx.shadowBlur = 12; ctx.shadowColor = `hsl(${p.hue},100%,55%)`; ctx.fill();
        });
        parts = parts.filter((p) => p.life > 0 && p.y > -10);
      }
      requestAnimationFrame(tick);
    };
    tick();
  }
})();
