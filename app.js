/* Dons — Équipe Multimédia · Paroisse Bethesda Bè
   Logique du site. Les données sont dans config.js. */
(() => {
  "use strict";
  const C = window.DONS;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  const fmt = (n) => new Intl.NumberFormat("fr-FR").format(Math.round(n));
  const fcfa = (n) => `${fmt(n)} ${C.devise}`;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const methods = C.paiements.filter((m) => m.actif !== false);
  const state = {
    amount: 0,
    method: null,
    ref: "",
    refKey: "",
  };
  const newRef = () => "BB-" + Math.random().toString(36).slice(2, 7).toUpperCase();

  /* ---------- Icônes ---------- */
  const ICONS = {
    camera: '<path d="M3 8a2 2 0 0 1 2-2h2l1.5-2h7L17 6h2a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/><circle cx="12" cy="13" r="4"/>',
    mic: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4M8 22h8"/>',
    light: '<path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2Z"/>',
    laptop: '<rect x="4" y="4" width="16" height="11" rx="2"/><path d="M2 19h20M10 9l3 2-3 2Z"/>',
    tripod: '<rect x="8" y="2" width="8" height="5" rx="1"/><path d="M12 7v5M12 12 6 22M12 12l6 10M12 12v10"/>',
  };
  const icon = (k) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[k] || ICONS.camera}</svg>`;

  const BADGE = { flooz: "FL", mixx: "MX", virement: "🏦", transfert: "⇄" };
  const isLight = (hex) => {
    const h = hex.replace("#", "");
    const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
    return (r * 299 + g * 587 + b * 114) / 1000 > 160;
  };
  const logo = (m) => `<span class="logo${isLight(m.couleur) ? " light" : ""}" style="--c:${m.couleur}">${BADGE[m.id] || esc(m.nom.slice(0, 2).toUpperCase())}</span>`;

  /* ---------- Compteur animé ---------- */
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

  /* ---------- Réseaux sociaux ---------- */
  const SOCIAL = {
    tiktok: {
      nom: "TikTok", desc: "Teasers, invitations et moments forts", cta: "Voir sur TikTok",
      svg: '<path d="M12.53.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03a10.4 10.4 0 0 1-5.82-1.9c-.01 2.92.01 5.84-.02 8.75a7.6 7.6 0 0 1-1.35 3.94 7.5 7.5 0 0 1-5.91 3.21 7.4 7.4 0 0 1-4.08-1.03A7.6 7.6 0 0 1 1.6 17.25c-.02-.5-.03-1-.01-1.49a7.6 7.6 0 0 1 8.73-6.68c.02 1.48-.04 2.96-.04 4.44a3.4 3.4 0 0 0-4.38 2.12c-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87a3.3 3.3 0 0 0 2.77-1.61c.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07Z"/>',
    },
    youtube: {
      nom: "YouTube", desc: "Cultes, prédications et louanges", cta: "Voir la chaîne",
      svg: '<path fill-rule="evenodd" d="M21.6 7.2a2.8 2.8 0 0 0-2-2C17.9 4.7 12 4.7 12 4.7s-5.9 0-7.6.5a2.8 2.8 0 0 0-2 2A29 29 0 0 0 2 12a29 29 0 0 0 .4 4.8 2.8 2.8 0 0 0 2 2c1.7.5 7.6.5 7.6.5s5.9 0 7.6-.5a2.8 2.8 0 0 0 2-2A29 29 0 0 0 22 12a29 29 0 0 0-.4-4.8ZM10 15.1V8.9l5.2 3.1Z"/>',
    },
    facebook: {
      nom: "Facebook", desc: "Directs, vidéos et actualités", cta: "Voir sur Facebook",
      svg: '<path d="M24 12.07C24 5.41 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.04V9.41c0-3.02 1.8-4.7 4.54-4.7 1.31 0 2.68.24 2.68.24v2.97h-1.5c-1.5 0-1.96.93-1.96 1.89v2.26h3.32l-.53 3.5h-2.8V24C19.62 23.1 24 18.1 24 12.07Z"/>',
    },
  };
  const socials = Object.entries(C.reseaux || {}).filter(([k, url]) => url && SOCIAL[k]);
  const sIcon = (k) => `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${SOCIAL[k].svg}</svg>`;
  $("#social-links").innerHTML = socials.map(([k, url]) => `
    <a class="s-card s-${k} reveal" href="${esc(url)}" target="_blank" rel="noopener">
      <span class="s-icon">${sIcon(k)}</span>
      <span class="s-text"><strong>${SOCIAL[k].nom}</strong><small>${SOCIAL[k].desc}</small></span>
      <span class="s-cta">${SOCIAL[k].cta} <span aria-hidden="true">↗</span></span>
    </a>`).join("");
  $("#footer-social").innerHTML = socials.map(([k, url]) =>
    `<a href="${esc(url)}" target="_blank" rel="noopener" aria-label="${SOCIAL[k].nom}" title="${SOCIAL[k].nom}">${sIcon(k)}</a>`).join("");

  /* ---------- Dons en espèces : trésorier ---------- */
  const T = C.tresorier || {};
  const tNom = (T.nom || "").trim(), tTel = (T.telephone || "").trim();
  const tDigits = tTel.replace(/[^\d+]/g, "");
  $("#cash-card").innerHTML = `
    <div class="cash-icon" aria-hidden="true">💵</div>
    <div class="cash-text">
      <h3>Vous préférez donner en espèces ?</h3>
      <p>Rencontrez directement le <strong>trésorier du groupe multimédia</strong> à la paroisse : il vous remettra un reçu.</p>
    </div>
    <div class="cash-contact">
      <span class="cash-name">${esc(tNom || "Trésorier du groupe")}</span>
      ${tTel ? `<a class="cash-tel" href="tel:${esc(tDigits)}">📞 ${esc(tTel)}</a>` : `<span class="cash-tel muted">Numéro bientôt disponible</span>`}
    </div>`;

  /* ---------- Mur des remerciements (mise à jour automatique) ---------- */
  const JOURS = C.dureeAffichageJours || 30;
  const DUREE = JOURS * 864e5;
  const MIN = C.montantMinimum || 1000;
  const ts = (d) => (d ? Date.parse(d) || 0 : 0);
  const recent = (d) => Date.now() - ts(d.date) < DUREE;
  $("#nb-methods").textContent = methods.length;
  $("#min-don").textContent = fmt(MIN);

  let remote = { dons: [], total: 0, nombre: 0 };
  let lastWall = "", lastTotal = -1;
  const seen = new Set();

  function relTime(iso) {
    const d = Math.floor((Date.now() - ts(iso)) / 864e5);
    return d <= 0 ? "aujourd'hui" : d === 1 ? "hier" : `il y a ${d} jours`;
  }
  function wallEntries() {
    const manuels = (C.donateurs || []).filter((d) => d.permanent || (d.date && recent(d)));
    const enLigne = remote.dons.filter(recent);
    return [...manuels, ...enLigne].sort((a, b) =>
      (b.permanent ? 1 : 0) - (a.permanent ? 1 : 0) || ts(b.date) - ts(a.date));
  }
  function card(d) {
    const anon = !d.nom || /^anonyme$/i.test(d.nom);
    const initials = anon ? "♥" : d.nom.split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
    const avatar = d.paroisse
      ? `<span class="avatar avatar-logo"><img src="assets/logo.png" alt="" width="42" height="42" /></span>`
      : `<span class="avatar${anon ? " anon" : ""}">${esc(initials)}</span>`;
    const key = `${d.nom}|${d.montant}|${d.date}`;
    const isNew = !seen.has(key);
    seen.add(key);
    return `<article class="thanks${d.paroisse ? " thanks-paroisse" : ""}${isNew ? " pop" : ""}">
      <header>
        ${avatar}
        <div><strong>${esc(anon ? "Donateur anonyme" : d.nom)}</strong>${d.montant ? `<span class="amt">${fcfa(d.montant)}</span>` : ""}</div>
        ${d.date && !d.permanent ? `<time datetime="${esc(d.date)}">${relTime(d.date)}</time>` : ""}
      </header>
      ${d.message ? `<p>« ${esc(d.message)} »</p>` : ""}
    </article>`;
  }
  function renderWall() {
    const list = wallEntries();
    const sig = JSON.stringify(list);
    if (sig !== lastWall) {
      lastWall = sig;
      $("#wall").innerHTML = list.map(card).join("");
      const dated = list.filter((d) => d.date && !d.permanent).slice(0, 3);
      const top = dated.length ? dated : list.slice(0, 2);
      $("#recent").innerHTML = top.length
        ? top.map((d) => `<li><span>${esc(!d.nom || /^anonyme$/i.test(d.nom) ? "Donateur anonyme" : d.nom)}</span><em>${d.montant ? fcfa(d.montant) : d.date ? relTime(d.date) : "Merci !"}</em></li>`).join("")
        : `<li class="empty">Soyez le premier à faire un don 🧡</li>`;
    }
    // Statistiques : tous les dons validés (pas seulement ceux affichés).
    const manuels = C.donateurs || [];
    const total = remote.total + manuels.reduce((t, d) => t + (+d.montant || 0), 0);
    $("#donors").textContent = fmt(remote.nombre + manuels.length);
    if (total !== lastTotal) {
      const first = lastTotal < 0;
      lastTotal = total;
      $("#total-label").textContent = total > 0 ? "Total des dons reçus" : "Chaque don compte";
      if (total <= 0) $("#total").textContent = "Merci 🙏";
      else if (first) countUp($("#total"), total, fcfa);
      else $("#total").textContent = fcfa(total);
    }
  }
  async function loadDons() {
    if (!C.urlDons) return;
    try {
      const url = C.urlDons + (C.urlDons.includes("?") ? "&" : "?") + "t=" + Date.now();
      const j = await (await fetch(url, { cache: "no-store" })).json();
      if (j && j.ok) {
        remote = { dons: Array.isArray(j.dons) ? j.dons : [], total: +j.total || 0, nombre: +j.nombre || 0 };
        renderWall();
      }
    } catch (err) {
      console.warn("Mur des dons : chargement impossible.", err);
    }
  }
  renderWall();
  loadDons();
  if (C.urlDons) {
    setInterval(loadDons, (C.actualisationSecondes || 120) * 1000);
    document.addEventListener("visibilitychange", () => { if (!document.hidden) loadDons(); });
  }

  // Le don déclaré est envoyé à la Google Sheet ("à valider" par le trésorier).
  function declarerDon() {
    if (!C.urlDons || !state.method) return;
    const body = JSON.stringify({
      reference: state.ref,
      montant: state.amount,
      moyen: state.method.nom,
      nom: $("#donor-name").value.trim(),
      anonyme: $("#anon").checked,
      message: $("#donor-msg").value.trim(),
    });
    const sent = navigator.sendBeacon && navigator.sendBeacon(C.urlDons, new Blob([body], { type: "text/plain;charset=UTF-8" }));
    if (!sent) fetch(C.urlDons, { method: "POST", mode: "no-cors", body, headers: { "Content-Type": "text/plain;charset=UTF-8" } }).catch(() => {});
  }
  $("#wa-confirm").addEventListener("click", () => {
    declarerDon();
    toast("Merci 🙏 Votre don apparaîtra sur le mur dès sa confirmation par le trésorier.", 5000);
  });

  /* ---------- Étape 1 : montant ---------- */
  const amountInput = $("#custom-amount");
  amountInput.min = MIN;
  amountInput.addEventListener("input", () => {
    const v = parseInt(amountInput.value, 10);
    setAmount(v > 0 ? v : 0);
  });
  amountInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && state.amount >= MIN) go(2);
  });
  function setAmount(v) {
    state.amount = v;
    const ok = v >= MIN;
    const tooLow = v > 0 && !ok;
    $("#sum-1").textContent = ok ? fcfa(v) : "—";
    $('[data-next="2"]').disabled = !ok;
    amountInput.classList.toggle("invalid", tooLow);
    const hint = $("#amount-hint");
    hint.classList.toggle("error", tooLow);
    hint.textContent = tooLow ? `Le montant doit être d'au moins ${fcfa(MIN)}.` : `Montant minimum : ${fcfa(MIN)}`;
  }
  setAmount(0);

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
    let recap = `<p class="lbl">Montant</p><div class="amount-big">${fcfa(a)}</div>`;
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
      case "banque":
        recap += copyRow("IBAN", m.iban) + copyRow("BIC / SWIFT", m.swift) + copyRow("Motif du virement", state.ref, "ref");
        steps = `
          <li>Depuis votre banque, créez un virement vers <strong>${esc(m.titulaire)}</strong> — ${esc(m.banque)}.</li>
          <li>Copiez l'IBAN et le code BIC/SWIFT ci-contre.</li>
          <li>Montant : <strong>${fcfa(a)}</strong>.</li>
          <li>Indiquez le motif <code>${state.ref}</code> pour que nous puissions identifier votre don.</li>
          <li>Envoyez l'avis de virement via WhatsApp.</li>`;
        break;
      case "transfert":
        recap += copyRow("Bénéficiaire", m.beneficiaire) + `<p class="lbl">Ville de retrait</p><div class="copy-row"><span>${esc(m.ville)}</span></div>`;
        steps = `
          <li>Rendez-vous en agence ou sur l'application Western Union, RIA ou MoneyGram.</li>
          <li>Bénéficiaire : <strong>${esc(m.beneficiaire)}</strong> — ${esc(m.ville)}.</li>
          <li>Montant : <strong>${fcfa(a)}</strong>.</li>
          <li><strong>Important :</strong> envoyez-nous le code de retrait (MTCN / PIN) via WhatsApp, sinon l'argent ne pourra pas être retiré.</li>`;
        break;
    }

    $("#instructions").innerHTML = `
      <div class="instr-head">${logo(m)}<div><h3>Payer avec ${esc(m.nom)}</h3><p>${esc(m.sous || "")}</p></div></div>
      <div class="instr-grid">
        <div class="recap">${recap}</div>
        <div><ol class="howto">${steps}</ol>${extra}</div>
      </div>`;

    const lines = [
      "Bonjour 🙏 Je viens de faire un don à l'Équipe Multimédia — Paroisse Bethesda Bè.",
      `• Montant : ${fcfa(a)}`,
      `• Moyen : ${m.nom}`,
      `• Nom : ${donor || "Anonyme"}`,
    ];
    const msg = $("#donor-msg").value.trim();
    if (msg) lines.push(`• Message : ${msg}`);
    lines.push(`• Référence : ${state.ref}`, "", "Je joins la preuve de paiement.");
    const wa = $("#wa-confirm");
    wa.href = `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(lines.join("\n"))}`;
  }

  /* ---------- Navigation entre étapes ---------- */
  function go(n) {
    if (n === 3 && !state.method) return;
    if (n === 3) {
      // Une nouvelle référence par don (montant, moyen ou nom différents).
      const key = [state.amount, state.method.id, $("#donor-name").value.trim(), $("#anon").checked, $("#donor-msg").value.trim()].join("|");
      if (key !== state.refKey) { state.refKey = key; state.ref = newRef(); }
      renderInstructions();
    }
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
    const t = e.target.closest("[data-next],[data-prev],[data-copy],[data-share]");
    if (!t) return;
    if (t.dataset.next) go(+t.dataset.next);
    else if (t.dataset.prev) go(+t.dataset.prev);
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
      title: "Faire un don · Équipe Multimédia Bethesda Bè",
      text: "Soutenons l'équipe multimédia de la Paroisse Bethesda Bè par un don 🎥🙏",
      url: location.href.split("#")[0],
    };
    if (navigator.share) { try { await navigator.share(data); } catch {} return; }
    try { await navigator.clipboard.writeText(data.url); toast("Lien copié ! Partagez-le sur WhatsApp 🧡"); }
    catch { window.open(`https://wa.me/?text=${encodeURIComponent(data.text + " " + data.url)}`, "_blank"); }
  }
  let toastT;
  function toast(msg, ms = 2600) {
    const el = $("#toast");
    el.textContent = msg; el.classList.add("show");
    clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove("show"), ms);
  }

  /* ---------- Animations au défilement ---------- */
  const io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
  }), { threshold: 0.12 });
  $$(".reveal").forEach((el, i) => { el.style.transitionDelay = (i % 5) * 70 + "ms"; io.observe(el); });

  // Cache le bouton flottant quand la section don est visible
  const fab = $(".fab");
  // … et quand le pied de page est visible (pour ne rien cacher).
  const fabHiders = new Map();
  const fabIO = new IntersectionObserver((entries) => {
    entries.forEach((en) => fabHiders.set(en.target, en.isIntersecting));
    fab.classList.toggle("hide", [...fabHiders.values()].some(Boolean));
  }, { threshold: 0.05 });
  [$("#don"), $(".footer")].forEach((el) => fabIO.observe(el));

  $("#year").textContent = new Date().getFullYear();
})();
