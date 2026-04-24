function $(selector, parent = document) {
  return parent.querySelector(selector);
}

function $all(selector, parent = document) {
  return Array.from(parent.querySelectorAll(selector));
}

function setHeaderElevation() {
  const header = document.querySelector("[data-elevate]");
  if (!header) return;
  const elevated = window.scrollY > 8;
  header.classList.toggle("is-elevated", elevated);
}

function setupMobileNav() {
  const toggle = document.querySelector("[data-nav-toggle]");
  const menu = document.querySelector("[data-nav-menu]");
  if (!toggle || !menu) return;

  const setOpen = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    menu.classList.toggle("is-open", open);
    if (open) {
      const firstLink = menu.querySelector("a");
      firstLink?.focus?.();
    } else {
      toggle.focus?.();
    }
  };

  toggle.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") === "true";
    setOpen(!open);
  });

  document.addEventListener("click", (e) => {
    const open = toggle.getAttribute("aria-expanded") === "true";
    if (!open) return;
    if (menu.contains(e.target) || toggle.contains(e.target)) return;
    setOpen(false);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    const open = toggle.getAttribute("aria-expanded") === "true";
    if (!open) return;
    setOpen(false);
  });

  $all("a[href^=\"#\"]", menu).forEach((link) => {
    link.addEventListener("click", () => setOpen(false));
  });
}

function validateEmail(value) {
  const v = String(value || "").trim();
  if (!v) return false;
  // Simple but practical email check
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
}

function setupContactForm() {
  const form = $("#contact-form");
  const hint = $("#form-hint");
  if (!form) return;

  const fields = {
    name: $("#name", form),
    email: $("#email", form),
    message: $("#message", form),
  };

  const setError = (key, message = "") => {
    const el = document.querySelector(`[data-error-for="${key}"]`);
    if (!el) return;
    el.textContent = message;
  };

  const clearAllErrors = () => {
    Object.keys(fields).forEach((k) => setError(k, ""));
  };

  const getValues = () => ({
    name: fields.name?.value?.trim() ?? "",
    email: fields.email?.value?.trim() ?? "",
    message: fields.message?.value?.trim() ?? "",
  });

  const runValidation = () => {
    const v = getValues();
    let ok = true;

    if (!v.name) {
      setError("name", "이름을 입력해 주세요.");
      ok = false;
    }

    if (!validateEmail(v.email)) {
      setError("email", "올바른 이메일을 입력해 주세요.");
      ok = false;
    }

    if (v.message.length < 10) {
      setError("message", "메시지는 10자 이상 입력해 주세요.");
      ok = false;
    }

    return { ok, values: v };
  };

  form.addEventListener("input", () => {
    if (hint) hint.textContent = "";
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    clearAllErrors();
    if (hint) hint.textContent = "";

    const { ok, values } = runValidation();
    if (!ok) {
      if (hint) hint.textContent = "입력값을 확인해 주세요.";
      const firstError = $(".field-error:not(:empty)");
      const key = firstError?.getAttribute("data-error-for");
      if (key && fields[key]) fields[key].focus?.();
      return;
    }

    const to = "hello@example.com";
    const subject = encodeURIComponent(`[Portfolio] ${values.name}님의 문의`);
    const body = encodeURIComponent(
      `이름: ${values.name}\n이메일: ${values.email}\n\n${values.message}\n`
    );

    if (hint) hint.textContent = "메일 앱으로 연결합니다…";
    window.location.href = `mailto:${to}?subject=${subject}&body=${body}`;
  });
}

function setupYear() {
  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
}

function setupActiveNav() {
  const links = $all(".nav-menu a[href^=\"#\"]");
  if (!links.length) return;

  const map = new Map();
  links.forEach((a) => {
    const id = a.getAttribute("href")?.slice(1);
    if (!id) return;
    const section = document.getElementById(id);
    if (section) map.set(section, a);
  });

  const observer = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((e) => e.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visible) return;

      links.forEach((l) => l.classList.remove("is-active"));
      const a = map.get(visible.target);
      a?.classList.add("is-active");
    },
    { rootMargin: "-20% 0px -70% 0px", threshold: [0.05, 0.1, 0.2] }
  );

  map.forEach((_a, section) => observer.observe(section));
}

document.addEventListener("DOMContentLoaded", () => {
  setupYear();
  setupMobileNav();
  setupContactForm();
  setupActiveNav();

  setHeaderElevation();
  window.addEventListener("scroll", setHeaderElevation, { passive: true });
});

