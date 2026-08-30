/* ═══════════════════════════════════════════════
   Intervia — base.js (loaded on every page)
   Theme toggle + page-init dispatcher
═══════════════════════════════════════════════ */

const SETUP_KEY = "pp_setup";
const RESULTS_KEY = "pp_results";

const ICON_MOON = `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>`;
const ICON_SUN = `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>`;

document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  if (document.getElementById("setupForm") && typeof initFormPage === "function") initFormPage();
  if (document.getElementById("chatBody") && typeof initChatPage === "function") initChatPage();
  if (document.getElementById("feedbackList") && typeof initResultsPage === "function") initResultsPage();
});

function initTheme() {
  const isDark = localStorage.getItem("theme") === "dark";
  document.documentElement.classList.toggle("dark", isDark);
  applyThemeIcons(isDark);
  document.querySelectorAll(".theme-btn").forEach(btn => {
    btn.addEventListener("click", toggleTheme);
  });
}
function toggleTheme() {
  const isDark = document.documentElement.classList.toggle("dark");
  localStorage.setItem("theme", isDark ? "dark" : "light");
  applyThemeIcons(isDark);
}
function applyThemeIcons(isDark) {
  document.querySelectorAll(".theme-btn").forEach(btn => {
    btn.innerHTML = isDark ? ICON_SUN : ICON_MOON;
    const label = isDark ? "Switch to light mode" : "Switch to dark mode";
    btn.setAttribute("aria-label", label);
    btn.setAttribute("title", label);
  });
}