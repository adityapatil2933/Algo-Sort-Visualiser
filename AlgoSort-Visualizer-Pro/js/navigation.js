/**
 * navigation.js
 * Handles interactive navigation behavior: sidebar collapse (desktop),
 * mobile off-canvas drawer, and closing the drawer on route change / outside click.
 * Sidebar collapsed state is persisted so it survives page loads.
 */

import { readStorage, writeStorage } from "./utils.js";

const COLLAPSE_KEY = "algosort-sidebar-collapsed";

export function initNavigation() {
  restoreCollapsedState();
  bindCollapseToggle();
  bindMobileToggle();
  bindOutsideClickClose();
  bindEscapeClose();
}

function restoreCollapsedState() {
  const collapsed = readStorage(COLLAPSE_KEY, false);
  document.body.classList.toggle("sidebar-collapsed", Boolean(collapsed));
}

function bindCollapseToggle() {
  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-sidebar-collapse]");
    if (!btn) return;
    const isCollapsed = document.body.classList.toggle("sidebar-collapsed");
    writeStorage(COLLAPSE_KEY, isCollapsed);
  });
}

function bindMobileToggle() {
  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-sidebar-toggle]");
    if (btn) {
      document.body.classList.toggle("sidebar-mobile-open");
      return;
    }
    const overlay = e.target.closest("[data-sidebar-overlay]");
    if (overlay) {
      document.body.classList.remove("sidebar-mobile-open");
    }
  });
}

function bindOutsideClickClose() {
  document.addEventListener("click", (e) => {
    if (window.innerWidth > 768) return;
    if (!document.body.classList.contains("sidebar-mobile-open")) return;
    const sidebar = e.target.closest(".sidebar");
    const toggle = e.target.closest("[data-sidebar-toggle]");
    if (!sidebar && !toggle) {
      document.body.classList.remove("sidebar-mobile-open");
    }
  });
}

function bindEscapeClose() {
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      document.body.classList.remove("sidebar-mobile-open");
    }
  });
}
