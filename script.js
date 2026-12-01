"use strict";

/* Mobile navigation */
const toggle = document.querySelector(".nav-toggle");
const nav = document.getElementById("site-nav");
toggle.addEventListener("click", () => {
  const open = nav.classList.toggle("is-open");
  toggle.setAttribute("aria-expanded", String(open));
});
nav.addEventListener("click", (e) => {
  if (e.target.closest("a")) {
    nav.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
  }
});

/* Menu filter */
const chips = document.querySelectorAll(".chip");
const items = document.querySelectorAll(".menu-item");
chips.forEach((chip) => {
  chip.addEventListener("click", () => {
    const filter = chip.dataset.filter;
    chips.forEach((c) => {
      const active = c === chip;
      c.classList.toggle("is-active", active);
      c.setAttribute("aria-pressed", String(active));
    });
    items.forEach((item) => {
      item.hidden = filter !== "all" && item.dataset.category !== filter;
    });
  });
});

/* Reservation form */
const form = document.getElementById("reservation-form");
const status = document.getElementById("form-status");
const dateInput = document.getElementById("date");
const timeSelect = document.getElementById("time");

// Block past dates
const today = new Date();
const iso = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
dateInput.min = iso;

// Time slots every 30 minutes, 7:00 to 20:30
for (let h = 7; h < 21; h++) {
  [0, 30].forEach((m) => {
    const value = `${String(h).padStart(2, "0")}:${m === 0 ? "00" : "30"}`;
    const hour12 = h % 12 || 12;
    const label = `${hour12}:${m === 0 ? "00" : "30"} ${h < 12 ? "a.m." : "p.m."}`;
    timeSelect.add(new Option(label, value));
  });
}

const rules = {
  name: (v) => (v.trim().length < 2 ? "Enter your full name." : ""),
  email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? "" : "Enter a valid email, like you@example.com."),
  date: (v) => (!v ? "Choose a date." : v < iso ? "Choose today or a future date." : ""),
  time: (v) => (v ? "" : "Choose a time."),
  guests: (v) => (v >= 1 && v <= 8 ? "" : "Enter 1 to 8 guests. For larger groups, call us."),
};

function validate(field) {
  const msg = rules[field.name](field.value);
  field.setAttribute("aria-invalid", String(Boolean(msg)));
  form.querySelector(`.error[data-for="${field.name}"]`).textContent = msg;
  return !msg;
}

Object.keys(rules).forEach((name) => {
  const field = form.elements[name];
  field.addEventListener("blur", () => validate(field));
  field.addEventListener("input", () => field.getAttribute("aria-invalid") === "true" && validate(field));
});

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const results = Object.keys(rules).map((name) => validate(form.elements[name]));
  if (results.includes(false)) {
    status.textContent = "Fix the highlighted fields and try again.";
    form.querySelector('[aria-invalid="true"]').focus();
    return;
  }
  const { name, date, time, guests } = form.elements;
  const when = new Date(`${date.value}T${time.value}`).toLocaleString([], { dateStyle: "full", timeStyle: "short" });
  status.textContent = `Table reserved, ${name.value.split(" ")[0]}. We'll see you ${when} for ${guests.value}.`;
  form.reset();
  guests.value = 2;
});
