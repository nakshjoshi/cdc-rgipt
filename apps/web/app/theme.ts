export const themeKey = "rgipt-cdc-theme";
export const darkPreference = "(prefers-color-scheme: dark)";

// Runs before the first paint, even when the page is served as static HTML.
export const initialTheme = `(() => {
  let saved;
  try { saved = localStorage.getItem("${themeKey}"); } catch {}
  document.documentElement.dataset.theme =
    saved === "light" || saved === "dark" ? saved :
    matchMedia("${darkPreference}").matches ? "dark" : "light";
})();`;
