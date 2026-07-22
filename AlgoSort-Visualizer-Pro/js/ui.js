/**
 * ui.js
 * Reusable UI component factories. Navbar and Sidebar markup lives here
 * ONCE and is injected into every page at runtime — this is what keeps
 * the 6 HTML pages free of duplicated boilerplate.
 */

import { el, getBasePrefix, getCurrentPageId } from "./utils.js";

/* ---------------------------------------------------------------------- */
/*  Icon set (inline SVG strings, stroke-based, theme-aware via currentColor) */
/* ---------------------------------------------------------------------- */
const ICONS = {
  logo: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 18h4V10H4v8Zm6 0h4V6h-4v12Zm6 0h4v-5h-4v5Z"/></svg>`,
  menu: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M3 12h18M3 18h18"/></svg>`,
  search: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>`,
  sun: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>`,
  moon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z"/></svg>`,
  github: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.58 2 12.25c0 4.53 2.87 8.37 6.84 9.73.5.1.68-.22.68-.49 0-.24-.01-1.02-.01-1.85-2.78.62-3.37-1.22-3.37-1.22-.45-1.18-1.11-1.5-1.11-1.5-.9-.64.07-.63.07-.63 1 .07 1.53 1.05 1.53 1.05.9 1.58 2.34 1.12 2.91.86.09-.67.35-1.12.64-1.38-2.22-.26-4.56-1.14-4.56-5.06 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.32.1-2.75 0 0 .84-.28 2.75 1.05a9.3 9.3 0 0 1 2.5-.35c.85 0 1.7.12 2.5.35 1.9-1.33 2.75-1.05 2.75-1.05.55 1.43.2 2.49.1 2.75.64.72 1.03 1.63 1.03 2.75 0 3.93-2.34 4.8-4.57 5.05.36.32.68.94.68 1.9 0 1.37-.01 2.47-.01 2.81 0 .27.18.6.69.49A10.03 10.03 0 0 0 22 12.25C22 6.58 17.52 2 12 2Z"/></svg>`,
  dashboard: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></svg>`,
  play: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>`,
  pause: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>`,
  step: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 5v14l9-7z"/><path d="M17 5v14"/></svg>`,
  reset: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/></svg>`,
  shuffle: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m18 4 3 3-3 3"/><path d="M2 7h5.9a4 4 0 0 1 3.3 1.8L14 12"/><path d="m18 20 3-3-3-3"/><path d="M2 17h5.9a4 4 0 0 0 3.3-1.8L13.6 12"/></svg>`,
  compare: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3v18M3 8l6-5 6 5M15 16l6 5 6-5" transform="translate(0,0)"/><path d="M18 21V3"/></svg>`,
  race: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 22V4a1 1 0 0 1 1.5-.87l13 7.5a1 1 0 0 1 0 1.74l-13 7.5A1 1 0 0 1 4 19.6"/></svg>`,
  theory: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z"/></svg>`,
  history: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v5h5"/><path d="M3.05 13a9 9 0 1 0 2.13-6.36L3 8"/><path d="M12 7v5l4 2"/></svg>`,
  about: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>`,
  chevron: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>`,
  visualizer: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="M7 16v-4M12 16V8M17 16v-7"/></svg>`,
  check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>`,
  alert: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z"/><path d="M12 9v4M12 17h.01"/></svg>`,
  info: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>`,
  clock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/></svg>`,
  layers: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 2 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5"/><path d="m3 17 9 5 9-5"/></svg>`,
  memory: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="5" width="14" height="14" rx="1.5"/><path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3"/></svg>`,
  trophy: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4Z"/><path d="M7 5H4a1 1 0 0 0-1 1v1a4 4 0 0 0 4 4M17 5h3a1 1 0 0 1 1 1v1a4 4 0 0 1-4 4"/></svg>`,
};

export function icon(name, extraClass = "") {
  return `<span class="icon ${extraClass}" aria-hidden="true">${ICONS[name] || ""}</span>`;
}

/* ---------------------------------------------------------------------- */
/*  Navigation model — single source of truth for sidebar + nav highlighting */
/* ---------------------------------------------------------------------- */
export const NAV_SECTIONS = [
  {
    label: "Overview",
    links: [{ id: "index", href: "index.html", icon: "dashboard", text: "Dashboard" }],
  },
  {
    label: "Explore",
    links: [
      { id: "visualizer", href: "pages/visualizer.html", icon: "visualizer", text: "Visualizer" },
      { id: "compare", href: "pages/compare.html", icon: "compare", text: "Compare" },
      { id: "race", href: "pages/race.html", icon: "race", text: "Race Mode", badge: "NEW" },
    ],
  },
  {
    label: "Learn",
    links: [{ id: "theory", href: "pages/theory.html", icon: "theory", text: "Theory" }],
  },
  {
    label: "System",
    links: [
      { id: "history", href: "pages/history.html", icon: "history", text: "History" },
      { id: "about", href: "pages/about.html", icon: "about", text: "About" },
    ],
  },
];

