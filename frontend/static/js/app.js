// =====================================================================
// KASI (កសិ) — frontend logic
// Backend API is untouched; this file only renders/talks to it in Khmer.
// =====================================================================

let session = null; // { farmer_id, name, province }

// ---------- Reference data (Khmer labels; values stay English to match backend) ----------
const CATEGORY_INFO = {
  Rice:       { icon: "🌾", label: "ស្រូវ" },
  Vegetables: { icon: "🥬", label: "បន្លែ" },
  Fruits:     { icon: "🍎", label: "ផ្លែឈើ" },
  Meat:       { icon: "🥩", label: "សាច់" },
  Fish:       { icon: "🐟", label: "ត្រី" },
  Flowers:    { icon: "🌸", label: "ផ្កា" },
  Other:      { icon: "📦", label: "ផ្សេងៗ" },
};

const PROVINCES = [
  ["Phnom Penh", "ភ្នំពេញ"],
  ["Battambang", "បាត់ដំបង"],
  ["Siem Reap", "សៀមរាប"],
  ["Kampong Cham", "កំពង់ចាម"],
  ["Kampong Speu", "កំពង់ស្ពឺ"],
  ["Kampong Thom", "កំពង់ធំ"],
  ["Kandal", "កណ្តាល"],
  ["Kratie", "ក្រចេះ"],
  ["Prey Veng", "ព្រៃវែង"],
  ["Pursat", "ពោធិ៍សាត់"],
  ["Takeo", "តាកែវ"],
  ["Svay Rieng", "ស្វាយរៀង"],
  ["Banteay Meanchey", "បន្ទាយមានជ័យ"],
];

const WEATHER_ICON = {
  "Clear sky": "☀️", "Mainly clear": "🌤️", "Partly cloudy": "⛅", "Overcast": "☁️",
  "Fog": "🌫️", "Depositing rime fog": "🌫️",
  "Light drizzle": "🌦️", "Moderate drizzle": "🌦️", "Dense drizzle": "🌧️",
  "Slight rain": "🌧️", "Moderate rain": "🌧️", "Heavy rain": "⛈️",
  "Rain showers": "🌦️", "Moderate showers": "🌦️", "Violent showers": "⛈️",
  "Thunderstorm": "⛈️", "Thunderstorm with hail": "⛈️", "Unknown": "🌡️",
};
const WEATHER_KM = {
  "Clear sky": "មេឃស្រឡះ", "Mainly clear": "ស្រឡះភាគច្រើន", "Partly cloudy": "ស្រទុំខ្លះ", "Overcast": "ស្រទុំពេញ",
  "Fog": "អ័ព្ទ", "Depositing rime fog": "អ័ព្ទទឹកកក",
  "Light drizzle": "ភ្លៀងបន្តិច", "Moderate drizzle": "ភ្លៀងល្មម", "Dense drizzle": "ភ្លៀងខ្លាំង",
  "Slight rain": "ភ្លៀងតិចៗ", "Moderate rain": "ភ្លៀងល្មម", "Heavy rain": "ភ្លៀងខ្លាំង",
  "Rain showers": "ភ្លៀងផ្លុំ", "Moderate showers": "ភ្លៀងផ្លុំល្មម", "Violent showers": "ភ្លៀងផ្លុំខ្លាំង",
  "Thunderstorm": "ព្យុះផ្គររន្ទះ", "Thunderstorm with hail": "ព្យុះផ្គររន្ទះមានព្រិល", "Unknown": "មិនស្គាល់",
};

function catIcon(cat) { return (CATEGORY_INFO[cat] || CATEGORY_INFO.Other).icon; }
function catLabel(cat) { return (CATEGORY_INFO[cat] || { label: cat }).label; }
function provinceLabel(en) { const hit = PROVINCES.find(p => p[0] === en); return hit ? hit[1] : en; }
function weatherIcon(desc) { return WEATHER_ICON[desc] || "🌡️"; }
function weatherKm(desc) { return WEATHER_KM[desc] || desc; }

