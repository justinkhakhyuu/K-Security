// ===== Khakhu's Eye =====

const WHATSAPP_NUMBER = "27823066977";

const EMAIL = "justinkhakhu9@gmail.com";

// Pre-filled messages per product
const MESSAGES = {
  "Solar Powered Camera":
    "Hi Khakhu's Eye! I'm interested in the Solar Powered Camera. Could you share more info and pricing?",
  "Electric Powered Camera":
    "Hi Khakhu's Eye! I'm interested in the Electric Powered Camera. Could you share more info and pricing?",
  "general enquiry":
    "Hi Khakhu's Eye! I'd like to enquire about your security cameras.",
};

document.querySelectorAll("[data-product]").forEach((link) => {
  const msg = MESSAGES[link.dataset.product] || MESSAGES["general enquiry"];
  link.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
});

const emailBtn = document.getElementById("email-btn");
if (EMAIL) {
  emailBtn.href = `mailto:${EMAIL}?subject=${encodeURIComponent("Camera enquiry")}`;
  emailBtn.hidden = false;
}

document.getElementById("year").textContent = new Date().getFullYear();

if ("IntersectionObserver" in window) {
  document.documentElement.classList.add("js");
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("in");
      io.unobserve(e.target);
    });
  }, { threshold: 0.15 });
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
}

// ===== Product detail modal =====
const GALLERIES = {
  solar: {
    tag: "No wiring",
    title: "Solar Powered Camera",
    desc: "Charges in the day, records through the night. No plug point needed — perfect for gates, yards and outbuildings, and it keeps working when the power is out.",
    size: "About the size of a 2L cooldrink bottle — roughly 20 cm tall including antennas. Solar panel sits on top. Exact size varies slightly by model.",
    box: [
      "Solar PTZ camera (panel built in)",
      "Mounting bracket & strap — wall, pole or tree",
      "Screw pack",
      "USB charging cable",
      "User manual",
    ],
    imgs: [
      { src: "images/solar-camera.jpg", alt: "Solar camera being installed on a wall" },
      { src: "images/solar-2.jpg", alt: "Solar camera mounted on a tree overlooking a field" },
      { src: "images/solar-3.jpg", alt: "Solar camera on a wall with built-in solar panel" },
      { src: "images/solar-4.jpg", alt: "Watching the camera feed on the Yoosee app" },
    ],
    product: "Solar Powered Camera",
  },
  electric: {
    tag: "24/7 power",
    title: "Electric Powered Camera",
    desc: "Plugs into the mains for nonstop monitoring. Set it up once and leave it running — a steady choice for spots close to a plug point.",
    size: "About the size of a 2L cooldrink bottle — roughly 20 cm tall including antennas. Exact size varies slightly by model.",
    box: [
      "PTZ security camera",
      "Power adapter & cable",
      "Mounting bracket",
      "Screw pack",
      "User manual",
    ],
    imgs: [
      { src: "images/electric-camera.jpg", alt: "Electric camera mounted on an outside wall" },
      { src: "images/electric-2.jpg", alt: "Camera on a pole with live view on the Yoosee app" },
      { src: "images/electric-3.jpg", alt: "Two-way audio — talking to a visitor at the door" },
      { src: "images/electric-4.jpg", alt: "Wide garden view from the camera" },
    ],
    product: "Electric Powered Camera",
  },
};

const modal = document.getElementById("product-modal");
const modalImg = document.getElementById("modal-img");
const modalThumbs = document.getElementById("modal-thumbs");
const modalWa = document.getElementById("modal-wa");
let lastFocus = null;
let currentImgs = [];
let currentIdx = 0;
let lastGallery = null;

function showImg(i) {
  const n = currentImgs.length;
  currentIdx = (i + n) % n;
  const img = currentImgs[currentIdx];
  modalImg.src = img.src;
  modalImg.alt = img.alt;
  document.getElementById("modal-count").textContent = `${currentIdx + 1} / ${n}`;
  modalThumbs.querySelectorAll("button").forEach((x, j) => x.classList.toggle("active", j === currentIdx));
}

modal.querySelectorAll(".modal-nav").forEach((b) =>
  b.addEventListener("click", () => showImg(currentIdx + Number(b.dataset.dir)))
);

let touchX = null;
const stage = modal.querySelector(".modal-stage");
stage.addEventListener("touchstart", (e) => { touchX = e.touches[0].clientX; }, { passive: true });
stage.addEventListener("touchend", (e) => {
  if (touchX === null) return;
  const dx = e.changedTouches[0].clientX - touchX;
  if (Math.abs(dx) > 40) showImg(currentIdx + (dx < 0 ? 1 : -1));
  touchX = null;
});

function openGallery(key) {
  const g = GALLERIES[key];
  if (!g) return;
  if (modal.hidden) lastFocus = document.activeElement;
  lastGallery = key;

  const p = key === "solar" ? "s" : "e";
  document.getElementById("modal-tag").textContent = t(`tag_${key === "solar" ? "solar" : "elec"}`, g.tag);
  document.getElementById("modal-title").textContent = t(`name_${key === "solar" ? "solar" : "elec"}`, g.title);
  document.getElementById("modal-desc").textContent = t(`mdesc_${p}`, g.desc);
  document.getElementById("modal-size").textContent = t(`size_${p}`, g.size);
  document.getElementById("modal-box").innerHTML = g.box
    .map((item, i) => `<li>${t(`box_${p}${i + 1}`, item)}</li>`)
    .join("");

  modalThumbs.innerHTML = "";
  g.imgs.forEach((img, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.innerHTML = `<img src="${img.src}" alt="">`;
    b.setAttribute("aria-label", `View photo ${i + 1}`);
    b.addEventListener("click", () => showImg(i));
    modalThumbs.appendChild(b);
  });
  currentImgs = g.imgs;
  showImg(0);

  const msg = MESSAGES[g.product] || MESSAGES["general enquiry"];
  modalWa.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;

  modal.hidden = false;
  document.body.style.overflow = "hidden";
  modal.querySelector(".modal-close").focus();
}

function closeModal() {
  modal.hidden = true;
  document.body.style.overflow = "";
  if (lastFocus) lastFocus.focus();
}

document.querySelectorAll("[data-gallery]").forEach((el) => {
  el.addEventListener("click", () => openGallery(el.dataset.gallery));
  el.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openGallery(el.dataset.gallery);
    }
  });
});

modal.querySelectorAll("[data-close]").forEach((el) =>
  el.addEventListener("click", closeModal)
);
window.addEventListener("keydown", (e) => {
  if (modal.hidden) return;
  if (e.key === "Escape") closeModal();
  if (e.key === "ArrowRight") showImg(currentIdx + 1);
  if (e.key === "ArrowLeft") showImg(currentIdx - 1);
});

function t(key, fallback) {
  const dict = I18N[document.documentElement.lang];
  return (dict && dict[key]) || fallback;
}

const waLink = (msg) => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;

// ===== Mobile menu =====
const menuBtn = document.getElementById("menu-btn");
const mobileNav = document.getElementById("mobile-nav");
function setMenu(open) {
  mobileNav.hidden = !open;
  menuBtn.setAttribute("aria-expanded", open);
  menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}
menuBtn.addEventListener("click", () => setMenu(mobileNav.hidden));
mobileNav.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));

// ===== Scroll effects: header shadow, progress bar, back-to-top, active nav =====
const header = document.querySelector(".site-header");
const progress = document.getElementById("progress");
const toTop = document.getElementById("to-top");
const navLinks = [...document.querySelectorAll(".nav a")];
const navSections = navLinks
  .map((a) => document.querySelector(a.getAttribute("href")))
  .filter(Boolean);

function onScroll() {
  const y = window.scrollY;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  header.classList.toggle("scrolled", y > 8);
  progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
  toTop.classList.toggle("show", y > 700);
  let current = null;
  navSections.forEach((s) => { if (s.getBoundingClientRect().top < 120) current = s.id; });
  navLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === `#${current}`));
}
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();
toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

// ===== Count-up stats =====
const counters = document.querySelectorAll("[data-count]");
function countUp(el) {
  const end = Number(el.dataset.count);
  const start = performance.now();
  const tick = (t) => {
    const p = Math.min((t - start) / 900, 1);
    el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const cio = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { countUp(e.target); cio.unobserve(e.target); } });
  }, { threshold: 0.6 });
  counters.forEach((c) => cio.observe(c));
} else {
  counters.forEach((c) => (c.textContent = c.dataset.count));
}

// ===== Camera picker =====
const answers = {};
let pickKey = null;
const pickResult = document.getElementById("picker-result");
document.querySelectorAll(".picker-q").forEach((q) => {
  q.querySelectorAll(".chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      q.querySelectorAll(".chip").forEach((c) => c.classList.toggle("selected", c === chip));
      answers[q.dataset.q] = chip.dataset.a;
      if (answers.plug && answers.power) showPick();
    });
  });
});
function showPick() {
  const solar = answers.plug === "no" || answers.power === "yes";
  const key = solar ? "solar" : "electric";
  const whyKey = answers.plug === "no" ? "why1" : answers.power === "yes" ? "why2" : "why3";
  const WHY_EN = { why1: "No plug point needed. The panel charges the battery, so you can put it on a gate, pole, tree or outbuilding.", why2: "Even with a plug nearby, solar keeps recording through load shedding, exactly when you need it most.", why3: "With a plug close by and steady power, the electric camera runs nonstop with nothing to charge." };
  pickKey = key;
  document.getElementById("pick-name").textContent = t(solar ? "name_solar" : "name_elec", GALLERIES[key].title);
  document.getElementById("pick-why").textContent = t(whyKey, WHY_EN[whyKey]);
  document.getElementById("pick-view").onclick = () => openGallery(key);
  document.getElementById("pick-wa").href = waLink(MESSAGES[GALLERIES[key].product]);
  pickResult.hidden = false;
}

// ===== Quote builder =====
const quoteForm = document.getElementById("quote-form");
const qtyOut = document.getElementById("qty");
const quoteMsg = document.getElementById("quote-msg");
let qty = 1;

function buildQuote() {
  const f = quoteForm.elements;
  const name = f.name.value.trim();
  const lines = [
    `Hi Khakhu's Eye!${name ? ` My name is ${name}.` : ""} I'd like a quote:`,
    `- Camera: ${f.cam.value}`,
    `- Quantity: ${qty}`,
    `- For: ${f.place.value}`,
    `- Area: ${[f.town.value.trim(), f.area.value].filter(Boolean).join(", ")}`,
    `- When: ${f.when.value}`,
    `- Installation: ${f.install.checked ? "Yes please" : "No, just the camera(s)"}`,
  ];
  const notes = f.notes.value.trim();
  if (notes) lines.push(`- Notes: ${notes}`);
  return lines.join("\n");
}
function updateQuote() { quoteMsg.textContent = buildQuote(); }

