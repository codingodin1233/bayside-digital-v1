(() => {
  const S = window.SITE || {};
  const reduzir = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const celular = matchMedia("(max-width: 760px)").matches;


  /* ── Scrolling that plays the video ─────────────────────────────────────────── */
  const cine = document.querySelector(".cine");
  const canvas = cine && cine.querySelector(".cine-canvas");
  if (cine && canvas && S.frames && S.frames.total) {
    const ctx = canvas.getContext("2d");
    const total = S.frames.total;
    const padrao = celular ? S.frames.mobile : S.frames.desktop;
    const src = (i) => padrao.replace("{n}", String(i + 1).padStart(4, "0"));
    const quadros = new Array(total);
    const momentos = [...cine.querySelectorAll(".momento")];
    let alvo = 0, atual = 0, desenhado = -1;

    const carregar = (i) => {
      if (quadros[i]) return quadros[i];
      const img = new Image();
      img.decoding = "async";
      img.src = src(i);
      img.onload = () => { if (Math.round(atual) === i || desenhado === -1) desenhar(i, true); };
      return (quadros[i] = img);
    };

    // Load in passes (1 every 8, then 1 every 4…) to cover the entire film early
    carregar(0);
    if (!reduzir) {
      const fila = [];
      for (const passo of [8, 4, 2, 1]) for (let i = 0; i < total; i += passo) if (!fila.includes(i)) fila.push(i);
      let k = 0;
      const lote = () => { for (let n = 0; n < 6 && k < fila.length; n++) carregar(fila[k++]); if (k < fila.length) setTimeout(lote, 40); };
      lote();
    }

    const pronto = (i) => quadros[i] && quadros[i].complete && quadros[i].naturalWidth;
    const maisProximo = (i) => {
      for (let d = 0; d < total; d++) {
        if (pronto(i - d)) return i - d;
        if (pronto(i + d)) return i + d;
      }
      return -1;
    };

    const ajustar = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(canvas.clientWidth * dpr);
      canvas.height = Math.round(canvas.clientHeight * dpr);
      desenhado = -1;
      desenhar(Math.round(atual), true);
    };

    function desenhar(i, forcar) {
      const j = maisProximo(i);
      if (j < 0 || (j === desenhado && !forcar)) return;
      const img = quadros[j];
      const cw = canvas.width, ch = canvas.height;
      const escala = Math.max(cw / img.naturalWidth, ch / img.naturalHeight); // "cover"
      const w = img.naturalWidth * escala, h = img.naturalHeight * escala;
      ctx.drawImage(img, (cw - w) / 2, (ch - h) / 2, w, h);
      desenhado = j;
    }

    const progresso = () => {
      const r = cine.getBoundingClientRect();
      const curso = cine.offsetHeight - innerHeight;
      return Math.min(1, Math.max(0, -r.top / (curso || 1)));
    };

    const atualizarMomentos = (p) => {
      for (const m of momentos) {
        const de = parseFloat(m.dataset.de || 0), ate = parseFloat(m.dataset.ate || 1);
        m.classList.toggle("ativo", p >= de && (p < ate || (ate >= 1 && p >= 1)));
      }
      cine.classList.toggle("andou", p > 0.02);
    };

    const quadro = () => {
      alvo = progresso() * (total - 1);
      atual += (alvo - atual) * 0.18; // smooths: film feeling, not slide
      if (Math.abs(alvo - atual) < 0.05) atual = alvo;
      desenhar(Math.round(atual));
      atualizarMomentos(atual / (total - 1));
      requestAnimationFrame(quadro);
    };

    addEventListener("resize", ajustar);
    ajustar();
    if (reduzir) atualizarMomentos(0);
    else requestAnimationFrame(quadro);
  }

  /*  ── Light parallax in the arts ────────────────────────────────────────────  */
  const artes = reduzir ? [] : [...document.querySelectorAll(".arte")];
  if (artes.length) {
    const mover = () => {
      for (const a of artes) {
        const r = a.parentElement.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) continue;
        const c = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
        a.style.transform = `translate3d(0, ${(c * -60).toFixed(1)}px, 0) scale(1.08)`;
      }
    };
    addEventListener("scroll", () => requestAnimationFrame(mover), { passive: true });
    mover();
  }

  /*  ── Top, reveal and year ────────────────────────────────────────────────  */
  const topo = document.querySelector(".topo");
  const whats = document.querySelector(".whats");
  let formNaTela = false; // the floating button retracts so as not to cover the "Send"
  const aoRolar = () => {
    topo && topo.classList.toggle("rolou", scrollY > 40);
    whats && whats.classList.toggle("visivel", scrollY > innerHeight * 0.6 && !formNaTela);
  };
  const formEl = document.querySelector(".form");
  if (formEl) new IntersectionObserver(([e]) => { formNaTela = e.isIntersecting; aoRolar(); }).observe(formEl);
  addEventListener("scroll", aoRolar, { passive: true });
  aoRolar();

  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("visto"); io.unobserve(e.target); }
  }), { threshold: 0.18 });
  document.querySelectorAll(".revelar").forEach((el) => io.observe(el));
  document.querySelectorAll("[data-ano]").forEach((el) => (el.textContent = new Date().getFullYear()));

  /*  ── WhatsApp ───────────────────────────────────────────────────────────  */
  const numWhats = String((S.whatsapp && S.whatsapp.numero) || "").replace(/\D/g, "");
  const linkWhats = numWhats ? `https://wa.me/${numWhats}?text=${encodeURIComponent(S.whatsapp.mensagem || "")}` : "";
  if (whats) {
    if (linkWhats) whats.href = linkWhats;
    else whats.remove(); // no number yet: no floating button
  }

  /*  ── Contact channels (Contact page): filled from config.js, "Coming soon" when empty ──  */
  const emailDestino = String((S.contato && S.contato.email) || "").trim();
  const fb = String(S.facebook || "").trim();
  const linkFb = !fb ? "" : /^https?:\/\//.test(fb) ? fb : `https://facebook.com/${fb.replace(/^@/, "").replace(/^(www\.)?facebook\.com\//, "")}`;
  const canais = { whatsapp: linkWhats, email: emailDestino ? `mailto:${emailDestino}` : "", facebook: linkFb };
  document.querySelectorAll("[data-canal]").forEach((el) => {
    const href = canais[el.dataset.canal];
    const dica = el.querySelector("span");
    if (href) {
      const a = document.createElement("a");
      a.className = el.className;
      a.innerHTML = el.innerHTML;
      a.href = href;
      if (!href.startsWith("mailto:")) { a.target = "_blank"; a.rel = "noopener"; }
      el.replaceWith(a);
    } else {
      el.classList.add("em-breve");
      if (dica) dica.textContent = "Coming soon";
    }
  });

  /*  ── Mobile menu ───────────────────────────────────────────────────────  */
  const menuBotao = document.querySelector(".menu-botao");
  if (topo && menuBotao) {
    const alternar = (abrir) => {
      topo.classList.toggle("aberto", abrir);
      menuBotao.setAttribute("aria-expanded", String(abrir));
      menuBotao.querySelector("span").textContent = abrir ? "Close" : "Menu";
      document.body.style.overflow = abrir ? "hidden" : "";
    };
    menuBotao.addEventListener("click", () => alternar(!topo.classList.contains("aberto")));
    addEventListener("keydown", (e) => { if (e.key === "Escape" && topo.classList.contains("aberto")) { alternar(false); menuBotao.focus(); } });
    document.querySelectorAll(".menu a").forEach((a) => a.addEventListener("click", () => alternar(false)));
  }

  /*  ── Cursor light: small warm light source that follows the mouse ─────────  */
  if (!reduzir && matchMedia("(hover: hover) and (pointer: fine)").matches) {
    const luz = document.createElement("div");
    luz.className = "luz";
    luz.setAttribute("aria-hidden", "true");
    document.body.appendChild(luz);
    let lx = innerWidth / 2, ly = innerHeight / 2, x = lx, y = ly, rodando = false;
    const seguir = () => {
      x += (lx - x) * 0.2; y += (ly - y) * 0.2; // slight lag: feels like light, not a pointer
      luz.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      if (Math.abs(lx - x) > 0.3 || Math.abs(ly - y) > 0.3) requestAnimationFrame(seguir);
      else rodando = false;
    };
    addEventListener("pointermove", (e) => {
      lx = e.clientX; ly = e.clientY;
      luz.classList.add("ligada");
      if (!rodando) { rodando = true; requestAnimationFrame(seguir); }
    }, { passive: true });
    document.documentElement.addEventListener("pointerleave", () => luz.classList.remove("ligada"));
  }

  /*  ── Form → e-mail ────────────────────────────────────────────────  */
  const form = document.querySelector(".form");
  if (form && S.contato && !emailDestino) {
    // No destination e-mail yet: keep the form visible but switched off
    const botaoForm = form.querySelector("button[type=submit]");
    botaoForm.disabled = true;
    botaoForm.classList.add("indisponivel");
    const aviso = document.createElement("p");
    aviso.className = "form-aviso campo--inteiro";
    aviso.textContent = "The form is being set up. Coming soon.";
    form.appendChild(aviso);
  }
  if (form && S.contato && emailDestino) {
    const status = form.querySelector(".form-status");
    const botao = form.querySelector("button[type=submit]");
    const avisar = (txt, tipo) => { status.textContent = txt; status.className = `form-status campo--inteiro ${tipo || ""}`; };

    form.addEventListener("submit", async (ev) => {
      ev.preventDefault();
      if (form.elements._honey.value) return; // robot
      let valido = true;
      form.querySelectorAll("[required]").forEach((c) => {
        const ok = c.type === "email" ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.value) : c.value.trim().length > 1;
        c.closest(".campo").classList.toggle("erro", !ok);
        if (!ok) valido = false;
      });
      if (!valido) return avisar("Check the highlighted fields.", "falha");

      const dados = Object.fromEntries(new FormData(form));
      delete dados._honey;
      const assunto = S.contato.assunto || `New contact through the website ${S.nome || ""}`;
      let url, corpo;
      if (S.contato.web3formsChave) {
        url = "https://api.web3forms.com/submit";
        corpo = { access_key: S.contato.web3formsChave, subject: assunto, from_name: S.nome, ...dados };
      } else {
        url = `https://formsubmit.co/ajax/${encodeURIComponent(S.contato.email)}`;
        corpo = { _subject: assunto, _template: "table", _captcha: "false", ...dados };
      }

      botao.disabled = true;
      avisar("Sending…");
      try {
        const r = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(corpo),
        });
        const j = await r.json().catch(() => ({}));
        if (!r.ok || j.success === false || j.success === "false") throw new Error(j.message || r.status);
        form.reset();
        avisar("We have received your contact. We will speak with you soon.", "ok");
      } catch (e) {
        console.warn("Form submission failed:", e);
        avisar("It was not possible to send now. Contact us on WhatsApp.", "falha");
      } finally {
        botao.disabled = false;
      }
    });
  }
})();