// ---------- Populate province selects ----------
function fillProvinceSelect(select, { placeholder } = {}) {
  if (placeholder) {
    const opt = document.createElement("option");
    opt.value = ""; opt.textContent = placeholder;
    select.appendChild(opt);
  }
  PROVINCES.forEach(([en, km]) => {
    const opt = document.createElement("option");
    opt.value = en;
    opt.textContent = `📍 ${km}`;
    select.appendChild(opt);
  });
}
fillProvinceSelect(document.getElementById("regProvince"), { placeholder: "ជ្រើសរើសខេត្ត…" });
fillProvinceSelect(document.getElementById("weatherProvince"));
document.getElementById("weatherProvince").value = "Phnom Penh";

// ---------- Tab switching (works for header tabs + quick-nav cards) ----------
function activateTab(tabId) {
  document.querySelectorAll(".tab-btn").forEach(b => b.classList.toggle("active", b.dataset.tab === tabId));
  document.querySelectorAll(".tab-panel").forEach(p => p.classList.toggle("active", p.id === `tab-${tabId}`));
  window.scrollTo({ top: 0, behavior: "smooth" });
}
document.querySelectorAll("[data-tab]").forEach(btn => {
  btn.addEventListener("click", () => {
    activateTab(btn.dataset.tab);
    const tabs = document.getElementById("tabs");
    if (tabs.classList.contains("open")) {
      tabs.classList.remove("open");
      document.getElementById("navToggle").setAttribute("aria-expanded", "false");
    }
  });
});
document.querySelector(".brand").addEventListener("click", () => activateTab("home"));

// ---------- Mobile nav toggle ----------
const navToggle = document.getElementById("navToggle");
const tabsNav = document.getElementById("tabs");
navToggle.addEventListener("click", () => {
  const open = tabsNav.classList.toggle("open");
  navToggle.setAttribute("aria-expanded", String(open));
  navToggle.textContent = open ? "✕" : "☰";
});

// ---------- Header shadow on scroll + back-to-top visibility ----------
const siteHeader = document.querySelector(".site-header");
const backToTopBtn = document.getElementById("backToTop");
window.addEventListener("scroll", () => {
  const scrolled = window.scrollY > 12;
  siteHeader.classList.toggle("scrolled", scrolled);
  backToTopBtn.classList.toggle("visible", window.scrollY > 420);
});
backToTopBtn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

// ---------- Button ripple micro-interaction ----------
document.addEventListener("click", (e) => {
  const btn = e.target.closest(".btn");
  if (!btn) return;
  const rect = btn.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height);
  const ripple = document.createElement("span");
  ripple.className = "ripple";
  ripple.style.width = ripple.style.height = `${size}px`;
  ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
  ripple.style.top = `${e.clientY - rect.top - size / 2}px`;
  btn.appendChild(ripple);
  setTimeout(() => ripple.remove(), 620);
});

// ---------- Newsletter (demo only — no backend endpoint) ----------
const newsletterForm = document.getElementById("newsletterForm");
if (newsletterForm) {
  newsletterForm.addEventListener("submit", (e) => {
    e.preventDefault();
    toast("អរគុណសម្រាប់ការជាវ! (គម្រោងសាកល្បង — មិនផ្ញើអ៊ីមែលពិតទេ)", "success");
    newsletterForm.reset();
  });
}

// ---------- Toasts ----------
function toast(message, type = "success") {
  const stack = document.getElementById("toastStack");
  const el = document.createElement("div");
  el.className = `toast ${type}`;
  el.innerHTML = `<span aria-hidden="true">${type === "error" ? "❌" : "✅"}</span><span>${message}</span>`;
  stack.appendChild(el);
  setTimeout(() => {
    el.classList.add("leaving");
    setTimeout(() => el.remove(), 250);
  }, 3600);
}