quoteForm.querySelectorAll("[data-step]").forEach((b) =>
  b.addEventListener("click", () => {
    qty = Math.min(20, Math.max(1, qty + Number(b.dataset.step)));
    qtyOut.textContent = qty;
    updateQuote();
  })
);
quoteForm.addEventListener("input", updateQuote);
quoteForm.addEventListener("change", updateQuote);
quoteForm.addEventListener("submit", (e) => {
  e.preventDefault();
  window.open(waLink(buildQuote()), "_blank", "noopener");
});
updateQuote();

document.getElementById("quote-copy").addEventListener("click", async (e) => {
  const btn = e.currentTarget;
  try {
    await navigator.clipboard.writeText(buildQuote());
  } catch {
    return; // clipboard blocked; the preview text can still be selected by hand
  }
  btn.textContent = t("q_copied", "Copied!");
  setTimeout(() => (btn.textContent = t("q_copy", "Copy message")), 2000);
});

// ===== Area coverage search (OpenStreetMap / Photon) =====
const COVERED = ["Limpopo", "Gauteng"];
const areaInput = document.getElementById("area-input");
const areaList = document.getElementById("area-list");
const areaResult = document.getElementById("area-result");
const areaSpin = document.getElementById("area-spin");
let areaTimer = null;
let areaCtrl = null;
let areaHits = [];
let areaActive = -1;

const esc = (str) => str.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

function placeLabel(p) {
  if (p.manual) return p.state === "other" ? p.name : `${p.name}, ${p.state}`;
  const parts = [p.name, p.district, p.city !== p.name && p.city, p.state];
  return [...new Set(parts.filter(Boolean))].join(", ");
}

function closeAreaList() {
  areaList.hidden = true;
  areaInput.setAttribute("aria-expanded", "false");
  areaActive = -1;
}

function showAreaResult(html, ok) {
  areaResult.className = `area-result ${ok === true ? "ok" : ok === false ? "no" : ""}`;
  areaResult.innerHTML = html;
  areaResult.hidden = false;
}

function pickPlace(p) {
  const label = placeLabel(p);
  areaInput.value = label;
  closeAreaList();
  const covered = COVERED.includes(p.state);
  const msg = t(covered ? "area_yes" : "area_no",
    covered ? "Yes! We cover {place}. We can supply and install your cameras there."
            : "{place} is outside Limpopo and Gauteng. Message us anyway, we may still be able to help.")
    .replace("{place}", `<strong>${esc(p.name)}</strong>`);
  const wa = waLink(covered
    ? `Hi Khakhu's Eye! I'm in ${label}. I'd like a quote for security cameras.`
    : `Hi Khakhu's Eye! I'm in ${label}. Do you install in my area?`);
  showAreaResult(
    `<span class="area-badge">${covered ? "&#10003;" : "!"}</span><p>${msg}</p>` +
    `<a class="btn btn-wa btn-small" href="${wa}" target="_blank" rel="noopener">${esc(t("area_btn", covered ? "Ask for a quote" : "Message us"))}</a>`,
    covered
  );
  if (covered) {
    const sel = quoteForm.elements.area;
    let opt = [...sel.options].find((o) => o.value === label);
    if (!opt) { opt = new Option(label, label); sel.add(opt, 0); }
    sel.value = label;
    updateQuote();
  }
}

function askProvince(name) {
  closeAreaList();
  const q = t("area_which", "Which province is {place} in?").replace("{place}", `<strong>${esc(name)}</strong>`);
  showAreaResult(
    `<p>${esc(t("area_none", "We couldn't find that exact spot on the map, no problem."))} ${q}</p>` +
    `<div class="area-prov">` +
    COVERED.map((s) => `<button type="button" class="chip" data-prov="${s}">${s}</button>`).join("") +
    `<button type="button" class="chip" data-prov="">${esc(t("area_other", "Somewhere else"))}</button></div>`
  );
  areaResult.querySelectorAll("[data-prov]").forEach((b) =>
    b.addEventListener("click", () => pickPlace({ name, state: b.dataset.prov || "other", manual: true }))
  );
}

function renderAreaList() {
  areaList.innerHTML = areaHits.map((p, i) =>
    `<li role="option" id="area-opt-${i}" data-i="${i}"${i === areaActive ? ' class="active" aria-selected="true"' : ""}>` +
    `<span>${esc(p.name)}</span><small>${esc(placeLabel(p).replace(p.name, "").replace(/^, /, ""))}</small>` +
    `${COVERED.includes(p.state) ? '<em>&#10003;</em>' : ""}</li>`).join("");
  if (areaHits.length) areaList.innerHTML += `<li class="area-manual" data-i="manual">${esc(t("area_manual", "Can't find your village? Choose your province"))}</li>`;
  areaList.hidden = !areaHits.length;
  areaInput.setAttribute("aria-expanded", String(!!areaHits.length));
}

// Built-in places the free map misses (many Venda villages). Add more names any time.
const LOCAL_PLACES = {
  "Vhembe, Limpopo": "Thohoyandou, Sibasa, Makwarela, Shayandima, Tshilidzini, Mbilwi, Muledane, Maniini, Itsani, Tswinga, Ngovhela, Tshisaulu, Tshifulanani, Dzanani, Makhado, Louis Trichardt, Elim, Vuwani, Malamulele, Mutale, Musina, Tshitale, Tshandama, Mukula, Lufule, Gundani, Ha-Mashamba, Tshidimbini, Mavhunga, Tshaulu, Khubvi, Tshifudi, Ha-Ravele, Tshikombani, Lwamondo, Vondwe, Phiphidi, Tshiombo, Mhinga, Nzhelele, Siloam, Tshixwadza, Tshikota, Waterval, Tshiozwi, Ha-Matsila, Thengwe, Masisi, Tshipise, Tshilamba, Mbahe, Tshiheni, Miluwani, Maungani, Ha-Mutsha, Tshivhulani, Tshakhuma, Levubu, Tshitereke, Duthuni, Tshitavha, Tshilapfene, Tshitomboni, Tshivhase, Mphaphuli, Gondeni, Dzwerani, Tshiungani, Lambani, Mafukani, Ha-Tshivhasa, Matatshe, Tshamutumbu, Tshikundamalema, Folovhodwe, Makonde, Mutititi, Tshandama, Damani, Mvudi, Tshisahulu, Maila, Tshikonelo, Tshiendeulu, Ha-Mphaphuli, Ha-Makuya, Makuya, Tshipakoni, Mukumbani, Ha-Mukumbani, Nwanedi, Tshamavhudzi, Mamvuka, Dovheni",
  "Limpopo": "Polokwane, Seshego, Mankweng, Tzaneen, Giyani, Mokopane, Lebowakgomo, Burgersfort, Phalaborwa, Bela-Bela, Modimolle, Lephalale, Thabazimbi, Jane Furse, Groblersdal, Marble Hall, Nkowankowa, Lenyenye, Haenertsburg, Modjadjiskloof, Bochum, Alldays, Mookgophong, Hoedspruit, Sekhukhune, Moletjie, Ga-Kgapane, Dennilton, Siyabuswa",
  "Gauteng": "Johannesburg, Pretoria, Soweto, Mamelodi, Soshanguve, Tembisa, Alexandra, Diepsloot, Atteridgeville, Ga-Rankuwa, Mabopane, Hammanskraal, Midrand, Centurion, Kempton Park, Benoni, Germiston, Vosloorus, Katlehong, Thokoza, Daveyton, Orange Farm, Lenasia, Krugersdorp, Randfontein, Vereeniging, Vanderbijlpark, Sebokeng, Evaton, Springs, Boksburg, Roodepoort, Kagiso, Sandton, Randburg, Ivory Park, Olievenhoutbosch, Winterveldt, Cullinan, Bronkhorstspruit, Nigel, Heidelberg, Meyerton, Kwa-Thema, Tsakane, Duduza, Bekkersdal, Westonaria, Carletonville, Khutsong, Eersterust, Laudium, Akasia, Ennerdale, Zandspruit, Cosmo City",
};
const localList = Object.entries(LOCAL_PLACES).flatMap(([region, names]) => {
  const state = region.includes("Limpopo") ? "Limpopo" : "Gauteng";
  const district = region.includes(",") ? region.split(",")[0] : undefined;
  return [...new Set(names.split(",").map((n) => n.trim()))].map((name) => ({ name, district, state, local: true }));
});

