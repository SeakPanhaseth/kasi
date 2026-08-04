// =====================================================================
// KASI (កសិ) — Customer registration / login page logic
// Talks to /api/customers/register and /api/customers/login.
// =====================================================================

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

function provinceLabel(en) {
  const hit = PROVINCES.find(p => p[0] === en);
  return hit ? hit[1] : en;
}

function fillProvinceSelect(select, { placeholder } = {}) {
  if (!select) return;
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
fillProvinceSelect(document.getElementById("cusProvince"), { placeholder: "ជ្រើសរើសខេត្ត…" });

// ---------- Toasts ----------
function toast(message, type = "success") {
  const stack = document.getElementById("toastStack");
  const el = document.createElement("div");
  el.className = `toast ${type}`;
  el.innerHTML = `<span aria-hidden="true">${type === "error" ? "❌" : "✅"}</span><span>${escapeHtml(message)}</span>`;
  stack.appendChild(el);
  setTimeout(() => {
    el.classList.add("leaving");
    setTimeout(() => el.remove(), 250);
  }, 3600);
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = String(str);
  return div.innerHTML;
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

function clearFieldErrors(form) {
  form.querySelectorAll(".field-error").forEach(el => { el.textContent = ""; });
  form.querySelectorAll(".field input, .field select").forEach(el => el.classList.remove("input-invalid"));
}

function showFieldError(fieldId, message) {
  const errEl = document.getElementById(`err-${fieldId}`);
  const inputEl = document.getElementById(fieldId);
  if (errEl) errEl.textContent = message;
  if (inputEl) inputEl.classList.add("input-invalid");
}

// ---------- Auth tab toggle (register <-> login) ----------
document.querySelectorAll(".auth-toggle-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".auth-toggle-btn").forEach(b => {
      b.classList.toggle("active", b === btn);
      b.setAttribute("aria-selected", String(b === btn));
    });
    const target = btn.dataset.authTab;
    document.getElementById("authTabRegister").hidden = target !== "register";
    document.getElementById("authTabRegister").classList.toggle("active", target === "register");
    document.getElementById("authTabLogin").hidden = target !== "login";
    document.getElementById("authTabLogin").classList.toggle("active", target === "login");
  });
});

// ---------- Password show/hide ----------
document.querySelectorAll(".password-toggle-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    const input = document.getElementById(btn.dataset.target);
    if (!input) return;
    const showing = input.type === "text";
    input.type = showing ? "password" : "text";
    btn.textContent = showing ? "👁️" : "🙈";
  });
});

// ---------- Password strength meter ----------
const pwInput = document.getElementById("cusPassword");
const strengthMeter = document.getElementById("strengthMeter");
if (pwInput && strengthMeter) {
  pwInput.addEventListener("input", () => {
    const val = pwInput.value;
    strengthMeter.classList.remove("weak", "medium", "strong");
    if (!val) return;
    let score = 0;
    if (val.length >= 4) score++;
    if (val.length >= 8) score++;
    if (/[0-9]/.test(val) && /[A-Za-z]/.test(val)) score++;
    if (score <= 1) strengthMeter.classList.add("weak");
    else if (score === 2) strengthMeter.classList.add("medium");
    else strengthMeter.classList.add("strong");
  });
}

// ---------- Client-side validation (mirrors backend rules) ----------
const NAME_PATTERN = /^[A-Za-z\u1780-\u17FF\s]{2,50}$/;
const PHONE_PATTERN = /^(0|\+855)\d{8,9}$/;
const EMAIL_PATTERN = /^[\w.+-]+@[\w-]+\.[a-zA-Z]{2,}$/;