// ---------- Helpers ----------
async function api(path, options = {}) {
  const res = await fetch(path, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  return res.json();
}

function formToObject(form) {
  const data = {};
  new FormData(form).forEach((v, k) => { if (v !== "") data[k] = v; });
  return data;
}

function setButtonBusy(form, busy) {
  const btn = form.querySelector("button[type=submit]");
  if (!btn) return;
  btn.disabled = busy;
  if (busy && !btn.dataset.originalText) {
    btn.dataset.originalText = btn.innerHTML;
    btn.innerHTML = `<span aria-hidden="true">⏳</span> កំពុងដំណើរការ…`;
  } else if (!busy && btn.dataset.originalText) {
    btn.innerHTML = btn.dataset.originalText;
    delete btn.dataset.originalText;
  }
}

// ---------- Load & render products ----------
let allProductsCache = [];

async function loadProducts(filters = {}) {
  const { search, ...apiFilters } = filters;
  const params = new URLSearchParams(Object.fromEntries(
    Object.entries(apiFilters).filter(([, v]) => v !== "" && v != null)
  ));
  let products = params.toString()
    ? await api(`/api/products/search?${params}`)
    : await api("/api/products");
  if (!params.toString()) allProductsCache = products;
  if (search) {
    const q = search.trim().toLowerCase();
    products = products.filter(p => p.name.toLowerCase().includes(q));
  }
  renderProducts(products);
  renderCategoryCounts();
  renderHomeFeatured();
  return products;
}

function emptyStateSVG() {
  return `<svg class="empty-illustration" viewBox="0 0 120 100" xmlns="http://www.w3.org/2000/svg">
    <ellipse cx="60" cy="88" rx="38" ry="7" fill="var(--cream-deep)"/>
    <path d="M28 44 L92 44 L84 82 L36 82 Z" fill="var(--gold-light)" stroke="var(--gold)" stroke-width="3"/>
    <path d="M28 44 L38 24 L82 24 L92 44 Z" fill="none" stroke="var(--gold)" stroke-width="3" stroke-linejoin="round"/>
    <line x1="60" y1="52" x2="60" y2="72" stroke="var(--soil)" stroke-width="3" stroke-linecap="round"/>
    <circle cx="48" cy="62" r="3" fill="var(--soil)"/>
    <circle cx="72" cy="62" r="3" fill="var(--soil)"/>
  </svg>`;
}

function renderProducts(products) {
  const grid = document.getElementById("productGrid");
  if (!products.length) {
    grid.innerHTML = `<div class="empty-state">${emptyStateSVG()}<p>មិនទាន់មានទំនិញត្រូវនឹងលក្ខខណ្ឌនេះទេ។ សាកល្បងផ្លាស់ប្តូរតម្រង ឬដាក់លក់ថ្មីនៅផ្ទាំងកសិករ។</p></div>`;
    return;
  }
  grid.innerHTML = products.map(p => `
    <div class="product-card">
      <span class="cat">${catIcon(p.category)} ${catLabel(p.category)}</span>
      <h4>${escapeHtml(p.name)}</h4>
      <div class="price">$${parseFloat(p.price).toFixed(2)} <small>/ ${escapeHtml(p.unit)}</small></div>
      <div class="meta">📦 នៅសល់ ${p.quantity} ${escapeHtml(p.unit)} · 📅 ប្រមូលផល ${p.harvest_date}</div>
      ${p.description ? `<div class="meta">📝 ${escapeHtml(p.description)}</div>` : ""}
    </div>
  `).join("");
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str ?? "";
  return div.innerHTML;
}

function runMarketFilters() {
  loadProducts({
    search: document.getElementById("filterSearch").value,
    category: document.getElementById("filterCategory").value,
    min_price: document.getElementById("filterMinPrice").value,
    max_price: document.getElementById("filterMaxPrice").value,
    sort_by: document.getElementById("sortBy").value,
  });
}
document.getElementById("applyFilters").addEventListener("click", runMarketFilters);
document.getElementById("filterSearch").addEventListener("keydown", (e) => {
  if (e.key === "Enter") runMarketFilters();
});

// ---------- Category cards (home) ----------
document.querySelectorAll(".category-card[data-cat]").forEach(card => {
  card.addEventListener("click", () => {
    activateTab("market");
    document.getElementById("filterCategory").value = card.dataset.cat;
    runMarketFilters();
  });
});

function renderCategoryCounts() {
  const counts = {};
  allProductsCache.forEach(p => { counts[p.category] = (counts[p.category] || 0) + 1; });
  document.querySelectorAll(".category-card[data-cat]").forEach(card => {
    const n = counts[card.dataset.cat] || 0;
    card.querySelector(".cc-count").textContent = `${n} ទំនិញ`;
  });
}

// ---------- Home featured products (top 4 newest) ----------
function renderHomeFeatured() {
  const grid = document.getElementById("homeFeaturedGrid");
  if (!grid) return;
  const featured = allProductsCache.slice(-4).reverse();
  if (!featured.length) {
    grid.innerHTML = `<div class="empty-state">${emptyStateSVG()}<p>មិនទាន់មានទំនិញនៅឡើយទេ។ ជាកសិករដំបូងគេ ដាក់លក់ផលិតផលរបស់អ្នកឥឡូវនេះ!</p></div>`;
    return;
  }
  grid.innerHTML = featured.map(p => `
    <div class="product-card">
      <span class="cat">${catIcon(p.category)} ${catLabel(p.category)}</span>
      <h4>${escapeHtml(p.name)}</h4>
      <div class="price">$${parseFloat(p.price).toFixed(2)} <small>/ ${escapeHtml(p.unit)}</small></div>
      <div class="meta">📦 នៅសល់ ${p.quantity} ${escapeHtml(p.unit)} · 📅 ប្រមូលផល ${p.harvest_date}</div>
      <div class="pc-actions">
        <button class="btn btn-primary btn-sm" data-tab="market">មើលលម្អិត</button>
      </div>
    </div>
  `).join("");
  grid.querySelectorAll("[data-tab]").forEach(btn => btn.addEventListener("click", () => activateTab("market")));
}

document.getElementById("exportBtn").addEventListener("click", async (e) => {
  const btn = e.currentTarget;
  btn.disabled = true;
  const result = await api("/api/export");
  btn.disabled = false;
  if (result.success) {
    toast(`របាយការណ៍ត្រូវបានរក្សាទុកនៅ៖ ${result.path}`, "success");
  } else {
    toast("នាំចេញរបាយការណ៍មិនជោគជ័យទេ។", "error");
  }
});

// ---------- Hero + stats tab ----------
async function loadStats() {
  const stats = await api("/api/stats");
  document.getElementById("statCount").textContent = stats.count ?? "0";
  document.getElementById("statAvg").textContent = stats.count ? `$${stats.average}` : "—";

  const grid = document.getElementById("statsGrid");
  grid.innerHTML = `
    <div class="stat-box"><div class="val">${stats.count}</div><div class="lbl">📦 ចំនួនទំនិញ</div></div>
    <div class="stat-box"><div class="val">$${stats.average}</div><div class="lbl">💰 តម្លៃមធ្យម</div></div>
    <div class="stat-box"><div class="val">$${stats.max}</div><div class="lbl">📈 តម្លៃខ្ពស់បំផុត</div></div>
    <div class="stat-box"><div class="val">$${stats.min}</div><div class="lbl">📉 តម្លៃទាបបំផុត</div></div>
    <div class="stat-box"><div class="val">$${stats.median}</div><div class="lbl">🎯 តម្លៃមេឌាន</div></div>
    <div class="stat-box"><div class="val">${stats.std_dev}</div><div class="lbl">📐 គម្លាតគំរូ</div></div>
  `;
  renderCharts(allProductsCache.length ? allProductsCache : await api("/api/products"));
  animateHomeCounters(stats);
}

// ---------- Animated counters (stats-counter section) ----------
let countersAnimated = false;
function animateHomeCounters(stats) {
  const farmerCount = new Set(allProductsCache.map(p => p.farmer_id)).size;
  const targets = {
    cntFarmers: farmerCount,
    cntProducts: stats.count || 0,
    cntProvinces: PROVINCES.length,
  };
  Object.entries(targets).forEach(([id, target]) => countUp(document.getElementById(id), target));
  const ratingEl = document.getElementById("cntRating");
  if (ratingEl) countUp(ratingEl, 4.8, { decimals: 1, suffix: " / 5" });
}

function countUp(el, target, { decimals = 0, suffix = "" } = {}) {
  if (!el) return;
  const duration = 900;
  const start = performance.now();
  const from = 0;
  function step(now) {
    const p = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - p, 3);
    const val = from + (target - from) * eased;
    el.textContent = decimals ? val.toFixed(decimals) + suffix : Math.round(val) + suffix;
    if (p < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

// Re-trigger the counter animation each time the stats-counter section scrolls into view
const counterSection = document.querySelector(".stats-counter-section");
if (counterSection && "IntersectionObserver" in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !countersAnimated) {
        countersAnimated = true;
        api("/api/stats").then(animateHomeCounters);
      }
    });
  }, { threshold: 0.4 });
  io.observe(counterSection);
}

