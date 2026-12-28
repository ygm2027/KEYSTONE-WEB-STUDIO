(() => {
  const root = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);

  document.querySelectorAll(".year").forEach(e => (e.textContent = new Date().getFullYear()));

  // Theme switch
  const theme = $(".theme");
  const colour = () => {
    theme.setAttribute("aria-checked", root.dataset.theme === "warm");
    $('meta[name="theme-color"]')?.setAttribute("content", root.dataset.theme === "warm" ? "#4A2A1D" : "#0F4C81");
  };
  theme.hidden = false;
  colour();
  theme.addEventListener("click", () => {
    root.classList.add("theming");
    root.dataset.theme = root.dataset.theme === "warm" ? "blueprint" : "warm";
    try { localStorage.setItem("kws-theme", root.dataset.theme); } catch (e) {}
    colour();
    setTimeout(() => root.classList.remove("theming"), 300);
  });

  // Mobile menu
  const menu = $(".menu"), nav = $("#nav");
  const setMenu = open => {
    menu.setAttribute("aria-expanded", open);
    nav.classList.toggle("open", open);
  };
  menu.addEventListener("click", () => setMenu(menu.getAttribute("aria-expanded") !== "true"));
  nav.addEventListener("click", e => e.target.closest("a") && setMenu(false));
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && nav.classList.contains("open")) { setMenu(false); menu.focus(); }
  });
  document.addEventListener("click", e => !e.target.closest(".bar") && setMenu(false));
  nav.addEventListener("focusout", e => {
    if (e.relatedTarget && !e.relatedTarget.closest(".bar")) setMenu(false);
  });

  // Section reveals
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(list => list.forEach(x => {
      if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); }
    }), { rootMargin: "0px 0px -40px 0px" });
    reveals.forEach(el => io.observe(el));
  } else reveals.forEach(el => el.classList.add("in"));

  // Inquiry form
  const form = $("#inquiry-form");
  if (!form) return;
  form.noValidate = true;
  const status = $("#form-status"), button = $("button[type=submit]", form), label = button.innerHTML;
  const date = form.elements.target_launch_date;
  const now = new Date();
  date.min = new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

  const preset = new URLSearchParams(location.search).get("type");
  const option = preset && [...form.elements.project_type.options].find(o => o.dataset.key === preset);
  if (option) form.elements.project_type.value = option.value;

  const fields = ["name", "email", "project_type", "target_launch_date", "description"].map(n => form.elements[n]);
  const messages = {
    name: "Enter your name.",
    email: "Enter your email address.",
    project_type: "Choose the kind of project.",
    target_launch_date: "Choose a target launch date. An estimate is fine.",
    description: "Describe your project in a sentence or two."
  };
  const check = el => {
    const value = el.value.trim();
    let msg = "";
    if (!value) msg = messages[el.name];
    else if (el.name === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) msg = "Enter an email address like name@example.com.";
    else if (el === date && value < date.min) msg = "Choose today or a later date.";
    el.setAttribute("aria-invalid", !!msg);
    document.getElementById(el.getAttribute("aria-describedby")).textContent = msg;
    return !msg;
  };
  fields.forEach(el => {
    el.addEventListener("blur", () => el.value && check(el));
    el.addEventListener("input", () => el.getAttribute("aria-invalid") === "true" && check(el));
  });

  const show = (html, error) => {
    status.className = error ? "error" : "";
    status.innerHTML = html;
  };
  const fallback = '<p><strong>Your inquiry was not sent.</strong> What you typed is still here. Try again, email <a href="mailto:keystonewebstudio@gmail.com">keystonewebstudio@gmail.com</a>, call <a href="tel:+2347070662397">+234 707 066 2397</a> or <a href="https://wa.me/2347070662397?text=Hi%20Keystone%20Web%20Studio%2C%20I%20would%20like%20to%20discuss%20a%20website%20project" target="_blank" rel="noopener">message us on WhatsApp</a>.</p>';

  let sending = false;
  form.addEventListener("submit", async e => {
    e.preventDefault();
    if (sending) return;
    const bad = fields.filter(el => !check(el));
    if (bad.length) {
      show("<p>Check the highlighted " + (bad.length > 1 ? "fields" : "field") + " and send again.</p>", true);
      bad[0].focus();
      return;
    }
    // Spam trap: people never see this field
    if (form.elements._honey.value) { show(fallback, true); return; }

    sending = true;
    button.disabled = true;
    button.textContent = "Sending…";
    show("<p>Sending your inquiry…</p>");
    const stop = new AbortController();
    const timer = setTimeout(() => stop.abort(), 15000);
    try {
      const res = await fetch(form.action.replace("formsubmit.co/", "formsubmit.co/ajax/"), {
        method: "POST",
        headers: { Accept: "application/json" },
        body: new FormData(form),
        signal: stop.signal
      });
      const data = await res.json();
      if (!res.ok || String(data.success) !== "true") throw new Error(data.message || res.status);
      form.reset();
      fields.forEach(el => el.removeAttribute("aria-invalid"));
      show("<p><strong>Inquiry sent. Thank you.</strong> We’ll review your project and reply to the email address you gave. This is a request for a conversation, not a confirmed appointment.</p>");
    } catch (err) {
      show(fallback, true);
    } finally {
      clearTimeout(timer);
      sending = false;
      button.disabled = false;
      button.innerHTML = label;
      status.focus();
    }
  });
})();
