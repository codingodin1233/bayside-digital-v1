(() => {
  const S = window.SITE || {};
  const root = document.documentElement;
  root.classList.add("js");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];

  /* ── Contact details from config.js ─────────────────────────────────── */
  const phone = S.phone || {};
  if (phone.dial) $$("[data-call]").forEach((a) => (a.href = `tel:${phone.dial}`));
  if (phone.show) $$("[data-phone]").forEach((el) => (el.textContent = phone.show));
  if (!phone.dial) $$("[data-call]").forEach((a) => { a.removeAttribute("href"); a.setAttribute("aria-disabled", "true"); a.title = "Coming soon"; });

  const others = (S.otherPhones || []).filter((p) => p.dial);
  const otherInline = $$("[data-other-phones]");
  if (others.length) {
    otherInline.forEach((el) => {
      el.innerHTML = "";
      others.forEach((p, i) => {
        const a = document.createElement("a");
        a.href = `tel:${p.dial}`;
        a.textContent = p.show;
        el.append(a, i < others.length - 2 ? ", " : i === others.length - 2 ? " or " : "");
      });
    });
    $$("[data-other-list]").forEach((li) => {
      others.forEach((p) => {
        const a = document.createElement("a");
        a.href = `tel:${p.dial}`;
        a.textContent = p.show;
        li.append(a);
      });
    });
  } else {
    otherInline.forEach((el) => el.closest("p")?.remove());
    $$("[data-other-list]").forEach((li) => li.remove());
  }

  const fb = String(S.facebook || "").trim();
  $$("[data-fb]").forEach((a) => {
    if (fb) a.href = fb;
    else { a.removeAttribute("href"); a.setAttribute("aria-disabled", "true"); a.textContent = "Facebook: coming soon"; }
  });
  const email = String(S.email || "").trim();
  $$("[data-email]").forEach((a) => (email ? (a.href = `mailto:${email}`) : a.closest("li")?.remove()));

  const branches = S.branches || {};
  $$("[data-dir]").forEach((a) => { const b = branches[a.dataset.dir]; if (b && b.directions) a.href = b.directions; });
  $$("[data-map]").forEach((m) => {
    const b = branches[m.dataset.map];
    const frame = m.querySelector("iframe");
    if (b && b.embed && frame && frame.src !== b.embed) frame.src = b.embed;
    frame && frame.addEventListener("load", () => m.classList.add("ld"), { once: true });
  });
  $$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

  /* ── Live open / closed status (Philippine time) ────────────────────── */
  const H = Object.assign({ days: [1, 2, 3, 4, 5, 6], open: 8, close: 17, walkInFrom: 13 }, S.hours);
  const DAY = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const fmt = (h) => `${((h + 11) % 12) + 1}:00 ${h < 12 ? "AM" : "PM"}`;
  const manilaNow = () => {
    const parts = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Manila", weekday: "short", hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(new Date());
    const get = (t) => parts.find((p) => p.type === t)?.value;
    const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
    return { day, mins: Number(get("hour")) * 60 + Number(get("minute")) };
  };
  const nextOpenDay = (day) => {
    for (let k = 1; k <= 7; k++) { const d = (day + k) % 7; if (H.days.includes(d)) return k === 1 ? "tomorrow" : DAY[d]; }
    return "";
  };
  const status = () => {
    const { day, mins } = manilaNow();
    const openDay = H.days.includes(day);
    const isOpen = openDay && mins >= H.open * 60 && mins < H.close * 60;
    let text;
    if (isOpen) {
      text = mins >= H.walkInFrom * 60
        ? `Open now until ${fmt(H.close)}. Walk-ins welcome.`
        : `Open now until ${fmt(H.close)}. Walk-ins from ${fmt(H.walkInFrom)}.`;
    } else if (openDay && mins < H.open * 60) {
      text = `Closed now. Opens today at ${fmt(H.open)}.`;
    } else {
      text = `Closed now. Opens ${nextOpenDay(day)} at ${fmt(H.open)}.`;
    }
    $$("[data-status]").forEach((el) => {
      el.classList.toggle("is-open", isOpen);
      el.querySelector("[data-status-text]").textContent = text;
    });
  };
  try { status(); setInterval(status, 60000); } catch (e) { /* keep the static hours line */ }

  /* ── Header: transparent over the hero, solid after it ──────────────── */
  const top = document.querySelector(".top");
  const hero = document.querySelector(".hero");
  const onScroll = () => {
    const edge = hero ? hero.offsetTop + hero.offsetHeight - (top ? top.offsetHeight : 0) - 8 : 24;
    top && top.classList.toggle("scrolled", scrollY > Math.max(24, edge * 0.85));
  };
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll);
  onScroll();

  /* ── Phone menu ─────────────────────────────────────────────────────── */
  const menuBtn = document.querySelector(".menu-btn");
  if (top && menuBtn) {
    const toggle = (open) => {
      top.classList.toggle("open", open);
      menuBtn.setAttribute("aria-expanded", String(open));
      menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      document.body.style.overflow = open ? "hidden" : "";
    };
    menuBtn.addEventListener("click", () => toggle(!top.classList.contains("open")));
    addEventListener("keydown", (e) => { if (e.key === "Escape" && top.classList.contains("open")) { toggle(false); menuBtn.focus(); } });
    $$(".nav a").forEach((a) => a.addEventListener("click", () => toggle(false)));
    matchMedia("(min-width: 861px)").addEventListener("change", (e) => e.matches && toggle(false));
  }

  /* ── Skeletons: each image shimmers until it has loaded ─────────────── */
  $$(".photo > img, .deck-thumb > img, .hero-photo img").forEach((img) => {
    const done = () => img.classList.add("ld");
    if (img.complete && img.naturalWidth) done();
    else { img.addEventListener("load", done, { once: true }); img.addEventListener("error", done, { once: true }); }
  });

  /* ── Services deck: one card open, the others folded to the side ─────── */
  $$("[data-deck]").forEach((deck) => {
    const items = $$(".deck-item", deck);
    const wide = matchMedia("(min-width: 900px)");
    const open = (k, focus) => {
      items.forEach((it, i) => {
        const on = i === k;
        it.classList.toggle("is-open", on);
        it.querySelector(".deck-tab").setAttribute("aria-expanded", String(on));
        // Folded cards on desktop: their content is hidden, so keep it out of the tab order
        it.querySelector(".deck-panel").inert = wide.matches && !on;
      });
      // Wait a frame so the panel is visible before focus moves into it
      if (focus) requestAnimationFrame(() => items[k].querySelector(".deck-panel").focus({ preventScroll: true }));
    };
    items.forEach((it, i) => it.querySelector(".deck-tab").addEventListener("click", () => open(i, true)));
    const sync = () => open(Math.max(0, items.findIndex((it) => it.classList.contains("is-open"))), false);
    wide.addEventListener("change", sync);
    sync();

    // Phones: a swipe row, with dots that show where you are
    const dots = document.createElement("div");
    dots.className = "deck-dots";
    dots.setAttribute("aria-label", "Service cards");
    items.forEach((it, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.setAttribute("aria-label", `Show ${it.querySelector("h3").textContent}`);
      b.addEventListener("click", () => deck.scrollTo({ left: it.offsetLeft - items[0].offsetLeft, behavior: reduce ? "auto" : "smooth" }));
      dots.append(b);
    });
    deck.after(dots);
    const mark = () => {
      const x = deck.scrollLeft;
      let best = 0, d = Infinity;
      items.forEach((it, i) => { const dd = Math.abs(it.offsetLeft - items[0].offsetLeft - x); if (dd < d) { d = dd; best = i; } });
      $$("button", dots).forEach((b, i) => b.setAttribute("aria-current", String(i === best)));
    };
    deck.addEventListener("scroll", () => requestAnimationFrame(mark), { passive: true });
    mark();
  });

  /* ── Section headings: enter at the centre, then glide into place (lusion.co) ── */
  const heads = $$(".section .head h2, .cta-in h2");
  if (reduce || !("animate" in Element.prototype)) heads.forEach((h) => h.classList.add("slid"));
  else {
    const slide = (h) => {
      const wrap = h.closest(".wrap") || h.parentElement;
      const range = document.createRange();
      range.selectNodeContents(h);
      const t = range.getBoundingClientRect(), w = wrap.getBoundingClientRect();
      const dx = Math.max(0, w.left + w.width / 2 - (t.left + t.width / 2));
      h.classList.add("slid");
      h.animate([
        { opacity: 0, transform: `translate(${dx}px, 24px)`, easing: "cubic-bezier(0.16, 1, 0.3, 1)" },
        { opacity: 1, transform: `translate(${dx}px, 0)`, offset: 0.4, easing: "cubic-bezier(0.65, 0, 0.35, 1)" },
        { opacity: 1, transform: "none" },
      ], { duration: 1500, fill: "backwards" });
    };
    const ho = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { ho.unobserve(e.target); slide(e.target); }
    }), { threshold: 0.5 });
    heads.forEach((h) => ho.observe(h));
  }
})();