// ---------- Charts (self-contained, no external library) ----------
const CHART_COLORS = ["#2F7D4F", "#E3A83B", "#4A90B8", "#6B4A31", "#C0432B", "#8FBF9F", "#B9822A"];

function renderCharts(products) {
  renderCategoryBar(products);
  renderCategoryPie(products);
  renderPriceDist(products);
}

function renderCategoryBar(products) {
  const el = document.getElementById("categoryBarChart");
  const counts = {};
  products.forEach(p => { counts[p.category] = (counts[p.category] || 0) + 1; });
  const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  if (!entries.length) { el.innerHTML = `<p class="empty-state">មិនទាន់មានទិន្នន័យទេ។</p>`; return; }
  const max = Math.max(...entries.map(e => e[1]));
  el.innerHTML = entries.map(([cat, count]) => `
    <div class="bar-row">
      <span class="bar-label">${catIcon(cat)} ${catLabel(cat)}</span>
      <div class="bar-track"><div class="bar-fill" style="width:${(count / max * 100).toFixed(0)}%"></div></div>
      <span class="bar-val">${count}</span>
    </div>
  `).join("");
}

function renderCategoryPie(products) {
  const el = document.getElementById("categoryPieChart");
  const counts = {};
  products.forEach(p => { counts[p.category] = (counts[p.category] || 0) + 1; });
  const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  if (!entries.length) { el.innerHTML = `<p class="empty-state">មិនទាន់មានទិន្នន័យទេ។</p>`; return; }
  const total = entries.reduce((s, [, c]) => s + c, 0);
  let acc = 0;
  const stops = entries.map(([cat, count], i) => {
    const start = (acc / total) * 360;
    acc += count;
    const end = (acc / total) * 360;
    return `${CHART_COLORS[i % CHART_COLORS.length]} ${start}deg ${end}deg`;
  }).join(", ");
  const legend = entries.map(([cat, count], i) => `
    <div class="pie-legend-item">
      <span class="pie-swatch" style="background:${CHART_COLORS[i % CHART_COLORS.length]}"></span>
      <span>${catIcon(cat)} ${catLabel(cat)} — ${Math.round(count / total * 100)}%</span>
    </div>
  `).join("");
  el.innerHTML = `
    <div class="pie-chart" style="background: conic-gradient(${stops})"></div>
    <div class="pie-legend">${legend}</div>
  `;
}

