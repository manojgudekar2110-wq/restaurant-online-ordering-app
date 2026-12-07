export function scrollInstantly(view: Window, top: number, left = 0): void {
  try {
    view.scrollTo({ left, top, behavior: 'instant' as ScrollBehavior });
  } catch {
    const root = view.document.documentElement;
    root.style.scrollBehavior = 'auto';
    void view.getComputedStyle(root).scrollBehavior;
    view.scrollTo(left, top);
    root.style.scrollBehavior = '';
  }
}