const norm = (str) => str.toLowerCase().replace(/^ha[\s-]+/, "").replace(/[^a-z]/g, "");
function editDist(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
function localMatches(q) {
  const nq = norm(q);
  if (nq.length < 2) return [];
  const allow = nq.length < 4 ? 0 : nq.length < 7 ? 1 : 2;
  return localList
    .map((p) => {
      const np = norm(p.name);
      const score = np.startsWith(nq) ? 0
        : Math.min(editDist(nq, np), editDist(nq, np.slice(0, nq.length)), editDist(nq, np.slice(0, nq.length + 1)));
      return { p, score };
    })
    .filter((x) => x.score <= allow)
    .sort((a, b) => a.score - b.score || a.p.name.length - b.p.name.length)
    .slice(0, 5)
    .map((x) => x.p);
}

async function searchArea(q) {
  const local = localMatches(q);
  areaHits = local;
  areaActive = -1;
  renderAreaList();
  if (areaCtrl) areaCtrl.abort();
  areaCtrl = new AbortController();
  areaSpin.hidden = false;
  try {
    const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&limit=8&lang=en&bbox=16.3,-35,33,-22`;
    const res = await fetch(url, { signal: areaCtrl.signal });
    const data = await res.json();
    const seen = new Set();
    const mapHits = data.features
      .map((f) => f.properties)
      .filter((p) => p.countrycode === "ZA" && p.name && p.osm_key !== "highway")
      .filter((p) => { const k = placeLabel(p); return !seen.has(k) && seen.add(k); })
      .sort((a, b) => COVERED.includes(b.state) - COVERED.includes(a.state))
      .slice(0, 6);
    const names = new Set(local.map((p) => norm(p.name)));
    areaHits = [...local, ...mapHits.filter((p) => !names.has(norm(p.name)))].slice(0, 7);
    areaActive = -1;
    renderAreaList();
    if (!areaHits.length) askProvince(q);
    else areaResult.hidden = true;
  } catch (err) {
    if (err.name !== "AbortError" && !areaHits.length) showAreaResult(`<p>${esc(t("area_err", "Search isn't working right now. Just ask us on WhatsApp."))}</p>`);
  } finally {
    areaSpin.hidden = true;
  }
}

areaInput.addEventListener("input", () => {
  clearTimeout(areaTimer);
  const q = areaInput.value.trim();
  if (q.length < 2) { areaHits = []; closeAreaList(); areaResult.hidden = true; return; }
  areaTimer = setTimeout(() => searchArea(q), 350);
});
areaInput.addEventListener("keydown", (e) => {
  if (areaList.hidden) return;
  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
    e.preventDefault();
    const n = areaHits.length;
    areaActive = (areaActive + (e.key === "ArrowDown" ? 1 : -1) + n) % n;
    renderAreaList();
    areaInput.setAttribute("aria-activedescendant", `area-opt-${areaActive}`);
  } else if (e.key === "Escape") closeAreaList();
});
areaList.addEventListener("mousedown", (e) => {
  const li = e.target.closest("li");
  if (li) { e.preventDefault(); li.dataset.i === "manual" ? askProvince(areaInput.value.trim()) : pickPlace(areaHits[li.dataset.i]); }
});
document.getElementById("area-search").addEventListener("submit", (e) => {
  e.preventDefault();
  const q = areaInput.value.trim();
  if (areaHits.length) pickPlace(areaHits[Math.max(areaActive, 0)]);
  else if (q.length > 1) askProvince(q);
});
areaInput.addEventListener("blur", () => setTimeout(closeAreaList, 120));

// ===== FAQ: one open at a time =====
const faqItems = document.querySelectorAll(".faq details");
faqItems.forEach((d) =>
  d.addEventListener("toggle", () => {
    if (d.open) faqItems.forEach((o) => o !== d && (o.open = false));
  })
);

// ===== Languages =====
// NOTE: ve/zu/st/ts are machine-assisted translations — have a native speaker review them.
const I18N = {
  ve: {
    q_when: "Ni i ṱoḓa lini?",
    w_asap: "Nga u ṱavhanya",
    w_month: "Hu saathu fhela ṅwedzi",
    w_look: "Ndi khou sedza mitengo fhedzi",
    pl_home: "Haya",
    pl_biz: "Bindu / vhengele",
    pl_farm: "Bulasi / tshiṱangadzime",
    pl_site: "Fhethu hu fhaṱiwaho",
    q_details: "Zwidodombedzwa zwaṋu",
    q_town: "Ḓorobo kana muvhundu",
    q_notes: "Hu na zwiṅwe?",
    q_copy: "Kopani mulaedza",
    q_copied: "Wo kopiwa!",
    listen: "Thetshelesani",
    stop: "Imisani",
    skip: "Uya kha zwi re ngomu",
    nav_cameras: "Dzikhamera",
    nav_how: "I shuma hani",
    nav_why: "Ndi ngani ni tshi fanela u nanga riṋe",
    nav_contact: "Vha kwame",
    enquire: "Vhudzisani",
    eyebrow_hero: "Khamera dza tsireledzo dza solar na muḓagasi",
    h1: "Tsireledzo i sa edeli.",
    lead_hero: "Khamera dza hayani na mabindu dzine ni nga dzi langa kha luƒoni lwaṋu. Ri a dzi rekisisa nahone ra dzi dzudzanya zwavhuḓi kha Limpopo na Gauteng.",
    btn_view: "Vhonani dzikhamera",
    btn_chat: "Ambani na rine kha WhatsApp",
    pt1: "I shumaho musi gezi u ho (load shedding)",
    pt2: "Vhonani zwi itwaho kha luṱingo lwaṋu",
    pt3: "Ri a i dzudzanyela vhone",
    alt_hero: "Khamera i dzudzanyiswao nnda na luṱango ya Yoosee kha luƒoni",
    eyebrow_products: "Dzikhamera dzashu",
    h2_products: "Nḓila mbili dza u wana muḓagasi.",
    lead_products: "Nanguni ye ya teana na vhuponi haṋu. Zwidzo zwivhili zwi rumela vidio na alamu kha luƒoni lwaṋu.",
    tag_solar: "A hu ṱoḓei dzithambo",
    name_solar: "Khamera ya masana a ḓuvha",
    desc_solar: "I a chaja masiari nahone i a rekhoda vhusiku. A i todi tshivhudzatshikwama, zwodzi i tea henngei, madani na zwivhumbiwa, nahone i bvela phanḓa musi gezi u fhela.",
    sp1: "Vhonani zwi itwaho kha Yoosee app, ni hunwe na hunwe",
    sp2: "Phanele ya solar na bethiri — a hu ṱoḓei dzithambo",
    sp3: "I shumaho musi gezi u fhela",
    sp4: "Alamu dza u shuduleka i ya kha luƒoni lwaṋu",
    sp5: "U vhona vhusiku na u amba kha iwo mavhirili",
    btn_wa: "Vhudzisani kha WhatsApp",
    alt_solar: "Khamera ya solar i kho u dzudzanyiswa kha luvondo",
    tag_elec: "Muḓagasi 24/7",
    name_elec: "Khamera ya muḓagasi",
    desc_elec: "I pulagiswa kha gezi u itela u lola hu si na u ima. Ndo nanga ya zigwada zwi tsini na tshivhudzatshikwama: i dzudzanyeni luthihi nahone i sialu tshimiswa.",
    ep1: "Vhonani zwi itwaho kha Yoosee app, ni hunwe na hunwe",
    ep2: "Muḓagasi u sa khaulwi 24/7",
    ep3: "Alamu dza u shuduleka i ya kha luƒoni lwaṋu",
    ep4: "U vhona vhusiku na u amba kha iwo mavhirili",
    ep5: "I dzheniswa nga u ṱavhanya",
    eyebrow_how: "I shuma hani",
    h2_how: "U bva kha melaedza u swika u dzudzanyiswa.",
    st1_t: "Riumeleni melaedza",
    st1_p: "Ri vhudzeni kha WhatsApp uri ni toda u lola mini: henngei, luvhandwa kana itshopu.",
    st2_t: "Wanani mutengo u khagalaho",
    st2_p: "Ra ni eletshedza solar kana gezi kha vhuponi haṋu nahone ra ni ṋa mutengo muthihi, hu si na mbadelo dza u dzumbama.",
    st3_t: "Ra i dzudzanya",
    st3_p: "Ra dzudzanya khamera, ra i tani kha luƒoni lwaṋu nahone ra ni sumbedza uri i shumisiwa hani kha app.",
    eyebrow_why: "Ndi ngani ni tshi fanela u nanga riṋe",
    h2_why: "Tsireledzo i lekhedzeaho, yo itwa zwavhuḓi.",
    f1_t: "Yo itelwa maimele a SA",
    f1_p: "Khamera ya solar i bvela phanḓa u rekhoda musi gezi u fhela.",
    f2_t: "U dzudzanya nga nḓila ya nṱha",
    f2_p: "Ri dzudzanya khamera dzothe ri nne nahone ra dzi vhea hune ha lola zwavhuḓi.",
    f3_t: "Vhonani ni hunwe na hunwe",
    f3_p: "Sedzani tshineḓa tshaṋu kha Yoosee app, mushumoni kana ḽiphunḓini.",
    f4_t: "Mutengo u khagalaho",
    f4_p: "Ri vhudzeni zwe ni toda nahone ni wana mutengo u khagalaho musi mushumo u sa thomi.",
    areas_t: "Vhupo",
    area_label: "Ṱolani arali ri shuma vhuponi haṋu",
    area_ph: "Ṅwalani ḓorobo, ḽiṱhavha kana muḓi…",
    area_yes: "Ee! Ri shuma {place}. Ri nga ni rengisela na u ni dzhenisela khamera.",
    area_no: "{place} a i kha Limpopo kana Gauteng. Ri rumeleni mulaedza, ri nga kona u thusa.",
    area_none: "A ro ngo wana fhethu hafho kha mapa — a hu na thaidzo.",
    area_err: "A ri koni u ṱola zwino. Ri vhudziseni kha WhatsApp.",
    area_btn: "Humbelani mutengo",
    area_manual: "A ni wani muḓi waṋu? Nangani vunḓu",
    area_which: "{place} i kha vunḓu ḽifhio?",
    area_other: "Huṅwe fhethu",
    contact_h2: "No lugiselani u tsireledza vhuponi haṋu?",
    contact_lead: "Riumeleni melaedza kha WhatsApp. Ri vhudzeni zwe ni toda u tsireledza, wanani mutengo nahone ni buga u dzudzanya.",
    btn_wa2: "WhatsAppanani na rine",
    btn_call: "Founelani",
    btn_email: "Ri toumela email",
    footer_note: "Khamera dza tsireledzo, dzi rekiswaho nahone dzi dzudzanyiswaho kha Limpopo na Gauteng.",
    video_cap: "Zwine na ḓo zwi vhona — live na u langa khamera kha Yoosee app:",
    nav_compare: "Vhambedzani",
    nav_quote: "Wanani mutengo",
    nav_faq: "Mbudziso",
    hint: "Kwamani u vhona zwifanyiso na zwidodombedzwa",
    btn_details: "Vhonani zwifanyiso na zwidodombedzwa",
    stat1: "U lavhelesa kha luṱingo lwaṋu",
    stat2: "Nḓila dza maanda: solar kana muḓagasi",
    stat3: "Mulaedza wa WhatsApp u wana mutengo",
    stat4: "Zwi ṱoḓeaho kha khamera ya solar",
    pick_eyebrow: "A ni na vhungoho?",
    pick_h2: "Wanani khamera yaṋu nga u kwama kavhili.",
    pick_lead: "Fhindulani mbudziso mbili nahone ri ḓo ni sumbedza ine ya ni tea.",
    q1: "Hu na pulaga tsini na hune khamera ya ḓo vha hone?",
    q2: "Muḓagasi u anzela u dzima vhuponi haṋu?",
    q1a: "Ee, tsini",
    q1b: "Hai / kule",
    q2a: "Ee, load shedding",
    q2b: "A zwi ngo ralo",
    pick_rec: "Ri ni eletshedza:",
    pick_view: "Vhonani zwidodombedzwa",
    pick_ask: "Vhudzisani nga hayo",
    why1: "A hu ṱoḓei pulaga. Phanele i chaja bethiri, ni nga i vhea kha geidi, pulanga, muri kana tshifhaṱo.",
    why2: "Naho hu na pulaga tsini, solar i bvela phanḓa u rekhoda nga tshifhinga tsha load shedding.",
    why3: "Arali hu na pulaga tsini na muḓagasi u sa dzimi, khamera ya muḓagasi i shuma hu si na u ima.",
    cmp_cap: "Thungo nga thungo",
    cmp_solar: "Solar",
    cmp_elec: "Muḓagasi",
    q_notsure: "A thi zwi ḓivhi",
    r1: "Tshisima tsha maanda",
    r2: "Load shedding",
    r3: "Wairi dzi a ṱoḓea",
    r4: "Yavhuḓi kha",
    r5: "U vhona live kha Yoosee app",
    r6: "Alamu dza u tshimbila",
    r7: "U vhona vhusiku na u amba",
    r8: "I ṱoḓa Wi-Fi",
    c1s: "Phanele ya solar na bethiri",
    c1e: "Pulaga ya muḓagasi",
    c2s: "I bvela phanḓa u shuma",
    c2e: "I dzima na muḓagasi*",
    c3s: "A hu na",
    c3e: "Tsambo ya maanda u ya kha pulaga",
    c4s: "Geidi, mavhaivhai, mapulasi, zwifhaṱo",
    c4e: "Nnḓu, mavhengele, minyango",
    yes: "Ee",
    cmp_note: "* Nga nnḓa ha musi yo ṱumanywa na inverter kana UPS. Ri vhudziseni nga ha nḓila.",
    q_h2: "Fhaṱani khumbelo yaṋu.",
    q_lead: "Nangani zwine na zwi ṱoḓa nahone ri ḓo zwi rumela kha WhatsApp zwo lugela.",
    qp1: "Ngeletshedzo ya mahala ya hune na vhea khamera",
    qp2: "Mutengo muthihi u pfeseseaho, mushumo u sa athu thoma",
    qp3: "Ri dzhenisa app kha luṱingo lwaṋu",
    q_type: "Lushaka lwa khamera",
    q_qty: "Khamera nngana?",
    q_area: "Vhupo haṋu",
    q_place: "Ni ṱoḓa u tsireledza mini?",
    q_install: "Ndi ṱoḓa i tshi dzheniswa nga inwi",
    q_name: "Dzina ḽaṋu",
    optional: "(a zwi kombetshedzwi)",
    q_preview: "Mulaedza",
    q_send: "Rumelani kha WhatsApp",
    faq_h2: "Mbudziso dzine vhathu vha dzi vhudzisa.",
    faq_lead: "A ni vhoni yaṋu? Ri vhudziseni kha WhatsApp.",
    fq1: "Khamera dzi ṱoḓa Wi-Fi?",
    fa1: "Ee. Khamera dzi ṱumana na Wi-Fi yaṋu uri ni kone u dzi vhona kha Yoosee app. Arali hu si na Wi-Fi, ri vhudzeni ri ḓo ni eletshedza.",
    fq2: "Khamera ya solar i shuma vhusiku na maḓuvha a makole?",
    fa2: "Ee. Phanele i chaja bethiri masiari, bethiri i shumisa khamera vhusiku. Maḓuvha manzhi a makole a nga fhungudza tshaja, ngauralo ri vhea phanele hune ya wana ḓuvha nga maanda.",
    fq3: "Ndi nga lavhelesa ndi hunwe na hunwe?",
    fa3: "Ee. Arali luṱingo lwaṋu lu na inthanethe ni nga vula Yoosee app na vhona live.",
    fq4: "I a rekhoda, kana i sumbedza live fhedzi?",
    fa4: "Zwothe. Ni vhona live tshifhinga tshinwe na tshinwe, nahone khamera i nga rekhoda kha memory card. Alamu dzi ni vhudza musi hu na zwi itea.",
    fq5: "Vhathu vhanzhi vha nga lavhelesa khamera?",
    fa5: "Ee. Ni nga kovhekana na muṱa kana vhashumi kha Yoosee app.",
    fq6: "U dzhenisa zwi dzhia tshifhinga tshingafhani?",
    fa6: "Kanzhi awara dzi si gathi, zwi tshi ya nga khamera nngana. Ri dzhenisa zwoṱhe, ra ṱumanya na luṱingo lwaṋu nahone ra ni sumbedza.",
    fq7: "Ni dzhenisa khamera fhethu hufhio?",
    fa7: "Ṅwalani ḓorobo kana muḓi waṋu kha tshiṱolo tsha vhupo kha webusaithi iyi. A ni u wani? Ri rumeleni mulaedza kha WhatsApp.",
    fq8: "Ndi badela hani?",
    fa8: "Ri rumeleni mulaedza kha WhatsApp ri ḓo ni ṱalutshedza nḓila dza mbadelo.",
    m_box: "Zwi re bogisini",
    m_size: "Saizi",
    mdesc_s: "I chaja masiari, i rekhoda vhusiku. A i ṱoḓi pulaga — yavhuḓi kha geidi na mavhaivhai, nahone i shuma na musi muḓagasi wo dzima.",
    mdesc_e: "I pulagiwa kha muḓagasi u itela u lavhelesa hu si na u ima. I dzhenisani luthihi ni i litshe i tshi shuma.",
    size_s: "I lingana na bodelo ḽa 2L — 20 cm nga u lapfa. Phanele i nṱha. Saizi i a fhambana nga modele.",
    size_e: "I lingana na bodelo ḽa 2L — 20 cm nga u lapfa. Saizi i a fhambana nga modele.",
    box_s1: "Khamera ya Solar PTZ (phanele yo dzheniswa)",
    box_s2: "Bulakethe na bannda — luvondo, pulanga kana muri",
    box_s3: "Zwikurufu",
    box_s4: "Tsambo ya USB ya u chaja",
    box_s5: "Bugu ya ndaela",
    box_e1: "Khamera ya PTZ",
    box_e2: "Adaptha ya maanda na tsambo",
    box_e3: "Bulakethe",
    box_e4: "Zwikurufu",
    box_e5: "Bugu ya ndaela",
    alt_elec: "Khamera tshena yo dzudzanyiswaho kha luvondo lwa nnḓa",
  },
  zu: {
    q_when: "Uyidinga nini?",
    w_asap: "Ngokushesha",
    w_month: "Phakathi nenyanga",
    w_look: "Ngibuka amanani nje",
    pl_home: "Ikhaya",
    pl_biz: "Ibhizinisi / isitolo",
    pl_farm: "Ipulazi / isiqephu",
    pl_site: "Indawo yokwakha",
    q_details: "Imininingwane yakho",
    q_town: "Idolobha noma isigodi",
    q_notes: "Kukhona okunye?",
    q_copy: "Kopisha umlayezo",
    q_copied: "Kukopishiwe!",
    listen: "Lalela",
    stop: "Yima",
    skip: "Yeqa uye okuqukethwe",
    nav_cameras: "Amakhamera",
    nav_how: "Iyasebenza kanjani",
    nav_why: "Kungani thina",
    nav_contact: "Xhumana nathi",
    enquire: "Buza",
    eyebrow_hero: "Amakhamera okuvikela elanga nawogesi",
    h1: "Ukuvikelwa okungalali.",
    lead_hero: "Amakhamera ezindlini nasezinkampanini ongawabuka ngocingo lwakho. Siwathengisa futhi siwafaka kahle, e-Limpopo nase-Gauteng.",
    btn_view: "Buka amakhamera",
    btn_chat: "Xoxa nathi ku-WhatsApp",
    pt1: "Isebenza nangesikhathi sikagesi (load shedding)",
    pt2: "Ukubuka bukhoma ngocingo lwakho",
    pt3: "Siyakufakela",
    alt_hero: "Ikhamera efakwe ngaphandle nesibuko se-Yoosee app",
    eyebrow_products: "Amakhamera ethu",
    h2_products: "Izindlela ezimbili zokuthola ugesi.",
    lead_products: "Khetha efanele indawo yakho. Zombili zithumela ividiyo ebukhoma nezexwayiso efonini yakho.",
    tag_solar: "Azikho izintambo ezidingekayo",
    name_solar: "Ikhamera Esebenzisa Ilanga",
    desc_solar: "Ishaja emini futhi irekhode ebusuku. Ayidingi ipulaki, ngakho ilungele amasango, amayadi nezakhiwo ezingaphandle, futhi iyaqhubeka nangesikhathi sikagesi.",
    sp1: "Buka bukhoma ku-Yoosee app, noma kuphi",
    sp2: "Iphaneli yelanga nebhethri — azikho izintambo",
    sp3: "Isebenza uma ugesi ucimile",
    sp4: "Izexwayiso zokunyakaza ziza ngqo efonini yakho",
    sp5: "Ukubona ebusuku nokukhuluma nokulalela",
    btn_wa: "Buza ku-WhatsApp",
    alt_solar: "Ikhamera yelanga efakwa odongeni",
    tag_elec: "Ugesi 24/7",
    name_elec: "Ikhamera Kagesi",
    desc_elec: "Ixhunywa kugesi ukuze iqaphe ngaphandle kokuma. Ilungele izindawo eziseduze nepulaki: yixhume kanye bese uyiyeka isebenze.",
    ep1: "Buka bukhoma ku-Yoosee app, noma kuphi",
    ep2: "Ugesi oqhubekayo 24/7",
    ep3: "Izexwayiso zokunyakaza ziza ngqo efonini yakho",
    ep4: "Ukubona ebusuku nokukhuluma nokulalela",
    ep5: "Iyafakwa ngokushesha",
    eyebrow_how: "Iyasebenza kanjani",
    h2_how: "Kusuka emiyalelweni kuye ekufakweni.",
    st1_t: "Sithumele umlayezo",
    st1_p: "Sitshele ku-WhatsApp ukuthi yini ofuna ukuyiqapha: isango, igceke noma isitolo.",
    st2_t: "Thola intengo ecacile",
    st2_p: "Sikweluleka ngelanga noma ugesi endaweni yakho futhi sikunike intengo eyodwa, ngaphandle kwezindleko ezifihliwe.",
    st3_t: "Siyifaka",
    st3_p: "Sifaka ikhamera, siyixhumanise nocingo lwakho futhi sikukhombise ukuthi isetshenziswa kanjani i-app.",
    eyebrow_why: "Kungani thina",
    h2_why: "Ukuvikelwa okulula, kwenziwe kahle.",
    f1_t: "Yakhelwe izimo zase-SA",
    f1_p: "Ikhamera yelanga iqhubeka nokurekhoda uma ugesi ucimile.",
    f2_t: "Ufakelo lochwepheshe",
    f2_p: "Sifaka wonke amakhamera thina sibe siwabeka lapho azobuka khona kahle.",
    f3_t: "Buka noma kuphi",
    f3_p: "Hlola indawo yakho ku-Yoosee app, emsebenzini noma ephumulweni.",
    f4_t: "Intengo ecacile",
    f4_p: "Sitshele okudingayo bese uthola intengo ecacile ngaphambi kokuba umsebenzi uqale.",
    areas_t: "Izindawo",
    area_label: "Hlola ukuthi siyayifinyelela yini indawo yakho",
    area_ph: "Bhala idolobha, isabhabha noma isigodi…",
    area_yes: "Yebo! Siyafinyelela e-{place}. Singakuthengisela futhi sikufakele.",
    area_no: "I-{place} ayikho eLimpopo noma eGauteng. Sithumelele umlayezo, kungenzeka sisize.",
    area_none: "Asiyitholanga leyo ndawo emephini — akunankinga.",
    area_err: "Asikwazi ukusesha manje. Sibuze ku-WhatsApp.",
    area_btn: "Cela inani",
    area_manual: "Awusitholi isigodi sakho? Khetha isifundazwe",
    area_which: "I-{place} isesifundazweni siphi?",
    area_other: "Kwenye indawo",
    contact_h2: "Ukulungele ukuvikela indawo yakho?",
    contact_lead: "Sithumele umlayezo ku-WhatsApp. Sitshele okudinga ukuvikelwa, uthole intengo bese ubhukha ukufakwa.",
    btn_wa2: "Sithinte ku-WhatsApp",
    btn_call: "Shayela",
    btn_email: "Sithumele i-imeyili",
    footer_note: "Amakhamera okuvikela, athengiswa futhi afakwa kulo lonke iLimpopo neGauteng.",
    video_cap: "Ozokubona — ukubuka bukhoma nokulawula ikhamera ku-Yoosee app:",
    nav_compare: "Qhathanisa",
    nav_quote: "Thola inani",
    nav_faq: "Imibuzo",
    hint: "Thepha ubone izithombe nemininingwane",
    btn_details: "Bona izithombe nemininingwane",
    stat1: "Ukuqapha efonini yakho",
    stat2: "Izindlela zamandla: ilanga noma ugesi",
    stat3: "Umlayezo we-WhatsApp ukuthola inani",
    stat4: "Okudingekayo kukhamera yelanga",
    pick_eyebrow: "Awuqiniseki?",
    pick_h2: "Thola ikhamera yakho ngokuthepha kabili.",
    pick_lead: "Phendula imibuzo emibili sizokukhombisa efanele.",
    q1: "Ingabe likhona iplagi eduze nalapho kuzoba khona ikhamera?",
    q2: "Ingabe ugesi uvame ukucima endaweni yakini?",
    q1a: "Yebo, liseduze",
    q1b: "Cha / likude",
    q2a: "Yebo, i-load shedding",
    q2b: "Akunjalo",
    pick_rec: "Sincoma:",
    pick_view: "Bona imininingwane",
    pick_ask: "Buza ngayo",
    why1: "Ayidingi iplagi. Iphaneli ishaja ibhethri, ungayibeka esangweni, esigxotsheni, esihlahleni noma ezakhiweni.",
    why2: "Noma iplagi iseduze, eyelanga iyaqhubeka irekhoda ngesikhathi se-load shedding.",
    why3: "Uma iplagi iseduze nogesi ungacimi, ikhamera kagesi isebenza ingami.",
    cmp_cap: "Eceleni kwenye",
    cmp_solar: "Ilanga",
    cmp_elec: "Kagesi",
    q_notsure: "Angiqiniseki",
    r1: "Umthombo wamandla",
    r2: "I-load shedding",
    r3: "Kudingeka izintambo",
    r4: "Ilungele kakhulu",
    r5: "Ukubuka bukhoma ku-Yoosee app",
    r6: "Izexwayiso zokunyakaza",
    r7: "Ukubona ebusuku nokukhuluma",
    r8: "Idinga i-Wi-Fi",
    c1s: "Iphaneli yelanga nebhethri",
    c1e: "Iplagi kagesi",
    c2s: "Iyaqhubeka isebenza",
    c2e: "Iyacima nogesi*",
    c3s: "Azikho",
    c3e: "Intambo eya epulagini",
    c4s: "Amasango, amagceke, amapulazi",
    c4e: "Izindlu, izitolo, iminyango",
    yes: "Yebo",
    cmp_note: "* Ngaphandle uma ixhunywe ku-inverter noma i-UPS. Sibuze ngezindlela.",
    q_h2: "Yakha isicelo sakho.",
    q_lead: "Khetha okudingayo sizokuthumela ku-WhatsApp sekulungile.",
    qp1: "Iseluleko samahhala sokuthi ubeke kuphi amakhamera",
    qp2: "Inani elilodwa elicacile ngaphambi kokuqala",
    qp3: "Sifaka i-app efonini yakho",
    q_type: "Uhlobo lwekhamera",
    q_qty: "Mangaki amakhamera?",
    q_area: "Indawo yakho",
    q_place: "Ufuna ukuvikela ini?",
    q_install: "Ngifuna ningifakele yona",
    q_name: "Igama lakho",
    optional: "(akuphoqelekile)",
    q_preview: "Umlayezo",
    q_send: "Thumela ku-WhatsApp",
    faq_h2: "Imibuzo abantu abayibuzayo.",
    faq_lead: "Awuwuboni owakho? Sibuze ku-WhatsApp.",
    fq1: "Ingabe amakhamera adinga i-Wi-Fi?",
    fa1: "Yebo. Amakhamera axhuma ku-Wi-Fi yakho ukuze uwabone ku-Yoosee app. Uma ingekho i-Wi-Fi, sitshele sizokweluleka.",
    fq2: "Ingabe eyelanga isebenza ebusuku nasezinsukwini zamafu?",
    fa2: "Yebo. Iphaneli ishaja ibhethri emini, ibhethri lisebenzisa ikhamera ebusuku. Izinsuku eziningi zamafu zingehlisa ishaja, ngakho sibeka iphaneli lapho ithola khona ilanga kakhulu.",
    fq3: "Ngingabuka noma ngikuphi?",
    fa3: "Yebo. Uma ifoni yakho ine-inthanethi ungavula i-Yoosee app ubone bukhoma.",
    fq4: "Iyarekhoda, noma ikhombisa bukhoma kuphela?",
    fa4: "Kokubili. Ubona bukhoma nganoma yisiphi isikhathi, futhi ikhamera ingarekhoda ku-memory card. Izexwayiso zikutshela uma kukhona okwenzekayo.",
    fq5: "Ingabe abantu abaningi bangabuka ikhamera?",
    fa5: "Yebo. Ungabelana nomndeni noma abasebenzi ku-Yoosee app.",
    fq6: "Ukufaka kuthatha isikhathi esingakanani?",
    fa6: "Imvamisa amahora ambalwa, kuya ngenani lamakhamera. Sifaka konke, sixhume efonini yakho futhi sikukhombise.",
    fq7: "Niwafaka kuziphi izindawo amakhamera?",
    fa7: "Bhala idolobha noma isigodi sakho kusesho lwendawo kuleli khasi. Awusitholi? Sithumelele umlayezo ku-WhatsApp.",
    fq8: "Ngikhokha kanjani?",
    fa8: "Sithumelele umlayezo ku-WhatsApp sizokuchazela izindlela zokukhokha.",
    m_box: "Okusebhokisini",
    m_size: "Usayizi",
    mdesc_s: "Ishaja emini, irekhoda ebusuku. Ayidingi iplagi — ilungele amasango namagceke, futhi iyasebenza noma ugesi ucimile.",
    mdesc_e: "Ixhunywa kugesi ukuze iqaphe ingami. Yifake kanye bese uyiyeka isebenza.",
    size_s: "Ilingana nebhodlela le-2L — cishe 20 cm ubude. Iphaneli ingaphezulu. Usayizi uyahluka ngemodeli.",
    size_e: "Ilingana nebhodlela le-2L — cishe 20 cm ubude. Usayizi uyahluka ngemodeli.",
    box_s1: "Ikhamera yelanga ye-PTZ (iphaneli ifakiwe)",
    box_s2: "Ibhulakethi nebhande — udonga, isigxobo noma isihlahla",
    box_s3: "Izikulufu",
    box_s4: "Intambo ye-USB yokushaja",
    box_s5: "Incwadi yemiyalelo",
    box_e1: "Ikhamera ye-PTZ",
    box_e2: "I-adaptha yamandla nentambo",
    box_e3: "Ibhulakethi",
    box_e4: "Izikulufu",
    box_e5: "Incwadi yemiyalelo",
    alt_elec: "Ikhamera emhlophe efakwe odongeni lwangaphandle",
  },
  st: {
    q_when: "O e hloka neng?",
    w_asap: "Kapele kamoo ho kgonehang",
    w_month: "Pele kgwedi e fela",
    w_look: "Ke sheba ditheko feela",
    pl_home: "Lapeng",
    pl_biz: "Kgwebo / lebenkele",
    pl_farm: "Polasi / setsha",
    pl_site: "Sebaka sa kaho",
    q_details: "Dintlha tsa hao",
    q_town: "Toropo kapa motse",
    q_notes: "Ho na le ho hong?",
    q_copy: "Kopitsa molaetsa",
    q_copied: "E kopitsitswe!",
    listen: "Mamela",
    stop: "Ema",
    skip: "Tlolela ho dikahare",
    nav_cameras: "Dikamera",
    nav_how: "E sebetsa jwang",
    nav_why: "Ke hobaneng rona",
    nav_contact: "Ikopanye le rona",
    enquire: "Botsa",
    eyebrow_hero: "Dikamera tsa tshireletso tsa solar le motlakase",
    h1: "Tshireletso e sa robale.",
    lead_hero: "Dikamera tsa matlo le dikgwebo tseo o ka di shebang ka mohala wa hao. Re di rekisa mme re di kenya hantle, Limpopo le Gauteng.",
    btn_view: "Sheba dikamera",
    btn_chat: "Buisana le rona ho WhatsApp",
    pt1: "E ntse e sebetsa nakong ya load shedding",
    pt2: "Sheba ka ho toba fonong ya hao",
    pt3: "Re o kenyetsa yona",
    alt_hero: "Kamera e kentsweng kantle le pono ya Yoosee app",
    eyebrow_products: "Dikamera tsa rona",
    h2_products: "Ditsela tse pedi tsa ho ba le motlakase.",
    lead_products: "Kgetha e loketsang thepa ya hao. Tse pedi di romela video ya nnete le di-itemoso mohaleng wa hao.",
    tag_solar: "Ha ho hlokahale dithapo",
    name_solar: "Kamera ya Solar",
    desc_solar: "E tjarja motsheare mme e rekota bosiu. Ha e hloke sekenya, ka hona e lokela mamati, mejarata le meaho ya kantle, mme e tswela pele ha motlakase o tima.",
    sp1: "Sheba ka ho phela ho Yoosee app, kae kapa kae",
    sp2: "Phanele ya letsatsi le betri — ha ho hlokahale dithapo",
    sp3: "E sebetsa nakong ya load shedding",
    sp4: "Di-itemoso tsa motsamao di ya mohaleng wa hao",
    sp5: "Pono ya bosiu le puisano ka mahlakore a mabedi",
    btn_wa: "Botsa ho WhatsApp",
    alt_solar: "Kamera ya solar e kenngwang leboteng",
    tag_elec: "Motlakase 24/7",
    name_elec: "Kamera ya Motlakase",
    desc_elec: "E sekenya motlakaseng bakeng sa ho lekola ntle le ho ema. Kgetho e tsitsitseng bakeng sa mafelo a haufi le sekenya: e kenye hang mme o e siee e sebetsa.",
    ep1: "Sheba ka ho phela ho Yoosee app, kae kapa kae",
    ep2: "Motlakase o tswelang pele 24/7",
    ep3: "Di-itemoso tsa motsamao di ya mohaleng wa hao",
    ep4: "Pono ya bosiu le puisano ka mahlakore a mabedi",
    ep5: "E kenngwa ka potlako",
    eyebrow_how: "E sebetsa jwang",
    h2_how: "Ho tloha molaetseng ho ya ho kengwa.",
    st1_t: "Re romele molaetsa",
    st1_p: "Re bolelle ho WhatsApp hore na o batla ho lebela eng: monyako, lejarata kapa lebenkele.",
    st2_t: "Fumana theko e hlakileng",
    st2_p: "Re o eletsa solar kapa motlakase sebaka sa hao mme re o fa theko e le nngwe, ntle le ditjeo tse patiloeng.",
    st3_t: "Re e kenya",
    st3_p: "Re kenya kamera, re e kopanye le mohala wa hao mme re o bontshe hore app e sebediswa jwang.",
    eyebrow_why: "Ke hobaneng rona",
    h2_why: "Tshireletso e bonolo, e entsweng hantle.",
    f1_t: "E etseditsweng maemo a SA",
    f1_p: "Kamera ya solar e tswela pele ho rekota ha motlakase o tima.",
    f2_t: "Ho kengwa ka botsebi",
    f2_p: "Re kenya kamera ka nngwe ka borona mme re e beha moo e bonang hantle.",
    f3_t: "Sheba ho tloha kae kapa kae",
    f3_p: "Lekola thepa ya hao ho Yoosee app, mosebetsing kapa matsatsing a phomolo.",
    f4_t: "Theko e hlakileng",
    f4_p: "Re bolelle seo o se hlokang mme o fumane theko e hlakileng pele mosebetsi o qala.",
    areas_t: "Dibaka",
    area_label: "Hlahloba hore na re fihla sebakeng sa hao",
    area_ph: "Ngola toropo, sabareng kapa motse…",
    area_yes: "E! Re fihla {place}. Re ka o rekisetsa mme ra o kengela.",
    area_no: "{place} ha e Limpopo kapa Gauteng. Re romele molaetsa, re ka thusa.",
    area_none: "Ha re a fumana sebaka seo mmapeng — ha ho bothata.",
    area_err: "Ha re kgone ho batla hona jwale. Re botse ho WhatsApp.",
    area_btn: "Kopa theko",
    area_manual: "Ha o fumane motse wa hao? Kgetha provense",
    area_which: "{place} e provenseng efe?",
    area_other: "Sebakeng se seng",
    contact_h2: "O ikemiseditse ho sireletsa thepa ya hao?",
    contact_lead: "Re romele molaetsa ho WhatsApp. Re bolelle seo o se hlokang ho sireletsa, fumana theko mme o behele kengwa.",
    btn_wa2: "Re romele WhatsApp",
    btn_call: "Letsa",
    btn_email: "Re romele email",
    footer_note: "Dikamera tsa tshireletso, di rekiswa mme di kengwa Limpopo le Gauteng kaofela.",
    video_cap: "Seo o tla se bona — live le taolo ya kamera ho Yoosee app:",
    nav_compare: "Bapisa",
    nav_quote: "Fumana theko",
    nav_faq: "Dipotso",
    hint: "Tobetsa ho bona ditshwantsho le dintlha",
    btn_details: "Bona ditshwantsho le dintlha",
    stat1: "Ho hlokomela fonong ya hao",
    stat2: "Mekgwa ya matla: letsatsi kapa motlakase",
    stat3: "Molaetsa wa WhatsApp ho fumana theko",
    stat4: "Tse hlokahalang bakeng sa kamera ya letsatsi",
    pick_eyebrow: "Ha o na bonnete?",
    pick_h2: "Fumana kamera ya hao ka ho tobetsa habedi.",
    pick_lead: "Araba dipotso tse pedi mme re tla o bontsha e o loketseng.",
    q1: "Na ho na le polaka haufi le moo kamera e tla ba teng?",
    q2: "Na motlakase o tlwaetse ho tima sebakeng sa hao?",
    q1a: "E, e haufi",
    q1b: "Tjhe / e hole",
    q2a: "E, load shedding",
    q2b: "Ha ho jwalo",
    pick_rec: "Re kgothaletsa:",
    pick_view: "Bona dintlha",
    pick_ask: "Botsa ka yona",
    why1: "Ha e hloke polaka. Phanele e tjhaja betri, o ka e beha hekeng, palong, sefateng kapa moahong.",
    why2: "Le ha polaka e le haufi, ya letsatsi e tswela pele ho rekota nakong ya load shedding.",
    why3: "Ha polaka e le haufi mme motlakase o sa time, kamera ya motlakase e sebetsa ntle le ho emisa.",
    cmp_cap: "Ka thoko le e nngwe",
    cmp_solar: "Letsatsi",
    cmp_elec: "Motlakase",
    q_notsure: "Ha ke na bonnete",
    r1: "Mohlodi wa matla",
    r2: "Load shedding",
    r3: "Ho hlokahala dithapo",
    r4: "E loketse",
    r5: "Ho shebella live ho Yoosee app",
    r6: "Ditemoso tsa motsamao",
    r7: "Ho bona bosiu le ho bua",
    r8: "E hloka Wi-Fi",
    c1s: "Phanele ya letsatsi le betri",
    c1e: "Polaka ya motlakase",
    c2s: "E tswela pele ho sebetsa",
    c2e: "E tima le motlakase*",
    c3s: "Ha ho letho",
    c3e: "Thapo e yang polakeng",
    c4s: "Diheke, mabala, dipolasi",
    c4e: "Matlo, mabenkele, menyako",
    yes: "E",
    cmp_note: "* Ntle le ha e hoketswe ho inverter kapa UPS. Re botse ka mekgwa.",
    q_h2: "Haha kopo ya hao.",
    q_lead: "Kgetha seo o se hlokang mme re tla se romela ho WhatsApp se loketse.",
    qp1: "Keletso ya mahala ya moo o behang dikamera",
    qp2: "Theko e le nngwe e hlakileng pele mosebetsi o qala",
    qp3: "Re kenya app fonong ya hao",
    q_type: "Mofuta wa kamera",
    q_qty: "Dikamera tse kae?",
    q_area: "Sebaka sa hao",
    q_place: "O batla ho sireletsa eng?",
    q_install: "Ke batla e kengwa ke lona",
    q_name: "Lebitso la hao",
    optional: "(ha ho qobellwe)",
    q_preview: "Molaetsa",
    q_send: "Romela ho WhatsApp",
    faq_h2: "Dipotso tseo batho ba di botsang.",
    faq_lead: "Ha o bone ya hao? Re botse ho WhatsApp.",
    fq1: "Na dikamera di hloka Wi-Fi?",
    fa1: "E. Dikamera di hokahana le Wi-Fi ya hao hore o di bone ho Yoosee app. Haeba ho se Wi-Fi, re bolelle re tla o eletsa.",
    fq2: "Na kamera ya letsatsi e sebetsa bosiu le matsatsing a maru?",
    fa2: "E. Phanele e tjhaja betri motshehare, betri e sebedisa kamera bosiu. Matsatsi a mangata a maru a ka fokotsa tjhaje, kahoo re beha phanele moo e fumanang letsatsi haholo.",
    fq3: "Na nka shebella ke le kae kapa kae?",
    fa3: "E. Haeba fono ya hao e na le inthanete o ka bula Yoosee app mme wa bona live.",
    fq4: "Na e a rekota, kapa e bontsha live feela?",
    fa4: "Ka bobedi. O bona live nako efe kapa efe, mme kamera e ka rekota ho memory card. Ditemoso di o bolella ha ho na le se etsahalang.",
    fq5: "Na batho ba bangata ba ka shebella kamera?",
    fa5: "E. O ka arolelana le lelapa kapa basebetsi ho Yoosee app.",
    fq6: "Ho kenya ho nka nako e kae?",
    fa6: "Hangata dihora tse mmalwa, ho latela palo ya dikamera. Re kenya tsohle, re hokahanya le fono ya hao mme re o bontsha.",
    fq7: "Le kenya dibakeng dife?",
    fa7: "Ngola toropo kapa motse wa hao patlong ya sebaka leqepheng lena. Ha o o fumane? Re romele molaetsa ho WhatsApp.",
    fq8: "Ke lefa jwang?",
    fa8: "Re romele molaetsa ho WhatsApp re tla o hlalosetsa mekgwa ya ho lefa.",
    m_box: "Se ka lebokoseng",
    m_size: "Boholo",
    mdesc_s: "E tjhaja motshehare, e rekota bosiu. Ha e hloke polaka — e loketse diheke le mabala, mme e sebetsa le ha motlakase o timile.",
    mdesc_e: "E kenngwa motlakaseng ho hlokomela ntle le ho emisa. E kenye hang mme o e tlohele e sebetsa.",
    size_s: "E lekana le botlolo ya 2L — hoo e ka bang 20 cm bolelele. Phanele e kaholimo. Boholo bo fapana ka mohlala.",
    size_e: "E lekana le botlolo ya 2L — hoo e ka bang 20 cm bolelele. Boholo bo fapana ka mohlala.",
    box_s1: "Kamera ya letsatsi ya PTZ (phanele e kentswe)",
    box_s2: "Borakete le lebanta — lebota, palo kapa sefate",
    box_s3: "Disekurufu",
    box_s4: "Thapo ya USB ya ho tjhaja",
    box_s5: "Buka ya ditaelo",
    box_e1: "Kamera ya PTZ",
    box_e2: "Adaptara ya matla le thapo",
    box_e3: "Borakete",
    box_e4: "Disekurufu",
    box_e5: "Buka ya ditaelo",
    alt_elec: "Kamera e tshweu e kentsweng leboteng la kantle",
  },
  ts: {
    q_when: "U yi lava rini?",
    w_asap: "Hi ku hatlisa",
    w_month: "Ku nga si hela n’hweti",
    w_look: "Ndzi languta minxavo ntsena",
    pl_home: "Kaya",
    pl_biz: "Bindzu / xitolo",
    pl_farm: "Purasi / xitandi",
    pl_site: "Ndhawu yo aka",
    q_details: "Vuxokoxoko bya wena",
    q_town: "Doroba kumbe muganga",
    q_notes: "Ku na swin’wana?",
    q_copy: "Kopa rungula",
    q_copied: "Swi kopiwile!",
    listen: "Yingisela",
    stop: "Yima",
    skip: "Tlulela eka leswi nga endzeni",
    nav_cameras: "Tikhamera",
    nav_how: "Ku tirha",
    nav_why: "Hikokwalaho ka yini u fanele ku hlawula hina",
    nav_contact: "Hi tihlanganise na hina",
    enquire: "Vutisa",
    eyebrow_hero: "Tikhamera ta vuhlayiseki ta dyambu na gezi",
    h1: "Vuhlayiseki lebyi nga etleriki.",
    lead_hero: "Tikhamera ta makaya na mabindzu leti u nga ti langutaka hi riqingho ra wena. Ha ti xavisa naswona hi ti nghenisa kahle, eLimpopo na Gauteng.",
    btn_view: "Vona tikhamera",
    btn_chat: "Vulavula na hina eka WhatsApp",
    pt1: "Yi ya emahlweni yi tirha hi nkarhi wa load shedding",
    pt2: "Vona leswi humelelaka hi riqingho ra wena",
    pt3: "Ha ku nghenisela yona",
    alt_hero: "Khamera leyi nghenisiweke ehandle na xivono xa Yoosee app",
    eyebrow_products: "Tikhamera ta hina",
    h2_products: "Tindlela timbirhi ta ku va na matimba.",
    lead_products: "Hlawula leyi fanelaka ndhawu ya wena. Hatimbirhi ti rhumela vhidiyo leyi hanyaka na switsundzuxo eriqinghweni ra wena.",
    tag_solar: "A ku laveki tintambu",
    name_solar: "Khamera ya Dyambu",
    desc_solar: "Yi chaja nhlikanhi kutani yi rhekhoda nivusiku. A yi lavi pulaga, hikokwalaho yi ringanela magede, tijarata na miako ya le handle, naswona yi ya emahlweni yi tirha loko gezi ri timekile.",
    sp1: "Languta hi ku kongoma eka Yoosee app, kun'wana na kun'wana",
    sp2: "Phanele ya dyambu na betiri — a ku laveki tintambu",
    sp3: "Yi tirha hi nkarhi wa load shedding",
    sp4: "Switsundzuxo swa ku famba-famba swi ta eriqinghweni ra wena",
    sp5: "Ku vona nivusiku na mpfumawulo wa matlhelo mambirhi",
    btn_wa: "Vutisa eka WhatsApp",
    alt_solar: "Khamera ya dyambu yi nghenisiwa ekhumbini",
    tag_elec: "Gezi 24/7",
    name_elec: "Khamera ya Gezi",
    desc_elec: "Yi pulake egezini leswaku yi rindza handle ko yima. Nhlawulo lowu tshembekaka wa tindhawu leti nga kusuhi na pulaga: yi nghenise kan'we kutani u yi tshika yi tirha.",
    ep1: "Languta hi ku kongoma eka Yoosee app, kun'wana na kun'wana",
    ep2: "Gezi leri nga heriki 24/7",
    ep3: "Switsundzuxo swa ku famba-famba swi ta eriqinghweni ra wena",
    ep4: "Ku vona nivusiku na mpfumawulo wa matlhelo mambirhi",
    ep5: "Yi nghenisiwa hi ku hatlisa",
    eyebrow_how: "Ndlela leyi swi tirhaka ha yona",
    h2_how: "Ku suka eka rungula ku ya eka ku nghenisiwa.",
    st1_t: "Hi rhumele rungula",
    st1_p: "Hi byele eka WhatsApp leswaku u lava ku rindza yini: nyangwa, jarata kumbe xitolo.",
    st2_t: "Kuma nxavo lowu twisisekaka",
    st2_p: "Hi ku tsundzuxa hi dyambu kumbe gezi eka ndhawu ya wena kutani hi ku nyika nxavo wun'we, handle ka tihakelo leti fihliweke.",
    st3_t: "Ha yi nghenisa",
    st3_p: "Hi nghenisa khamera, hi yi hlanganisa na riqingho ra wena kutani hi ku kombisa ndlela yo tirhisa app.",
    eyebrow_why: "Hikokwalaho ka yini u fanele ku hlawula hina",
    h2_why: "Vuhlayiseki byo olova, lebyi endliweke kahle.",
    f1_t: "Yi endleriwe swiyimo swa SA",
    f1_p: "Khamera ya dyambu yi ya emahlweni yi rhekhoda loko gezi ri timekile.",
    f2_t: "Ku nghenisiwa hi vatirhi va vutshila",
    f2_p: "Hi nghenisa khamera yin'wana na yin'wana hi hexe kutani hi yi veka laha yi vonaka kahle.",
    f3_t: "Languta u ri kun'wana na kun'wana",
    f3_p: "Kambela ndhawu ya wena eka Yoosee app, entirhweni kumbe eku wiseni.",
    f4_t: "Nxavo lowu twisisekaka",
    f4_p: "Hi byele leswi u swi lavaka kutani u kuma nxavo lowu twisisekaka ntirho wu nga si sungula.",
    areas_t: "Tindhawu",
    area_label: "Kambela loko hi fika endhawini ya wena",
    area_ph: "Tsala doroba, xiphemu kumbe muganga…",
    area_yes: "Ina! Ha fika e{place}. Hi nga ku xavisela kutani hi ku nghenisela.",
    area_no: "{place} a yi le Limpopo kumbe Gauteng. Hi rhumele rungula, hi nga ha pfuna.",
    area_none: "A hi yi kumanga ndhawu yoleyo emepeni — a swi na mhaka.",
    area_err: "Ku lava a swi tirhi sweswi. Hi vutise eka WhatsApp.",
    area_btn: "Kombela nxavo",
    area_manual: "A wu wu kumi muganga wa wena? Hlawula xifundzankulu",
    area_which: "{place} yi le ka xifundzankulu xihi?",
    area_other: "Ndhawu yin'wana",
    contact_h2: "U lunghekele ku sirhelela ndhawu ya wena?",
    contact_lead: "Hi rhumele rungula eka WhatsApp. Hi byele leswi u lavaka ku swi sirhelela, kuma nxavo kutani u veka siku ro nghenisa.",
    btn_wa2: "Hi rhumele WhatsApp",
    btn_call: "Ringela",
    btn_email: "Hi rhumele email",
    footer_note: "Tikhamera ta vuhlayiseki, ti xavisiwa na ku nghenisiwa eLimpopo na Gauteng hinkwayo.",
    video_cap: "Leswi u nga ta swi vona — ku langutiwa ka vhidiyo leyi hanyaka na ku lawuriwa ka khamera eka Yoosee app:",
    nav_compare: "Pimanisa",
    nav_quote: "Kuma nxavo",
    nav_faq: "Swivutiso",
    hint: "Khumba ku vona swifaniso na vuxokoxoko",
    btn_details: "Vona swifaniso na vuxokoxoko",
    stat1: "Ku rindza hi riqingho ra wena",
    stat2: "Tindlela ta matimba: dyambu kumbe gezi",
    stat3: "Rungula ra WhatsApp ku kuma nxavo",
    stat4: "Leti lavekaka eka khamera ya dyambu",
    pick_eyebrow: "A wu tiyiseki?",
    pick_h2: "Kuma khamera ya wena hi ku khumba kambirhi.",
    pick_lead: "Hlamula swivutiso swimbirhi kutani hi ta ku kombisa leyi ku faneleke.",
    q1: "Xana ku na pulaga kusuhi na laha khamera yi nga ta va kona?",
    q2: "Xana gezi ra talela ku tima endhawini ya wena?",
    q1a: "Ina, yi kusuhi",
    q1b: "E-e / yi le kule",
    q2a: "Ina, load shedding",
    q2b: "Hakanyingi a ri timi",
    pick_rec: "Hi bumabumela:",
    pick_view: "Vona vuxokoxoko",
    pick_ask: "Vutisa hi yona",
    why1: "A yi lavi pulaga. Phanele yi chaja betiri, u nga yi veka egedeni, ephaleni, ensinyeni kumbe emuakweni.",
    why2: "Hambiloko pulaga yi ri kusuhi, ya dyambu yi ya emahlweni yi rhekhoda hi nkarhi wa load shedding.",
    why3: "Loko pulaga yi ri kusuhi naswona gezi ri nga timi, khamera ya gezi yi tirha handle ko yima.",
    cmp_cap: "Tlhelo na tlhelo",
    cmp_solar: "Dyambu",
    cmp_elec: "Gezi",
    q_notsure: "A ndzi tiyiseki",
    r1: "Xihlovo xa matimba",
    r2: "Load shedding",
    r3: "Tintambu leti lavekaka",
    r4: "Yi ringanela",
    r5: "Ku languta hi ku kongoma eka Yoosee app",
    r6: "Switsundzuxo swa ku famba-famba",
    r7: "Ku vona nivusiku na ku vulavula",
    r8: "Yi lava Wi-Fi",
    c1s: "Phanele ya dyambu na betiri",
    c1e: "Pulaga ya gezi",
    c2s: "Yi ya emahlweni yi tirha",
    c2e: "Yi tima na gezi*",
    c3s: "A ku na nchumu",
    c3e: "Ntambu yo ya epulageni",
    c4s: "Magede, tijarata, mapurasi",
    c4e: "Tiyindlu, switolo, tinyangwa",
    yes: "Ina",
    cmp_note: "* Handle ka loko yi hlanganisiwile eka inverter kumbe UPS. Hi vutise hi tindlela.",
    q_h2: "Aka xikombelo xa wena.",
    q_lead: "Hlawula leswi u swi lavaka kutani hi ta swi rhumela eka WhatsApp swi lunghile.",
    qp1: "Ndzayo ya mahala ya laha u nga vekaka tikhamera",
    qp2: "Nxavo wun'we lowu twisisekaka ku nga si sunguriwa",
    qp3: "Hi veka app eriqinghweni ra wena",
    q_type: "Muxaka wa khamera",
    q_qty: "Tikhamera tingani?",
    q_area: "Ndhawu ya wena",
    q_place: "U lava ku sirhelela yini?",
    q_install: "Ndzi lava yi nghenisiwa hi n'wina",
    q_name: "Vito ra wena",
    optional: "(a swi boheki)",
    q_preview: "Rungula",
    q_send: "Rhumela eka WhatsApp",
    faq_h2: "Swivutiso leswi vanhu va swi vutisaka.",
    faq_lead: "A wu xi voni xa wena? Hi vutise eka WhatsApp.",
    fq1: "Xana tikhamera ti lava Wi-Fi?",
    fa1: "Ina. Tikhamera ti hlangana na Wi-Fi ya wena leswaku u ti vona eka Yoosee app. Loko ku nga ri na Wi-Fi, hi byele kutani hi ta ku tsundzuxa.",
    fq2: "Xana khamera ya dyambu ya tirha nivusiku na masiku ya mapapa?",
    fa2: "Ina. Phanele yi chaja betiri nhlikanhi, kutani betiri yi tirhisa khamera nivusiku. Masiku yo tala ya mapapa ya nga hunguta ku chaja, hikokwalaho hi veka phanele laha yi kumaka dyambu swinene.",
    fq3: "Xana ndzi nga languta ndzi ri kun'wana na kun'wana?",
    fa3: "Ina. Loko riqingho ra wena ri ri na inthanete u nga pfula Yoosee app kutani u vona leswi humelelaka.",
    fq4: "Xana ya rhekhoda, kumbe yi kombisa ntsena leswi humelelaka?",
    fa4: "Hatimbirhi. U nga vona leswi humelelaka nkarhi wihi na wihi, naswona khamera yi nga rhekhoda eka memory card. Switsundzuxo swi ku byela loko ku ri na leswi humelelaka.",
    fq5: "Xana vanhu vo hlaya va nga languta khamera?",
    fa5: "Ina. U nga avelana na ndyangu kumbe vatirhi eka Yoosee app.",
    fq6: "Ku nghenisa swi teka nkarhi wo tani hi kwihi?",
    fa6: "Hakanyingi i tiawara ti nga ri tingani, ku ya hi nhlayo ya tikhamera. Hi nghenisa hinkwaswo, hi hlanganisa na riqingho ra wena kutani hi ku kombisa.",
    fq7: "Mi nghenisa eka tindhawu tihi?",
    fa7: "Tsala doroba kumbe muganga wa wena eka ku lava ndhawu eka pheji leri. A wu wu kumi? Hi rhumele rungula eka WhatsApp.",
    fq8: "Ndzi hakela njhani?",
    fa8: "Hi rhumele rungula eka WhatsApp kutani hi ta ku hlamusela tindlela to hakela.",
    m_box: "Leswi nga ebokisini",
    m_size: "Sayizi",
    mdesc_s: "Yi chaja nhlikanhi, yi rhekhoda nivusiku. A yi lavi pulaga — yi ringanela magede na tijarata, naswona ya tirha hambiloko gezi ri timekile.",
    mdesc_e: "Yi pulakiwa egezini leswaku yi rindza handle ko yima. Yi nghenise kan'we kutani u yi tshika yi tirha.",
    size_s: "Yi ringana na bodlhela ra 2L — kwalomu ka 20 cm hi ku leha. Phanele yi le henhla. Sayizi yi hambana hi modele.",
    size_e: "Yi ringana na bodlhela ra 2L — kwalomu ka 20 cm hi ku leha. Sayizi yi hambana hi modele.",
    box_s1: "Khamera ya dyambu ya PTZ (phanele yi nghenisiwile)",
    box_s2: "Buraketi na bandhi — khumbi, phale kumbe nsinya",
    box_s3: "Swikurufu",
    box_s4: "Ntambu ya USB yo chaja",
    box_s5: "Buku ya swiletelo",
    box_e1: "Khamera ya PTZ",
    box_e2: "Adapta ya gezi na ntambu",
    box_e3: "Buraketi",
    box_e4: "Swikurufu",
    box_e5: "Buku ya swiletelo",
    alt_elec: "Khamera yo basa leyi nghenisiweke ekhumbini ra le handle",
  },
};

const LANG_KEY = "ks-lang";

function setLang(lang) {
  const dict = I18N[lang];
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.dataset.i18n;
    const text = dict ? dict[key] : el.dataset.i18nEn;
    if (text !== undefined) el.textContent = text;
  });
  document.querySelectorAll("[data-i18n-ph]").forEach((el) => {
    const text = dict ? dict[el.dataset.i18nPh] : el.dataset.i18nPhEn;
    if (text !== undefined) el.placeholder = text;
  });
  document.querySelectorAll("[data-i18n-alt]").forEach((el) => {
    const key = el.dataset.i18nAlt;
    const text = dict ? dict[key] : el.dataset.i18nAltEn;
    if (text !== undefined) el.alt = text;
  });
  localStorage.setItem(LANG_KEY, lang);
  if (pickKey) showPick();
  if (!modal.hidden && lastGallery) openGallery(lastGallery);
}

// stash English originals once, so switching back doesn't need an en dict
document.querySelectorAll("[data-i18n]").forEach((el) => {
  el.dataset.i18nEn = el.textContent.trim();
});
document.querySelectorAll("[data-i18n-alt]").forEach((el) => {
  el.dataset.i18nAltEn = el.alt;
});
document.querySelectorAll("[data-i18n-ph]").forEach((el) => {
  el.dataset.i18nPhEn = el.placeholder;
});

const langSelect = document.getElementById("lang");
if (langSelect) {
  langSelect.addEventListener("change", () => setLang(langSelect.value));
  const saved = localStorage.getItem(LANG_KEY);
  if (saved && saved !== "en") {
    langSelect.value = saved;
    setLang(saved);
  }
}

// ===== Voice reader =====
// Reads every translatable element on the page in the current language.
const ttsBtn = document.getElementById("tts-btn");
const ttsLabel = ttsBtn.querySelector(".tts-label");
let speaking = false;
let voices = [];

function loadVoices() {
  voices = speechSynthesis.getVoices();
}
loadVoices();
speechSynthesis.onvoiceschanged = loadVoices;

function pickVoice(lang) {
  const norm = lang.toLowerCase();
  const matches = voices.filter(
    (v) =>
      v.lang.toLowerCase() === norm ||
      v.lang.toLowerCase().startsWith(norm + "-") ||
      v.lang.toLowerCase() === norm + "-za"
  );
  // prefer modern "natural" voices — they sound far less robotic
  return (
    matches.find((v) => /natural|online|neural|google/i.test(v.name)) || matches[0]
  );
}

const ttsAudio = new Audio();
ttsAudio.preload = "auto";
let activeTtsPlayer = null;

function stopSpeaking() {
  if (keepAlive) { clearInterval(keepAlive); keepAlive = null; }
  speechSynthesis.cancel();
  ttsAudio.pause();
  ttsAudio.currentTime = 0;
  if (activeTtsPlayer) { activeTtsPlayer.pause(); activeTtsPlayer = null; }
  speaking = false;
  ttsBtn.classList.remove("playing");
  const dict = I18N[document.documentElement.lang];
  ttsLabel.textContent = dict?.listen || ttsLabel.dataset.i18nEn || "Listen";
}

// Hardcoded voice-over script — a sales pitch, not a page readout.
const NARRATION =
  "Welcome to Khakhu's Eye. " +
  "Security that never sleeps. " +
  "Two cameras. One promise: your property, watched day and night. " +
  "The solar powered camera — no wires, no plug, no problem. " +
  "It charges in the sun and keeps recording even when load shedding hits. " +
  "The electric powered camera — plug it in, and it's on duty, twenty four seven. " +
  "Both send live video and motion alerts straight to your phone, through the Yoosee app. " +
  "At work, on holiday, anywhere — you're always watching. " +
  "And we don't just sell them. We install them properly — anywhere in Limpopo and Gauteng. " +
  "Ready to secure your place? Tap the WhatsApp button and talk to us today. " +
  "Khakhu's Eye. Simple security, done right.";

function speakPage() {
  stopSpeaking();
  speaking = true;
  ttsBtn.classList.add("playing");
  ttsLabel.textContent = I18N[document.documentElement.lang]?.stop || "Stop";
  // pre-recorded voice-over hosted with the site: instant, works on every phone
  activeTtsPlayer = ttsAudio;
  ttsAudio.onended = () => speaking && stopSpeaking();
  ttsAudio.onerror = null;
  if (!ttsAudio.src.endsWith("narration.mp3")) ttsAudio.src = "audio/narration.mp3";
  ttsAudio.currentTime = 0;
  ttsAudio.play().catch(() => {
    if (!speaking) return;
    stopSpeaking();
    ttsLabel.textContent = "Can't play audio — check connection";
  });
}

let keepAlive = null;
let usedGoogleTts = false;

function speakWithSynthesis() {
  const voice = pickVoice("en") || voices[0];
  const chunks = NARRATION.match(/[^.!?]+[.!?]*/g) || [NARRATION];

  // Android Chrome: resume() keep-alive stops the engine pausing mid-speech
  speechSynthesis.resume();
  keepAlive = setInterval(() => speechSynthesis.resume(), 5000);

  let started = false;
  let failed = false;
  chunks.forEach((chunk, i) => {
    const u = new SpeechSynthesisUtterance(chunk.trim());
    u.lang = voice?.lang || "en";
    if (voice) u.voice = voice;
    u.rate = 1.0;
    u.pitch = 1.05;
    if (i === 0) {
      u.onstart = () => { started = true; };
      u.onerror = () => { failed = true; };
    }
    speechSynthesis.speak(u);
  });

  // if the engine never starts (iPhone silent mode, missing voices, etc.),
  // fall back to streamed audio
  setTimeout(() => {
    if (speaking && !started && !speechSynthesis.speaking && !speechSynthesis.pending) {
      speechSynthesis.cancel();
      if (!usedGoogleTts) speakWithGoogleTts();
    }
  }, 1500);

  // reset button when the queue finishes
  const check = setInterval(() => {
    if (!speechSynthesis.speaking && !speechSynthesis.pending) {
      clearInterval(check);
      if (speaking && started) stopSpeaking();
    }
  }, 500);
}

function speakWithGoogleTts() {
  usedGoogleTts = true;
  const chunks = (NARRATION.match(/[^.!?]+[.!?]*/g) || [NARRATION])
    .map((c) => c.trim())
    .filter(Boolean);
  // preload every chunk at once so there's no pause between sentences
  const players = chunks.map((c) => {
    const a = new Audio();
    a.preload = "auto";
    a.src = `https://translate.google.com/translate_tts?ie=UTF-8&tl=en&client=gtx&q=${encodeURIComponent(c)}`;
    return a;
  });
  let i = 0;
  const next = () => {
    if (!speaking || i >= players.length) { if (speaking) stopSpeaking(); return; }
    const a = players[i++];
    activeTtsPlayer = a;
    a.onended = next;
    a.onerror = next;
    a.play().catch(() => {
      stopSpeaking();
      ttsLabel.textContent = "Can't play audio — check connection";
    });
  };
  next();
}

ttsBtn.addEventListener("click", () => {
  if (!("speechSynthesis" in window)) return;
  speaking ? stopSpeaking() : speakPage();
});

// stop reading if the language changes or the page unloads
if (langSelect) langSelect.addEventListener("change", stopSpeaking);
window.addEventListener("pagehide", stopSpeaking);