function renderPriceDist(products) {
  const el = document.getElementById("priceDistChart");
  if (!products.length) { el.innerHTML = `<p class="empty-state">មិនទាន់មានទិន្នន័យទេ។</p>`; return; }
  const prices = products.map(p => parseFloat(p.price));
  const max = Math.max(...prices);
  const bucketSize = Math.max(1, Math.ceil(max / 5));
  const buckets = Array.from({ length: 5 }, (_, i) => ({
    label: `$${i * bucketSize}–${(i + 1) * bucketSize}`,
    count: 0,
  }));
  prices.forEach(price => {
    let idx = Math.floor(price / bucketSize);
    if (idx > 4) idx = 4;
    buckets[idx].count++;
  });
  const bmax = Math.max(...buckets.map(b => b.count), 1);
  el.innerHTML = buckets.map(b => `
    <div class="bar-row">
      <span class="bar-label">${b.label}</span>
      <div class="bar-track"><div class="bar-fill" style="width:${(b.count / bmax * 100).toFixed(0)}%"></div></div>
      <span class="bar-val">${b.count}</span>
    </div>
  `).join("");
}

// ---------- Register / Login ----------
const REG_FIELD_MSG = {
  name: "ឈ្មោះត្រូវមានយ៉ាងតិច ២ តួអក្សរ (អក្សរខ្មែរ ឬឡាតាំង)។",
  phone: "លេខទូរស័ព្ទមិនត្រឹមត្រូវ (ឧទាហរណ៍៖ 012345678 ឬ +855…)។",
  email: "អ៊ីមែលមិនត្រឹមត្រូវទេ។",
  province: "សូមជ្រើសរើសខេត្ត។",
  password: "ពាក្យសម្ងាត់ត្រូវមានយ៉ាងតិច ៤ តួអក្សរ។",
};

