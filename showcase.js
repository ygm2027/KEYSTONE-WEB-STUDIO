(() => {
  const chain = document.querySelector(".chain");
  if (!chain) return;
  const panels = [...chain.querySelectorAll(".panel")];
  const controls = document.querySelector(".controls");
  const dots = [...controls.querySelectorAll(".dots button")];
  const prev = controls.querySelector(".prev"), next = controls.querySelector(".next");
  const status = document.getElementById("show-status");
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const fine = matchMedia("(hover: hover) and (pointer: fine)");
  let active = 0, drag = 0, start = null, moved = false, tilt = [0, 0];

  chain.classList.add("ready");
  controls.hidden = false;

  const layout = () => {
    const w = panels[0].offsetWidth;
    panels.forEach((p, i) => {
      const off = i - active + drag / (w * 0.8);
      const d = Math.abs(off), near = Math.max(-1, Math.min(1, off));
      if (calm.matches) {
        p.style.transform = `translateX(${(i - active) * (w + 40)}px)`;
      } else {
        const t = i === active && !drag ? ` rotateX(${tilt[1]}deg) rotateY(${tilt[0]}deg)` : "";
        p.style.transform = `translateX(${off * w * 0.86}px) translateZ(${-Math.min(d, 3) * 220}px) rotateY(${near * -34}deg)${t}`;
      }
      p.style.opacity = d > 2.4 ? 0 : 1;
      p.style.filter = `brightness(${1 - Math.min(d, 2) * 0.18})`;
      p.style.zIndex = 10 - Math.round(d);
    });
  };

  const go = (i, announce = true) => {
    active = Math.max(0, Math.min(panels.length - 1, i));
    tilt = [0, 0];
    panels.forEach((p, j) => {
      const link = p.querySelector("a");
      // Keyboard and screen readers only reach the front panel
      if (j !== active && link === document.activeElement) chain.focus({ preventScroll: true });
      link.tabIndex = j === active ? 0 : -1;
      p.setAttribute("aria-hidden", j !== active);
    });
    dots.forEach((d, j) => d.setAttribute("aria-current", j === active));
    prev.disabled = active === 0;
    next.disabled = active === panels.length - 1;
    if (announce) status.textContent = `${active + 1} of ${panels.length}: ${panels[active].querySelector("h3").textContent}`;
    layout();
  };

  const step = (by, button) => {
    go(active + by);
    if (button.disabled) (by > 0 ? prev : next).focus();
  };
  prev.addEventListener("click", () => step(-1, prev));
  next.addEventListener("click", () => step(1, next));
  dots.forEach((d, i) => d.addEventListener("click", () => go(i)));

  chain.addEventListener("keydown", e => {
    const to = { ArrowLeft: active - 1, ArrowRight: active + 1, Home: 0, End: panels.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    go(to);
  });

  // Drag and swipe. touch-action: pan-y leaves vertical page scrolling to the browser.
  chain.addEventListener("pointerdown", e => {
    if (e.button !== 0) return;
    start = { x: e.clientX, y: e.clientY, id: e.pointerId };
    moved = false;
  });
  chain.addEventListener("pointermove", e => {
    if (start) {
      const dx = e.clientX - start.x, dy = e.clientY - start.y;
      if (!moved && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) {
        moved = true;
        chain.setPointerCapture(start.id);
        chain.classList.add("dragging");
      }
      if (moved) { drag = dx; if (!calm.matches) layout(); }
    } else if (fine.matches && !calm.matches) {
      const r = panels[active].getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      tilt = Math.abs(x) < 0.5 && Math.abs(y) < 0.5 ? [x * 6, -y * 4] : [0, 0];
      layout();
    }
  });
  const end = e => {
    if (!start) return;
    const dx = drag;
    start = null;
    drag = 0;
    chain.classList.remove("dragging");
    if (e.type === "pointerup" && Math.abs(dx) > 45) {
      const jump = Math.max(1, Math.round(Math.abs(dx) / (panels[0].offsetWidth * 0.8)));
      go(active + (dx < 0 ? jump : -jump));
    } else layout();
  };
  chain.addEventListener("pointerup", end);
  chain.addEventListener("pointercancel", end);
  chain.addEventListener("pointerleave", () => { if (!moved || !start) { start = null; tilt = [0, 0]; layout(); } });

  // Clicking a side panel brings it forward; a drag never follows a link
  chain.addEventListener("click", e => {
    if (moved) { e.preventDefault(); moved = false; return; }
    const i = panels.indexOf(e.target.closest(".panel"));
    if (i > -1 && i !== active) { e.preventDefault(); go(i); }
  }, true);
  chain.addEventListener("dragstart", e => e.preventDefault());
  chain.addEventListener("scroll", () => (chain.scrollLeft = 0));

  addEventListener("resize", layout);
  calm.addEventListener("change", layout);
  go(0, false);
})();