function validateRegisterForm(data) {
  const errors = {};
  if (!data.name || !NAME_PATTERN.test(data.name.trim())) {
    errors.cusName = "ឈ្មោះត្រូវមានយ៉ាងតិច ២ តួអក្សរ (អក្សរខ្មែរ ឬឡាតាំង)។";
  }
  if (!data.phone || !PHONE_PATTERN.test(data.phone.trim())) {
    errors.cusPhone = "លេខទូរស័ព្ទមិនត្រឹមត្រូវ (ឧទាហរណ៍៖ 012345678 ឬ +855…)។";
  }
  if (!data.email || !EMAIL_PATTERN.test(data.email.trim())) {
    errors.cusEmail = "អ៊ីមែលមិនត្រឹមត្រូវទេ។";
  }
  if (!data.province) {
    errors.cusProvince = "សូមជ្រើសរើសខេត្ត។";
  }
  if (!data.password || data.password.length < 4) {
    errors.cusPassword = "ពាក្យសម្ងាត់ត្រូវមានយ៉ាងតិច ៤ តួអក្សរ។";
  }
  if (data.password !== data.confirm_password) {
    errors.cusConfirmPassword = "ពាក្យសម្ងាត់ទាំងពីរមិនដូចគ្នាទេ។";
  }
  if (!data.terms) {
    errors.cusTerms = "សូមយល់ព្រមតាមលក្ខខណ្ឌប្រើប្រាស់សិន។";
  }
  return errors;
}

const BACKEND_FIELD_TO_INPUT = {
  name: "cusName", phone: "cusPhone", email: "cusEmail",
  province: "cusProvince", password: "cusPassword", confirm_password: "cusConfirmPassword",
};

// ---------- Register submit ----------
const registerForm = document.getElementById("customerRegisterForm");
registerForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const msg = document.getElementById("registerMsg");
  msg.textContent = ""; msg.className = "form-msg";
  clearFieldErrors(registerForm);

  const raw = new FormData(registerForm);
  const data = {
    name: (raw.get("name") || "").trim(),
    phone: (raw.get("phone") || "").trim(),
    email: (raw.get("email") || "").trim(),
    province: raw.get("province") || "",
    address: (raw.get("address") || "").trim(),
    password: raw.get("password") || "",
    confirm_password: raw.get("confirm_password") || "",
    terms: document.getElementById("cusTerms").checked,
  };

  const clientErrors = validateRegisterForm(data);
  if (Object.keys(clientErrors).length) {
    Object.entries(clientErrors).forEach(([id, message]) => showFieldError(id, message));
    msg.textContent = "សូមកែព័ត៌មានដែលបានសម្គាល់ខាងលើ។";
    msg.className = "form-msg error";
    return;
  }

  setButtonBusy(registerForm, true);
  let result;
  try {
    result = await api("/api/customers/register", {
      method: "POST",
      body: JSON.stringify({
        name: data.name, phone: data.phone, email: data.email,
        province: data.province, address: data.address,
        password: data.password, confirm_password: data.confirm_password,
      }),
    });
  } catch (err) {
    setButtonBusy(registerForm, false);
    msg.textContent = "មានបញ្ហាបណ្តាញ សូមព្យាយាមម្តងទៀត។";
    msg.className = "form-msg error";
    return;
  }
  setButtonBusy(registerForm, false);

  if (result.success) {
    toast(`ចុះឈ្មោះជោគជ័យ — សូមស្វាគមន៍ ${result.name}! 🎉`, "success");
    showLoggedIn({ name: result.name, province: result.province });
    registerForm.reset();
  } else {
    const errors = result.errors || {};
    Object.entries(errors).forEach(([backendField, message]) => {
      const inputId = BACKEND_FIELD_TO_INPUT[backendField];
      if (inputId) showFieldError(inputId, friendlyBackendMessage(backendField, message));
    });
    msg.textContent = friendlyBackendMessage(Object.keys(errors)[0], Object.values(errors)[0]) ||
      "ចុះឈ្មោះមិនជោគជ័យទេ សូមពិនិត្យព័ត៌មានឡើងវិញ។";
    msg.className = "form-msg error";
  }
});