document.getElementById("registerForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const msg = document.getElementById("registerMsg");
  const data = formToObject(e.target);
  setButtonBusy(e.target, true);
  const result = await api("/api/farmers/register", { method: "POST", body: JSON.stringify(data) });
  setButtonBusy(e.target, false);

  if (result.success) {
    msg.textContent = `សូមស្វាគមន៍ ${result.name}! អ្នកអាចចូលប្រើប្រាស់បានហើយ។`;
    msg.className = "form-msg success";
    toast(`ចុះឈ្មោះជោគជ័យ — សូមស្វាគមន៍ ${result.name}!`, "success");
    e.target.reset();
  } else {
    const firstKey = Object.keys(result.errors || {})[0];
    msg.textContent = REG_FIELD_MSG[firstKey] || "ចុះឈ្មោះមិនជោគជ័យទេ សូមពិនិត្យព័ត៌មានឡើងវិញ។";
    msg.className = "form-msg error";
  }
});

document.getElementById("loginForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const msg = document.getElementById("loginMsg");
  const data = formToObject(e.target);
  setButtonBusy(e.target, true);
  const result = await api("/api/farmers/login", { method: "POST", body: JSON.stringify(data) });
  setButtonBusy(e.target, false);

  if (result.success) {
    session = { farmer_id: result.farmer_id, name: result.name, province: result.province };
    msg.textContent = "";
    updateSessionUI();
    document.getElementById("weatherProvince").value = result.province;
    e.target.reset();
    toast(`ចូលប្រើប្រាស់ជោគជ័យ — សូមស្វាគមន៍មកវិញ ${result.name}!`, "success");
    renderMyProducts();
  } else {
    let km = "ចូលប្រើប្រាស់មិនជោគជ័យទេ សូមពិនិត្យអ៊ីមែល និងពាក្យសម្ងាត់។";
    if (/password/i.test(result.message || "")) km = "ពាក្យសម្ងាត់មិនត្រឹមត្រូវទេ។";
    else if (/no farmer/i.test(result.message || "")) km = "រកមិនឃើញគណនីដែលមានអ៊ីមែលនេះទេ។";
    msg.textContent = km;
    msg.className = "form-msg error";
  }
});

function updateSessionUI() {
  const badge = document.getElementById("sessionBadge");
  const loggedOut = document.getElementById("authLoggedOut");
  const loggedIn = document.getElementById("authLoggedIn");
  if (session) {
    badge.innerHTML = `👤 កំពុងប្រើប្រាស់ជា ${escapeHtml(session.name)}`;
    badge.classList.add("logged-in");
    loggedOut.hidden = true;
    loggedIn.hidden = false;
    document.getElementById("loggedInName").textContent = `${session.name}`;
    document.getElementById("loggedInProvince").textContent = `📍 ${provinceLabel(session.province)}`;
  } else {
    badge.innerHTML = `👤 មិនទាន់ចូលប្រើប្រាស់ទេ`;
    badge.classList.remove("logged-in");
    loggedOut.hidden = false;
    loggedIn.hidden = true;
  }
}

