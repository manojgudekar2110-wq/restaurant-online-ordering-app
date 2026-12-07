/**
 * Scrolls the window without animating. The page sets `scroll-behavior: smooth` for in-page
 * links, but restoring a position or jumping to new results should be immediate.
 */
export function scrollInstantly(view: Window, top: number, left = 0): void {
  try {
    view.scrollTo({ left, top, behavior: 'instant' as ScrollBehavior });
  } catch {
    // Browsers that predate behavior: 'instant': override the CSS for this one call.
    const root = view.document.documentElement;
    root.style.scrollBehavior = 'auto';
    void view.getComputedStyle(root).scrollBehavior; // apply the override before scrolling
    view.scrollTo(left, top);
    root.style.scrollBehavior = '';
  }
}
