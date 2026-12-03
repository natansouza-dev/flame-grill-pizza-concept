(() => {
  "use strict";
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Balloon arch, in the colours of the arch outside the shop (black, red, gold, white, yellow)
  const arch = document.querySelector(".arch");
  const NS = "http://www.w3.org/2000/svg";
  const colours = ["#111", "#e8262b", "#ffc21a", "#f5f1ea", "#d4a017", "#111", "#e8262b", "#ffd84a"];
  const add = (cx, cy, r, i) => {
    const g = document.createElementNS(NS, "g");
    g.setAttribute("class", "b");
    g.style.setProperty("--d", `${4 + (i % 5) * .7}s`);
    g.style.setProperty("--dl", `${-(i % 7) * .6}s`);
    const c = colours[i % colours.length];
    const body = document.createElementNS(NS, "ellipse");
    body.setAttribute("cx", cx); body.setAttribute("cy", cy); body.setAttribute("rx", r); body.setAttribute("ry", r * 1.08);
    body.setAttribute("fill", c);
    if (c === "#111") { body.setAttribute("stroke", "#333"); body.setAttribute("stroke-width", "1.5"); }
    const shine = document.createElementNS(NS, "ellipse");
    shine.setAttribute("cx", cx - r * .35); shine.setAttribute("cy", cy - r * .4); shine.setAttribute("rx", r * .22); shine.setAttribute("ry", r * .14);
    shine.setAttribute("fill", "#fff"); shine.setAttribute("opacity", c === "#111" ? ".25" : ".45");
    shine.setAttribute("transform", `rotate(-30 ${cx - r * .35} ${cy - r * .4})`);
    g.append(body, shine);
    arch.appendChild(g);
  };
  // Two arcs of balloons: a full arch on wide screens, side columns that curve in
  const fit = () => arch.setAttribute("preserveAspectRatio", window.matchMedia("(max-width: 600px)").matches ? "xMidYMin meet" : "xMidYMax slice");
  fit(); window.matchMedia("(max-width: 600px)").addEventListener("change", fit);
  let i = 0;
  for (let t = 0; t <= 1.0001; t += 1 / 38) {
    const a = Math.PI * (1 - t);
    const x = 600 + Math.cos(a) * 560;
    const y = 640 - Math.sin(a) * 560;
    add(x + (i % 2 ? 10 : -10), y + (i % 3) * 6, 30 + (i % 4) * 5, i++);
    if (i % 2 === 0) add(x + (i % 4 ? 26 : -26), y + 22, 18 + (i % 3) * 4, i++);
  }

  // Mobile menu: toggle, link tap, outside tap and Escape close it
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("nav");
  const setMenu = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    nav.classList.toggle("open", open);
  };
  toggle.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
  nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("click", (e) => {
    if (toggle.getAttribute("aria-expanded") !== "true") return;
    if (nav.contains(e.target) || toggle.contains(e.target)) return;
    e.preventDefault(); e.stopPropagation();
    setMenu(false);
  }, true);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

  // Order slip: tapping a board panel prints a line on the slip
  const names = { burger: "Burger", grill: "From the grill", chicken: "Chicken", pizza: "Pizza", wrap: "Wrap", peri: "Peri-peri" };
  const list = document.getElementById("slip-list");
  const clear = document.getElementById("slip-clear");
  const call = document.getElementById("slip-call");
  const picked = new Set();
  const render = () => {
    list.innerHTML = "";
    if (!picked.size) {
      list.innerHTML = '<li class="slip-empty">Tap the panels above to add what you fancy.</li>';
      call.textContent = "Call 020 3876 0868";
    } else {
      picked.forEach((k) => { const li = document.createElement("li"); li.textContent = names[k]; list.appendChild(li); });
      call.textContent = "Call to order these";
    }
    clear.hidden = !picked.size;
  };
  document.querySelectorAll(".panel").forEach((p) => p.addEventListener("click", () => {
    const k = p.dataset.item;
    if (picked.has(k)) picked.delete(k); else picked.add(k);
    p.setAttribute("aria-pressed", String(picked.has(k)));
    render();
  }));
  clear.addEventListener("click", () => {
    picked.clear();
    document.querySelectorAll(".panel").forEach((p) => p.setAttribute("aria-pressed", "false"));
    render();
  });

  // Phone order bar appears once the hero has scrolled away
  const bar = document.querySelector(".orderbar");
  new IntersectionObserver(([en]) => bar.classList.toggle("show", !en.isIntersecting), { threshold: 0.05 }).observe(document.querySelector(".window"));

  if (reduce) document.querySelectorAll(".arch .b").forEach((b) => b.style.animation = "none");
})();