document.getElementById("logoutBtn").addEventListener("click", () => {
  session = null;
  updateSessionUI();
  renderMyProducts();
  toast("អ្នកបានចាកចេញរួចហើយ។", "success");
});

// ---------- Add product ----------
document.getElementById("addProductForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const msg = document.getElementById("addProductMsg");
  if (!session) {
    msg.textContent = "សូមចូលប្រើប្រាស់សិន។";
    msg.className = "form-msg error";
    return;
  }
  const data = formToObject(e.target);
  data.farmer_id = session.farmer_id;
  setButtonBusy(e.target, true);
  const result = await api("/api/products", { method: "POST", body: JSON.stringify(data) });
  setButtonBusy(e.target, false);

  if (result.success) {
    msg.textContent = `ដាក់លក់ "${result.product.name}" ជោគជ័យ! 🎉`;
    msg.className = "form-msg success";
    toast("រក្សាទុកបានជោគជ័យ!", "success");
    e.target.reset();
    loadProducts();
    loadStats();
    renderMyProducts();
  } else {
    msg.textContent = "មិនអាចដាក់លក់ទំនិញបានទេ សូមពិនិត្យព័ត៌មានម្តងទៀត។";
    msg.className = "form-msg error";
  }
});

// ---------- My products (table) ----------
async function renderMyProducts() {
  const container = document.getElementById("myProducts");
  if (!session) {
    container.innerHTML = `<p class="empty-state">សូមចូលប្រើប្រាស់ដើម្បីមើលទំនិញរបស់អ្នក។</p>`;
    return;
  }
  const all = await api("/api/products");
  const mine = all.filter(p => p.farmer_id === session.farmer_id);
  if (!mine.length) {
    container.innerHTML = `<div class="empty-state">${emptyStateSVG()}<p>អ្នកមិនទាន់ដាក់លក់អ្វីទេ។ សូមប្រើទម្រង់ "បន្ថែមទំនិញថ្មី" ខាងលើ។</p></div>`;
    return;
  }
  container.innerHTML = `
    <table class="products-table">
      <thead>
        <tr><th>🌾 ទំនិញ</th><th>💰 តម្លៃ</th><th>📦 បរិមាណ</th><th>📅 ប្រមូលផល</th><th>សកម្មភាព</th></tr>
      </thead>
      <tbody>
        ${mine.map(p => `
          <tr>
            <td>${catIcon(p.category)} ${escapeHtml(p.name)}</td>
            <td>$${parseFloat(p.price).toFixed(2)}/${escapeHtml(p.unit)}</td>
            <td>${p.quantity} ${escapeHtml(p.unit)}</td>
            <td>${p.harvest_date}</td>
            <td><button class="del-btn" data-id="${p.product_id}">🗑️ លុប</button></td>
          </tr>
        `).join("")}
      </tbody>
    </table>
  `;

  container.querySelectorAll(".del-btn").forEach(btn => {
    btn.addEventListener("click", async () => {
      if (!confirm("តើអ្នកប្រាកដទេថាចង់លុបទំនិញនេះ?")) return;
      await api(`/api/products/${btn.dataset.id}`, { method: "DELETE" });
      toast("បានលុបទំនិញរួចហើយ។", "success");
      renderMyProducts();
      loadProducts();
      loadStats();
    });
  });
}

// ---------- Weather ----------
function harvestSuggestion(data) {
  const desc = (data.description || "").toLowerCase();
  const rainy = /rain|drizzle|thunderstorm|shower/.test(desc);
  if (rainy) return "🌧️ ថ្ងៃនេះមានភ្លៀង — គួររង់ចាំមុននឹងប្រមូលផល ឬដឹកជញ្ជូន។";
  if (data.wind_speed_kmh > 30) return "💨 ខ្យល់បក់ខ្លាំង — សូមប្រុងប្រយ័ត្នពេលដឹកជញ្ជូន។";
  if (data.temperature_c > 34) return "🔥 អាកាសធាតុក្តៅខ្លាំង — សូមប្រមូលផលពេលព្រឹក ឬល្ងាច។";
  return "☀️ ថ្ងៃនេះសមស្របសម្រាប់ការប្រមូលផល និងដឹកជញ្ជូន។";
}