/* ---------------------------------------------------------------------- */
/*  Navbar                                                                 */
/* ---------------------------------------------------------------------- */
export function renderNavbar(container) {
  const prefix = getBasePrefix();
  container.innerHTML = `
    <header class="navbar">
      <div class="navbar-left">
        <button class="btn-icon sidebar-toggle-btn" data-sidebar-toggle aria-label="Toggle navigation menu">
          ${icon("menu")}
        </button>
        <a class="navbar-brand" href="${prefix}index.html">
          <span class="brand-mark">${icon("logo")}</span>
          <span>
            AlgoSort Visualizer Pro
            <span class="brand-sub">DSA Sorting Lab</span>
          </span>
        </a>
      </div>
      <div class="navbar-center">
        <div class="navbar-search">
          ${icon("search")}
          <input type="search" placeholder="Search algorithms, pages…" data-global-search aria-label="Search" />
        </div>
      </div>
      <div class="navbar-right">
        <button class="btn-icon theme-toggle" data-theme-toggle aria-label="Toggle dark/light theme">
          <span class="icon-sun">${icon("sun")}</span>
          <span class="icon-moon">${icon("moon")}</span>
        </button>
      </div>
    </header>
  `;
}

/* ---------------------------------------------------------------------- */
/*  Sidebar                                                                */
/* ---------------------------------------------------------------------- */
export function renderSidebar(container) {
  const prefix = getBasePrefix();
  const activeId = getCurrentPageId();

  const sections = NAV_SECTIONS.map((section) => {
    const links = section.links
      .map((link) => {
        const isActive = link.id === activeId;
        return `
          <a class="sidebar-link ${isActive ? "active" : ""}" href="${prefix}${link.href}" ${isActive ? 'aria-current="page"' : ""}>
            ${icon(link.icon)}
            <span>${link.text}</span>
            ${link.badge ? `<span class="sidebar-badge">${link.badge}</span>` : ""}
          </a>`;
      })
      .join("");
    return `<div class="sidebar-section-label">${section.label}</div>${links}`;
  }).join("");

  container.innerHTML = `
    <aside class="sidebar" aria-label="Primary navigation">
      <div class="sidebar-header">
        <a class="navbar-brand" href="${prefix}index.html">
          <span class="brand-mark">${icon("logo")}</span>
          <span>AlgoSort Pro</span>
        </a>
      </div>
      <nav class="sidebar-nav">
        ${sections}
      </nav>
      <div class="sidebar-footer">
        <button class="sidebar-collapse-btn" data-sidebar-collapse>
          ${icon("chevron")}
          <span>Collapse</span>
        </button>
      </div>
    </aside>
    <div class="sidebar-overlay" data-sidebar-overlay></div>
  `;
}

/* ---------------------------------------------------------------------- */
/*  Layout bootstrap — injects navbar + sidebar shell into any page       */
/* ---------------------------------------------------------------------- */
export function mountLayout() {
  const navbarMount = document.getElementById("navbar-mount");
  const sidebarMount = document.getElementById("sidebar-mount");
  if (navbarMount) renderNavbar(navbarMount);
  if (sidebarMount) renderSidebar(sidebarMount);
}

/* ---------------------------------------------------------------------- */
/*  Toast notifications                                                   */
/* ---------------------------------------------------------------------- */
function getToastStack() {
  let stack = document.querySelector(".toast-stack");
  if (!stack) {
    stack = el("div", { class: "toast-stack" });
    document.body.appendChild(stack);
  }
  return stack;
}

export function showToast(message, type = "info", duration = 3200) {
  const stack = getToastStack();
  const iconName = type === "success" ? "check" : type === "error" ? "alert" : "info";
  const toast = el("div", { class: `toast toast-${type}` }, [
    el("span", { html: icon(iconName) }),
    el("span", {}, message),
  ]);
  stack.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateY(6px)";
    toast.style.transition = "all 200ms ease";
    setTimeout(() => toast.remove(), 220);
  }, duration);
}

/* ---------------------------------------------------------------------- */
/*  Card factories                                                        */
/* ---------------------------------------------------------------------- */

/** Build a compact algorithm card used on the dashboard/theory index. */
export function buildAlgoCard(algo) {
  return el("div", { class: "card algo-card", tabindex: "0", "data-algo": algo.id }, [
    el("div", { class: "algo-card-top" }, [
      el("span", { class: "algo-icon" }, algo.short),
      el("span", { class: "badge badge-info" }, algo.stable ? "Stable" : "Unstable"),
    ]),
    el("h3", {}, algo.name),
    el("p", {}, algo.tagline),
    el("div", { class: "algo-complexity-row" }, [
      cxItem("Best", algo.best),
      cxItem("Avg", algo.average),
      cxItem("Worst", algo.worst),
    ]),
  ]);
}

function cxItem(label, value) {
  return el("div", { class: "cx-item" }, [
    el("span", { class: "cx-label" }, label),
    el("span", { class: "cx-value" }, value),
  ]);
}

/** Build a quick action card for the dashboard grid. */
export function buildQuickActionCard({ href, iconName, title, desc }) {
  return el("a", { class: "quick-action-card", href }, [
    el("span", { class: "qa-icon", html: icon(iconName) }),
    el("div", {}, [el("h4", {}, title), el("p", {}, desc)]),
  ]);
}

/** Build a statistic card for the stats dashboard. */
export function buildStatCard({ iconName, value, label, id }) {
  return el("div", { class: "card stat-card", id }, [
    el("span", { class: "stat-icon", html: icon(iconName) }),
    el("div", {}, [
      el("div", { class: "stat-num", "data-stat-value": true }, value),
      el("div", { class: "stat-title" }, label),
    ]),
  ]);
}