function friendlyBackendMessage(field, raw) {
  if (!field) return "";
  if (/server error/i.test(raw || "")) {
    return "ម៉ាស៊ីនមេជួបបញ្ហា សូមព្យាយាមម្តងទៀតក្នុងពេលបន្តិច ឬទាក់ទងអ្នកគ្រប់គ្រង។";
  }
  if (field === "email" && /already registered/i.test(raw || "")) {
    return "អ៊ីមែលនេះបានចុះឈ្មោះរួចហើយ — សូមចូលប្រើប្រាស់ជំនួសវិញ។";
  }
  const KM = {
    name: "ឈ្មោះត្រូវមានយ៉ាងតិច ២ តួអក្សរ (អក្សរខ្មែរ ឬឡាតាំង)។",
    phone: "លេខទូរស័ព្ទមិនត្រឹមត្រូវ (ឧទាហរណ៍៖ 012345678 ឬ +855…)។",
    email: "អ៊ីមែលមិនត្រឹមត្រូវទេ។",
    province: "សូមជ្រើសរើសខេត្ត។",
    password: "ពាក្យសម្ងាត់ត្រូវមានយ៉ាងតិច ៤ តួអក្សរ។",
    confirm_password: "ពាក្យសម្ងាត់ទាំងពីរមិនដូចគ្នាទេ។",
  };
  return KM[field] || raw || "";
}

// ---------- Login submit ----------
const loginForm = document.getElementById("customerLoginForm");
loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const msg = document.getElementById("loginMsg");
  msg.textContent = ""; msg.className = "form-msg";
  const data = formToObject(loginForm);

  setButtonBusy(loginForm, true);
  let result;
  try {
    result = await api("/api/customers/login", { method: "POST", body: JSON.stringify(data) });
  } catch (err) {
    setButtonBusy(loginForm, false);
    msg.textContent = "មានបញ្ហាបណ្តាញ សូមព្យាយាមម្តងទៀត។";
    msg.className = "form-msg error";
    return;
  }
  setButtonBusy(loginForm, false);

  if (result.success) {
    toast(`ចូលប្រើប្រាស់ជោគជ័យ — សូមស្វាគមន៍មកវិញ ${result.name}!`, "success");
    showLoggedIn({ name: result.name, province: result.province });
    loginForm.reset();
  } else {
    let km = "ចូលប្រើប្រាស់មិនជោគជ័យទេ សូមពិនិត្យអ៊ីមែល និងពាក្យសម្ងាត់។";
    if (/password/i.test(result.message || "")) km = "ពាក្យសម្ងាត់មិនត្រឹមត្រូវទេ។";
    else if (/no customer/i.test(result.message || "")) km = "រកមិនឃើញគណនីដែលមានអ៊ីមែលនេះទេ។";
    msg.textContent = km;
    msg.className = "form-msg error";
  }
});

// ---------- Logged-in panel ----------
function showLoggedIn({ name, province }) {
  document.getElementById("authFormsWrap").hidden = true;
  const panel = document.getElementById("authLoggedInPanel");
  panel.hidden = false;
  document.getElementById("loggedInCusName").textContent = name;
  document.getElementById("loggedInCusProvince").textContent = `📍 ${provinceLabel(province)}`;
}

const logoutBtn = document.getElementById("cusLogoutBtn");
if (logoutBtn) {
  logoutBtn.addEventListener("click", () => {
    document.getElementById("authLoggedInPanel").hidden = true;
    document.getElementById("authFormsWrap").hidden = false;
    toast("អ្នកបានចាកចេញរួចហើយ។", "success");
  });
}

// ---------- Live product count for the trust panel (best-effort) ----------
(async function loadVisualStats() {
  const el = document.getElementById("avsProducts");
  if (!el) return;
  try {
    const products = await api("/api/products");
    el.textContent = Array.isArray(products) ? `${products.length}+` : "—";
  } catch {
    el.textContent = "—";
  }
})();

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

// ---------- Header shadow on scroll ----------
const siteHeader = document.querySelector(".site-header");
if (siteHeader) {
  window.addEventListener("scroll", () => {
    siteHeader.classList.toggle("scrolled", window.scrollY > 12);
  });
}

// ---------- Loading screen ----------
const appLoader = document.getElementById("appLoader");
if (appLoader) {
  window.addEventListener("load", () => {
    setTimeout(() => appLoader.classList.add("loaded"), 350);
  });
}
