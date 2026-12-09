(() => {
  const S = window.SITE || {};
  const root = document.documentElement;
  root.classList.add("js");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const phone = matchMedia("(max-width: 760px)").matches;

  /* ── Scroll-driven opening film ─────────────────────────────────────── */
  const cine = document.querySelector(".cine");
  const canvas = cine && cine.querySelector(".cine-canvas");
  if (cine && canvas && S.frames && S.frames.total) {
    const ctx = canvas.getContext("2d");
    const F = S.frames;
    const total = F.total;
    const moments = [...cine.querySelectorAll(".moment")];
    let target = 0, current = 0, drawn = -1;

    // Which frames to load. AVIF frames are about a third the size of the WebP ones at the same look.
    // A portrait phone only ever shows the middle of the film, so it gets frames cut to that middle part
    // (crop = share of the full width kept). Browsers without AVIF get the original WebP frames.
    let avif = false, set = null, frames = [], run = 0;
    const portrait = () => innerWidth / innerHeight < 0.8;
    const pick = () => {
      if (avif && phone && portrait() && F.mobileAvif) return { pattern: F.mobileAvif, crop: F.mobileAvifCrop || 1 };
      if (avif && !phone && F.desktopAvif) return { pattern: F.desktopAvif, crop: 1 };
      return { pattern: phone ? F.mobile : F.desktop, crop: 1 };
    };

    const start = () => {
      const next = pick();
      if (set && next.pattern === set.pattern) return;
      set = next;
      frames = new Array(total);
      drawn = -1;
      const mine = ++run; // a newer start() (after a rotate) stops this one's loading
      const src = (i) => set.pattern.replace("{n}", String(i + 1).padStart(4, "0"));
      const load = (i) => {
        if (frames[i]) return frames[i];
        const img = new Image();
        img.decoding = "async";
        img.src = src(i);
        img.onload = () => { if (mine === run && (Math.round(current) === i || drawn === -1 || reduce)) draw(reduce ? total - 1 : i, true); };
        return (frames[i] = img);
      };
      // Load in passes (every 8th, then every 4th…) so the whole film is covered early
      load(0);
      if (!reduce) {
        const queue = [];
        for (const step of [8, 4, 2, 1]) for (let i = 0; i < total; i += step) if (!queue.includes(i)) queue.push(i);
        let k = 0;
        const batch = () => { if (mine !== run) return; for (let n = 0; n < 6 && k < queue.length; n++) load(queue[k++]); if (k < queue.length) setTimeout(batch, 40); };
        batch();
      } else {
        load(total - 1);
      }
    };

    const probe = new Image();
    probe.onload = probe.onerror = () => { avif = probe.naturalWidth > 0; start(); };
    probe.src = "data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAAD5bWV0YQAAAAAAAAAvaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAFBpY3R1cmVIYW5kbGVyAAAAAA5waXRtAAAAAAABAAAAHmlsb2MAAAAARAAAAQABAAAAAQAAASEAAAAVAAAAKGlpbmYAAAAAAAEAAAAaaW5mZQIAAAAAAQAAYXYwMUNvbG9yAAAAAGppcHJwAAAAS2lwY28AAAAUaXNwZQAAAAAAAAACAAAAAgAAABBwaXhpAAAAAAMICAgAAAAMYXYxQ4EADAAAAAATY29scm5jbHgAAgACAAIAAAAAF2lwbWEAAAAAAAAAAQABBAECgwQAAAAdbWRhdAoFGAA2wCAyDByAAABYAABAA1LteA==";

    const ready = (i) => frames[i] && frames[i].complete && frames[i].naturalWidth;
    const nearest = (i) => {
      for (let d = 0; d < total; d++) {
        if (ready(i - d)) return i - d;
        if (ready(i + d)) return i + d;
      }
      return -1;
    };

    const fit = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(canvas.clientWidth * dpr);
      canvas.height = Math.round(canvas.clientHeight * dpr);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high"; // default is "low", which shows pixels when frames are scaled up
      drawn = -1;
      draw(Math.round(current), true);
    };

    // Desktop: phone sits right of centre so the text card on the left never covers it.
    function draw(i, force) {
      const j = nearest(i);
      if (j < 0 || (j === drawn && !force)) return;
      cine.classList.add("ready"); // first real frame: the skeleton fades out
      const img = frames[j];
      const vw = img.naturalWidth / set.crop; // width of the full film, also when the frame is a cut-out
      const cw = canvas.width, ch = canvas.height;
      const wide = cw / ch > 1.1;
      if (cw / ch < 0.8) {
        // Portrait phone: show the whole phone in the upper part, above the text card
        const s = Math.min((ch * 0.6) / img.naturalHeight, (cw * 2.4) / vw);
        const w = img.naturalWidth * s, h = img.naturalHeight * s;
        ctx.fillStyle = "#0e1014";
        ctx.fillRect(0, 0, cw, ch);
        ctx.drawImage(img, (cw - w) / 2, ch * 0.06, w, h);
        const fade = ctx.createLinearGradient(0, ch * 0.06 + h * 0.7, 0, ch * 0.06 + h);
        fade.addColorStop(0, "rgba(14,16,20,0)");
        fade.addColorStop(1, "#0e1014");
        ctx.fillStyle = fade;
        ctx.fillRect(0, ch * 0.06 + h * 0.7, cw, h * 0.3 + 2);
        drawn = j;
        return;
      }
      const zoom = wide ? 1.1 : 1;
      const scale = Math.max(cw / vw, ch / img.naturalHeight) * zoom;
      const w = img.naturalWidth * scale, h = img.naturalHeight * scale;
      // Push the film right; the strip it uncovers on the left sits under the darkest part of the scrim
      const shift = wide ? cw * 0.13 : 0;
      ctx.fillStyle = "#0e1014";
      ctx.fillRect(0, 0, cw, ch);
      ctx.drawImage(img, (cw - w) / 2 + shift, (ch - h) / 2, w, h);
      drawn = j;
    }

    const progress = () => {
      const r = cine.getBoundingClientRect();
      const run = cine.offsetHeight - innerHeight;
      return Math.min(1, Math.max(0, -r.top / (run || 1)));
    };

    const setMoments = (p) => {
      moments.forEach((m) => {
        const from = parseFloat(m.dataset.from || 0), to = parseFloat(m.dataset.to || 1);
        const on = p >= from && (p < to || (to >= 1 && p >= 1));
        m.classList.toggle("on", on);
      });
      const active = moments.findIndex((m) => m.classList.contains("on"));
      cine.querySelectorAll(".moment").forEach((m) => m.querySelectorAll(".step-dots i").forEach((d, k) => d.classList.toggle("on", k <= active)));
      cine.classList.toggle("moved", p > 0.02);
    };

    const tick = () => {
      target = progress() * (total - 1);
      current += (target - current) * 0.18; // eased: feels like film, not slides
      if (Math.abs(target - current) < 0.05) current = target;
      draw(Math.round(current));
      setMoments(current / (total - 1));
      requestAnimationFrame(tick);
    };

    addEventListener("resize", () => { if (set) start(); fit(); });
    fit();
    if (reduce) {
      // No scrubbing: show the finished frame and every message at once
      // (start() draws the last frame as soon as it arrives)
      moments.forEach((m) => m.classList.add("on"));
      cine.classList.add("still");
    } else requestAnimationFrame(tick);
  }

  /* ── Header, reveal, year ───────────────────────────────────────────── */
  const top = document.querySelector(".top");
  const whats = document.querySelector(".whats");
  let formVisible = false; // floating button steps aside so it never covers "Send"
  // Header stays transparent for the whole opening film (both scroll directions),
  // and turns solid only once the page scrolls past the film's last frame.
  const filmEnd = () => (cine ? cine.offsetTop + cine.offsetHeight - innerHeight : 0);
  const onScroll = () => {
    top && top.classList.toggle("scrolled", scrollY > Math.max(24, filmEnd() + 8));
    whats && whats.classList.toggle("show", scrollY > innerHeight * 0.6 && !formVisible);
  };
  const formEl = document.querySelector(".form");
  if (formEl) new IntersectionObserver(([e]) => { formVisible = e.isIntersecting; onScroll(); }).observe(formEl);
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("seen"); io.unobserve(e.target); }
  }), { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
  document.querySelectorAll("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

  /* ── WhatsApp ───────────────────────────────────────────────────────── */
  const waNumber = String((S.whatsapp && S.whatsapp.number) || "").replace(/\D/g, "");
  const waLink = waNumber ? `https://wa.me/${waNumber}?text=${encodeURIComponent(S.whatsapp.message || "")}` : "";
  if (whats) {
    if (waLink) whats.href = waLink;
    else whats.remove(); // no number yet: no floating button
  }

  /* ── Contact channels: filled from config.js, "Coming soon" when empty ── */
  const email = String((S.contact && S.contact.email) || "").trim();
  const fb = String(S.facebook || "").trim();
  const fbLink = !fb ? "" : /^https?:\/\//.test(fb) ? fb : `https://facebook.com/${fb.replace(/^@/, "").replace(/^(www\.)?facebook\.com\//, "")}`;
  const links = { whatsapp: waLink, email: email ? `mailto:${email}` : "", facebook: fbLink };
  document.querySelectorAll("[data-channel]").forEach((el) => {
    const href = links[el.dataset.channel];
    const hint = el.querySelector("span");
    if (href) {
      const a = document.createElement("a");
      a.className = el.className;
      a.innerHTML = el.innerHTML;
      a.href = href;
      if (!href.startsWith("mailto:")) { a.target = "_blank"; a.rel = "noopener"; }
      el.replaceWith(a);
    } else {
      el.classList.add("soon");
      if (hint) hint.textContent = "Coming soon";
    }
  });

  /* ── Mobile menu ────────────────────────────────────────────────────── */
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
    document.querySelectorAll(".nav a").forEach((a) => a.addEventListener("click", () => toggle(false)));
  }

  /* ── Form → email ───────────────────────────────────────────────────── */
  const form = document.querySelector(".form");
  if (form && !email) {
    // No destination email yet: form stays visible but switched off
    const btn = form.querySelector("button[type=submit]");
    btn.disabled = true;
    const note = document.createElement("p");
    note.className = "form-note";
    note.textContent = "The form is being set up. Coming soon.";
    form.appendChild(note);
  }
  if (form && email) {
    const status = form.querySelector(".form-status");
    const btn = form.querySelector("button[type=submit]");
    const say = (txt, kind) => { status.textContent = txt; status.className = `form-status ${kind || ""}`; };

    form.addEventListener("submit", async (ev) => {
      ev.preventDefault();
      if (form.elements._honey.value) return; // bot
      let valid = true;
      form.querySelectorAll("[required]").forEach((f) => {
        const ok = f.type === "email" ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.value) : f.value.trim().length > 1;
        f.closest(".field").classList.toggle("error", !ok);
        if (!ok) valid = false;
      });
      if (!valid) return say("Check the highlighted fields.", "fail");

      const data = Object.fromEntries(new FormData(form));
      delete data._honey;
      const subject = S.contact.subject || `New enquiry through ${S.name || "the website"}`;
      let url, body;
      if (S.contact.web3formsKey) {
        url = "https://api.web3forms.com/submit";
        body = { access_key: S.contact.web3formsKey, subject, from_name: S.name, ...data };
      } else {
        url = `https://formsubmit.co/ajax/${encodeURIComponent(email)}`;
        body = { _subject: subject, _template: "table", _captcha: "false", ...data };
      }

      btn.disabled = true;
      say("Sending…");
      try {
        const r = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(body),
        });
        const j = await r.json().catch(() => ({}));
        if (!r.ok || j.success === false || j.success === "false") throw new Error(j.message || r.status);
        form.reset();
        say("Got it. I'll reply soon with how your site could work.", "ok");
      } catch (e) {
        console.warn("Form submission failed:", e);
        say("It didn't send. Please try again, or use another channel on this page.", "fail");
      } finally {
        btn.disabled = false;
      }
    });
  }

  /* ── Skeletons: each image shimmers until it has loaded ─────────────── */
  document.querySelectorAll(".shot-desk > img, .shot-phone > img, .photo > img, .deck-thumb > img").forEach((img) => {
    const done = () => img.classList.add("ld");
    if (img.complete && img.naturalWidth) done();
    else { img.addEventListener("load", done, { once: true }); img.addEventListener("error", done, { once: true }); }
  });

  /* ── Work deck: one card open, the others folded to the side ─────────── */
  document.querySelectorAll("[data-deck]").forEach((deck) => {
    const items = [...deck.querySelectorAll(".deck-item")];
    const wide = matchMedia("(min-width: 761px)");
    const open = (k, focus) => {
      items.forEach((it, i) => {
        const on = i === k;
        it.classList.toggle("is-open", on);
        it.querySelector(".deck-tab").setAttribute("aria-expanded", String(on));
        // Folded cards on desktop: their link is hidden, so keep it out of the tab order
        it.querySelector(".deck-panel").inert = wide.matches && !on;
      });
      if (focus) items[k].querySelector(".deck-panel").focus({ preventScroll: true });
    };
    items.forEach((it, i) => it.querySelector(".deck-tab").addEventListener("click", () => open(i, true)));
    const sync = () => open(Math.max(0, items.findIndex((it) => it.classList.contains("is-open"))), false);
    wide.addEventListener("change", sync);
    sync();
  });

  /* ── Section headings: enter at the centre, then slide into place (lusion.co) ── */
  const heads = document.querySelectorAll(".section .head h2, .cta-in h2, .page-head h1");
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
