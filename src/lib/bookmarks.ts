const KEY = "portfolio-bookmarks";

export function bookmarkSnapshot() {
  return typeof window === "undefined" ? "[]" : localStorage.getItem(KEY) ?? "[]";
}

export function subscribeToBookmarks(listener: () => void) {
  window.addEventListener("portfolio:bookmarks", listener);
  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener("portfolio:bookmarks", listener);
    window.removeEventListener("storage", listener);
  };
}

export function parseBookmarks(snapshot: string) {
  try {
    const parsed: unknown = JSON.parse(snapshot);
    return Array.isArray(parsed) ? parsed.filter((slug): slug is string => typeof slug === "string") : [];
  } catch {
    console.error("Ignoring malformed local blog bookmarks.");
    return [];
  }
}

export function setBookmarked(slug: string, value: boolean) {
  const saved = parseBookmarks(bookmarkSnapshot());
  const next = value ? [...new Set([...saved, slug])] : saved.filter((item) => item !== slug);
  localStorage.setItem(KEY, JSON.stringify(next));
  window.dispatchEvent(new Event("portfolio:bookmarks"));
}
