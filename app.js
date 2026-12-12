/* Cagnotte — Équipe Multimédia · Paroisse Bethesda Bè
   Logique du site. Les données sont dans config.js. */
(() => {
  "use strict";
  const C = window.CAGNOTTE;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const EUR_RATE = 655.957; // parité fixe FCFA (XOF) ↔ euro

  const fmt = (n) => new Intl.NumberFormat("fr-FR").format(Math.round(n));
  const fcfa = (n) => `${fmt(n)} ${C.devise}`;
  const eur = (n) => (n / EUR_RATE).toLocaleString("fr-FR", { style: "currency", currency: "EUR" });
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const methods = C.paiements.filter((m) => m.actif !== false);
  const state = {
    amount: C.montantParDefaut,
    method: null,
    ref: "BB-" + Math.random().toString(36).slice(2, 7).toUpperCase(),
  };

  /* ---------- Icônes ---------- */
  const ICONS = {
    camera: '<path d="M3 8a2 2 0 0 1 2-2h2l1.5-2h7L17 6h2a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/><circle cx="12" cy="13" r="4"/>',
    mic: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4M8 22h8"/>',
    light: '<path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2Z"/>',
    laptop: '<rect x="4" y="4" width="16" height="11" rx="2"/><path d="M2 19h20M10 9l3 2-3 2Z"/>',
    tripod: '<rect x="8" y="2" width="8" height="5" rx="1"/><path d="M12 7v5M12 12 6 22M12 12l6 10M12 12v10"/>',
  };
  const icon = (k) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[k] || ICONS.camera}</svg>`;

  const BADGE = { flooz: "FL", mixx: "MX", carte: "CB", paypal: "PP", virement: "🏦", transfert: "⇄", especes: "💵" };
  const isLight = (hex) => {
    const h = hex.replace("#", "");
    const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
    return (r * 299 + g * 587 + b * 114) / 1000 > 160;
  };
  const logo = (m) => `<span class="logo${isLight(m.couleur) ? " light" : ""}" style="--c:${m.couleur}">${BADGE[m.id] || esc(m.nom.slice(0, 2).toUpperCase())}</span>`;

  /* ---------- Progression ---------- */
  function renderProgress() {
    const pct = Math.min(100, (C.collecte / C.objectif) * 100);
    const end = new Date(C.dateFin + "T23:59:59");
    const days = Math.max(0, Math.ceil((end - new Date()) / 864e5));
    $("#goal").textContent = fcfa(C.objectif);
    $("#donors").textContent = fmt(C.nombreDonateurs);
    $("#days").textContent = fmt(days);
    $("#remaining").textContent = fmt(Math.max(0, C.objectif - C.collecte));

    const circ = 2 * Math.PI * 52;
    requestAnimationFrame(() => setTimeout(() => {
      $("#ring-fg").style.strokeDashoffset = circ * (1 - pct / 100);
      $("#bar").style.width = pct + "%";
    }, 250));
    countUp($("#collected"), C.collecte, (v) => fcfa(v));
    countUp($("#pct"), pct, (v) => Math.round(v) + "%");
  }
  function countUp(el, to, f) {
    const t0 = performance.now(), dur = 1800;
    const step = (t) => {
      const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = f(to * e);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /* ---------- Bandeau des moyens de paiement ---------- */
  $("#pay-strip").innerHTML = methods.map((m) => `<li style="--dot:${m.couleur}">${esc(m.nom)}</li>`).join("");

  /* ---------- Besoins ---------- */
  $("#needs").innerHTML = C.besoins.map((b) => `
    <article class="need reveal">
      ${icon(b.icone)}
      <h3>${esc(b.nom)}</h3>
      <p>${esc(b.detail)}</p>
      <span class="price">${fcfa(b.prix)}</span>
    </article>`).join("");

  /* ---------- Mur des remerciements ---------- */
  $("#wall").innerHTML = C.donateurs.map((d) => {
    const anon = !d.nom || /^anonyme$/i.test(d.nom);
    const initials = anon ? "♥" : d.nom.split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
    return `<article class="thanks reveal">
      <header>
        <span class="avatar${anon ? " anon" : ""}">${esc(initials)}</span>
        <div><strong>${esc(anon ? "Donateur anonyme" : d.nom)}</strong><span class="amt">${fcfa(d.montant)}</span></div>
      </header>
      ${d.message ? `<p>« ${esc(d.message)} »</p>` : ""}
    </article>`;
  }).join("");

  /* ---------- Étape 1 : montant ---------- */
  const amountsEl = $("#amounts");
  amountsEl.innerHTML = C.montants.map((a) => `
    <button type="button" class="amount" role="radio" data-amount="${a}" aria-checked="${a === state.amount}">
      ${fmt(a)}<small>${C.devise} · ≈ ${eur(a)}</small>
    </button>`).join("");

  amountsEl.addEventListener("click", (e) => {
    const b = e.target.closest("[data-amount]");
    if (!b) return;
    $("#custom-amount").value = "";
    setAmount(+b.dataset.amount);
  });
  $("#custom-amount").addEventListener("input", (e) => {
    const v = parseInt(e.target.value, 10);
    setAmount(v > 0 ? v : 0);
  });
  function setAmount(v) {
    state.amount = v;
    $$(".amount", amountsEl).forEach((b) => b.setAttribute("aria-checked", +b.dataset.amount === v));
    $("#sum-1").textContent = v ? fcfa(v) : "—";
    $('[data-next="2"]').disabled = !(v >= 100);
  }
  setAmount(state.amount);

  /* ---------- Étape 2 : moyen de paiement ---------- */
  const methodsEl = $("#methods");
  methodsEl.innerHTML = methods.map((m) => `
    <button type="button" class="method" role="radio" aria-checked="false" data-method="${m.id}">
      ${logo(m)}
      <span><strong>${esc(m.nom)}</strong><small>${esc(m.sous || "")}</small></span>
      <span class="tick">✓</span>
    </button>`).join("");
  methodsEl.addEventListener("click", (e) => {
    const b = e.target.closest("[data-method]");
    if (!b) return;
    selectMethod(b.dataset.method);
  });
  methodsEl.addEventListener("dblclick", (e) => { if (e.target.closest("[data-method]")) go(3); });
  function selectMethod(id) {
    state.method = methods.find((m) => m.id === id);
    $$(".method", methodsEl).forEach((b) => b.setAttribute("aria-checked", b.dataset.method === id));
    $("#to-step-3").disabled = false;
  }

  /* ---------- Étape 3 : instructions ---------- */
  const copyRow = (label, value, cls = "") => `
    <p class="lbl">${label}</p>
    <div class="copy-row"><span class="${cls}">${esc(value)}</span><button type="button" class="copy-btn" data-copy="${esc(value)}">Copier</button></div>`;

  function renderInstructions() {
    const m = state.method, a = state.amount;
    const donor = $("#anon").checked ? "" : $("#donor-name").value.trim();
    let recap = `<p class="lbl">Montant</p><div class="amount-big">${fcfa(a)}</div><p style="margin:.2rem 0 0;color:rgba(255,255,255,.6)">≈ ${eur(a)}</p>`;
    let steps = "", extra = "";

    switch (m.type) {
      case "mobile": {
        const tel = "tel:" + m.ussd.replace(/#/g, "%23");
        recap += copyRow("Numéro du bénéficiaire", m.numero) + `<p class="lbl">Titulaire</p><div class="copy-row"><span>${esc(m.titulaire)}</span></div>`;
        steps = `
          <li>Composez <code>${esc(m.ussd)}</code> sur votre téléphone ${esc(m.nom)}.<div class="dial"><a class="btn btn-primary btn-sm" href="${tel}">📞 Composer ${esc(m.ussd)}</a></div></li>
          <li>Choisissez <strong>Transfert d'argent</strong> (ou « Envoyer de l'argent »).</li>
          <li>Entrez le numéro <strong>${esc(m.numero)}</strong> et le montant <strong>${fmt(a)}</strong>.</li>
          <li>Vérifiez que le nom affiché est bien <strong>${esc(m.titulaire)}</strong>, puis validez avec votre code secret.</li>
          <li>Faites une capture du SMS de confirmation et envoyez-la-nous via le bouton WhatsApp ci-dessous.</li>`;
        extra = `<div class="note">Vous êtes sur un autre réseau ? Vous pouvez aussi utiliser l'application ${esc(m.nom)} ou passer par un point de vente agréé.</div>`;
        break;
      }
      case "lien": {
        let url = m.lien;
        if (m.id === "paypal" && url) url = url.replace(/\/$/, "") + "/" + (a / EUR_RATE).toFixed(2) + "EUR";
        if (url) {
          recap += copyRow("Référence du don", state.ref, "ref");
          steps = `
            <li>Cliquez sur le bouton ci-dessous : vous serez redirigé vers la page de paiement sécurisée ${esc(m.nom)}.<div class="dial"><a class="btn btn-primary btn-sm" href="${esc(url)}" target="_blank" rel="noopener">Payer ${m.id === "paypal" ? eur(a) : fcfa(a)} →</a></div></li>
            <li>Indiquez la référence <code>${state.ref}</code> dans la note du paiement si possible.</li>
            <li>Une fois payé, envoyez-nous la confirmation via WhatsApp pour figurer sur le mur des remerciements.</li>`;
          if (m.id === "paypal") extra = `<div class="note">PayPal ne gère pas le franc CFA : le montant est converti en euros (${eur(a)}). PayPal permet généralement de payer aussi par carte Visa ou Mastercard.</div>`;
        } else {
          const pp = methods.find((x) => x.id === "paypal" && x.lien);
          steps = `<li>Le paiement direct par carte sera bientôt disponible sur ce site.</li>
            ${pp ? `<li>En attendant, vous pouvez payer par carte via PayPal.<div class="dial"><button type="button" class="btn btn-primary btn-sm" data-switch="paypal">Utiliser PayPal →</button></div></li>` : ""}
            <li>Vous pouvez aussi choisir Flooz, Mixx by Yas ou un virement bancaire.</li>`;
        }
        break;
      }
      case "banque":
        recap += copyRow("IBAN", m.iban) + copyRow("BIC / SWIFT", m.swift) + copyRow("Motif du virement", state.ref, "ref");
        steps = `
          <li>Depuis votre banque, créez un virement vers <strong>${esc(m.titulaire)}</strong> — ${esc(m.banque)}.</li>
          <li>Copiez l'IBAN et le code BIC/SWIFT ci-contre.</li>
          <li>Montant : <strong>${fcfa(a)}</strong> (≈ ${eur(a)} depuis l'étranger).</li>
          <li>Indiquez le motif <code>${state.ref}</code> pour que nous puissions identifier votre don.</li>
          <li>Envoyez l'avis de virement via WhatsApp.</li>`;
        break;
      case "transfert":
        recap += copyRow("Bénéficiaire", m.beneficiaire) + `<p class="lbl">Ville de retrait</p><div class="copy-row"><span>${esc(m.ville)}</span></div>`;
        steps = `
          <li>Rendez-vous en agence ou sur l'application Western Union, RIA ou MoneyGram.</li>
          <li>Bénéficiaire : <strong>${esc(m.beneficiaire)}</strong> — ${esc(m.ville)}.</li>
          <li>Montant : <strong>${fcfa(a)}</strong> (≈ ${eur(a)}).</li>
          <li><strong>Important :</strong> envoyez-nous le code de retrait (MTCN / PIN) via WhatsApp, sinon l'argent ne pourra pas être retiré.</li>`;
        break;
      case "especes":
        recap += `<p class="lbl">Où donner</p><div class="copy-row"><span>${esc(m.lieu)}</span></div>`;
        steps = `
          <li>Préparez votre don de <strong>${fcfa(a)}</strong>, idéalement sous enveloppe marquée « Multimédia ».</li>
          <li>Remettez-le à l'équipe multimédia : ${esc(m.lieu)}</li>
          <li>Un reçu vous sera remis. Vous pouvez aussi nous prévenir par WhatsApp.</li>`;
        break;
    }

    $("#instructions").innerHTML = `
      <div class="instr-head">${logo(m)}<div><h3>Payer avec ${esc(m.nom)}</h3><p>${esc(m.sous || "")}</p></div></div>
      <div class="instr-grid">
        <div class="recap">${recap}</div>
        <div><ol class="howto">${steps}</ol>${extra}</div>
      </div>`;

    const lines = [
      "Bonjour 🙏 Je viens de faire un don à la cagnotte de l'Équipe Multimédia — Paroisse Bethesda Bè.",
      `• Montant : ${fcfa(a)}`,
      `• Moyen : ${m.nom}`,
      `• Nom : ${donor || "Anonyme"}`,
    ];
    const msg = $("#donor-msg").value.trim();
    if (msg) lines.push(`• Message : ${msg}`);
    lines.push(`• Référence : ${state.ref}`, "", "Je joins la preuve de paiement.");
    const wa = $("#wa-confirm");
    wa.href = `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(lines.join("\n"))}`;
    wa.lastChild.textContent = m.type === "especes" ? " Prévenir l'équipe sur WhatsApp" : " J'ai payé — envoyer la preuve";
  }

  /* ---------- Navigation entre étapes ---------- */
  function go(n) {
    if (n === 3 && !state.method) return;
    if (n === 3) renderInstructions();
    $$("[data-step]").forEach((p) => (p.hidden = +p.dataset.step !== n));
    $$("[data-step-dot]").forEach((d) => {
      const k = +d.dataset.stepDot;
      d.classList.toggle("active", k === n);
      d.classList.toggle("done", k < n);
    });
    const top = $("#don").getBoundingClientRect().top + scrollY - 70;
    if (Math.abs(scrollY - top) > 200) scrollTo({ top, behavior: "smooth" });
  }
  document.addEventListener("click", async (e) => {
    const t = e.target.closest("[data-next],[data-prev],[data-copy],[data-share],[data-switch]");
    if (!t) return;
    if (t.dataset.next) go(+t.dataset.next);
    else if (t.dataset.prev) go(+t.dataset.prev);
    else if (t.dataset.switch) { selectMethod(t.dataset.switch); go(3); }
    else if (t.dataset.copy !== undefined) {
      try { await navigator.clipboard.writeText(t.dataset.copy); } catch { fallbackCopy(t.dataset.copy); }
      t.textContent = "Copié ✓"; t.classList.add("ok");
      setTimeout(() => { t.textContent = "Copier"; t.classList.remove("ok"); }, 1600);
    } else if (t.hasAttribute("data-share")) share();
  });
  function fallbackCopy(txt) {
    const ta = Object.assign(document.createElement("textarea"), { value: txt });
    document.body.append(ta); ta.select(); document.execCommand("copy"); ta.remove();
  }

  async function share() {
    const data = {
      title: "Cagnotte · Équipe Multimédia Bethesda Bè",
      text: "Soutenons l'équipe multimédia de la Paroisse Bethesda Bè 🎥🙏",
      url: location.href.split("#")[0],
    };
    if (navigator.share) { try { await navigator.share(data); } catch {} return; }
    try { await navigator.clipboard.writeText(data.url); toast("Lien copié ! Partagez-le sur WhatsApp 🧡"); }
    catch { window.open(`https://wa.me/?text=${encodeURIComponent(data.text + " " + data.url)}`, "_blank"); }
  }
  let toastT;
  function toast(msg) {
    const el = $("#toast");
    el.textContent = msg; el.classList.add("show");
    clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove("show"), 2600);
  }

  /* ---------- Animations au défilement ---------- */
  const io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
  }), { threshold: 0.12 });
  $$(".reveal").forEach((el, i) => { el.style.transitionDelay = (i % 5) * 70 + "ms"; io.observe(el); });

  // Cache le bouton flottant quand la section don est visible
  const fab = $(".fab");
  new IntersectionObserver(([en]) => fab.classList.toggle("hide", en.isIntersecting), { threshold: 0.1 }).observe($("#don"));

  $("#year").textContent = new Date().getFullYear();
  renderProgress();
})();
