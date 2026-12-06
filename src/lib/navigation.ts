export function rememberProjectOrigin(slug: string) {
  if (typeof window === "undefined" || window.location.pathname !== "/") return;
  try {
    sessionStorage.setItem(
      "sai-project-origin",
      JSON.stringify({ slug, y: window.scrollY }),
    );
  } catch {}
}