function renderWeatherCard(target, data) {
  if (data.success === false) {
    target.innerHTML = `<p class="empty-state">⚠️ ${data.message}</p>`;
    return;
  }
  target.innerHTML = `
    <div class="weather-icon-big">${weatherIcon(data.description)}</div>
    <div class="temp">${data.temperature_c}°C</div>
    <div class="desc">${weatherKm(data.description)}</div>
    <div class="prov">📍 ${provinceLabel(data.province)}</div>
    <div class="weather-row"><span>💧 សំណើម</span><span>${data.humidity_percent}%</span></div>
    <div class="weather-row"><span>💨 ល្បឿនខ្យល់</span><span>${data.wind_speed_kmh} km/h</span></div>
    <div class="weather-row"><span>🕒 ធ្វើបច្ចុប្បន្នភាព</span><span>${data.time}</span></div>
    <div class="suggestion"><span aria-hidden="true">💡</span><span>${harvestSuggestion(data)}</span></div>
  `;
}

document.getElementById("fetchWeatherBtn").addEventListener("click", async () => {
  const province = document.getElementById("weatherProvince").value;
  const result = document.getElementById("weatherResult");
  result.innerHTML = `
    <div class="weather-skel">
      <div class="skel-line circle"></div>
      <div class="skel-line s2" style="width:40%"></div>
      <div class="skel-line s4" style="width:60%"></div>
    </div>`;
  const data = await api(`/api/weather?province=${encodeURIComponent(province)}`);
  renderWeatherCard(result, data);
});

async function loadHomeWeather() {
  const target = document.getElementById("homeWeatherBody");
  try {
    const data = await api(`/api/weather?province=${encodeURIComponent("Phnom Penh")}`);
    if (data.success === false) {
      target.innerHTML = `<p class="empty-state">⚠️ មិនអាចទាញយកអាកាសធាតុបានទេ។</p>`;
      return;
    }
    target.innerHTML = `
      <div class="hwp-mini">
        <span class="icon" aria-hidden="true">${weatherIcon(data.description)}</span>
        <span class="temp">${data.temperature_c}°C</span>
        <span>${weatherKm(data.description)} · 💧 ${data.humidity_percent}% · 💨 ${data.wind_speed_kmh} km/h</span>
      </div>
    `;
  } catch {
    target.innerHTML = `<p class="empty-state">⚠️ មិនអាចទាញយកអាកាសធាតុបានទេ។</p>`;
  }
}

// ---------- Testimonial carousel ----------
function initTestimonialCarousel() {
  const track = document.getElementById("testimonialTrack");
  const dotsWrap = document.getElementById("testimonialDots");
  if (!track || !dotsWrap) return;
  const slides = track.children.length;
  let index = 0;

  for (let i = 0; i < slides; i++) {
    const dot = document.createElement("button");
    dot.className = "t-dot" + (i === 0 ? " active" : "");
    dot.setAttribute("aria-label", `មតិទី ${i + 1}`);
    dot.addEventListener("click", () => goTo(i));
    dotsWrap.appendChild(dot);
  }

  function goTo(i) {
    index = (i + slides) % slides;
    track.style.transform = `translateX(-${index * 100}%)`;
    dotsWrap.querySelectorAll(".t-dot").forEach((d, di) => d.classList.toggle("active", di === index));
  }

  let timer = setInterval(() => goTo(index + 1), 5500);
  const carousel = document.getElementById("testimonialCarousel");
  carousel.addEventListener("mouseenter", () => clearInterval(timer));
  carousel.addEventListener("mouseleave", () => { timer = setInterval(() => goTo(index + 1), 5500); });
}

// ---------- Init ----------
updateSessionUI();
loadProducts().then(() => loadStats());
loadHomeWeather();
initTestimonialCarousel();

// ---------- Loading screen ----------
const appLoader = document.getElementById("appLoader");
if (appLoader) {
  window.addEventListener("load", () => {
    setTimeout(() => appLoader.classList.add("loaded"), 350);
  });
}
