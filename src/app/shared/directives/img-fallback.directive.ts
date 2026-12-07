import { Directive, ElementRef, HostListener, inject } from '@angular/core';

/** Neutral plate illustration shown when a dish photo can't be loaded. */
export const IMAGE_PLACEHOLDER =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 90">' +
      '<rect width="120" height="90" fill="#fdf0e6"/>' +
      '<circle cx="60" cy="45" r="22" fill="none" stroke="#f3c9b3" stroke-width="3"/>' +
      '<circle cx="60" cy="45" r="13" fill="none" stroke="#f3c9b3" stroke-width="2"/>' +
      '<path d="M28 30v12m-3-12v8a3 3 0 0 0 6 0v-8M28 45v16M92 30c-4 2-5 8-5 14h5v17" fill="none" stroke="#f3c9b3" stroke-width="2.5" stroke-linecap="round"/>' +
      '</svg>',
  );

/**
 * Swaps a broken image (removed photo, CDN outage, offline before it was cached) for a placeholder
 * instead of showing the browser's broken-image icon. Works inside `<picture>` too.
 */
@Directive({ selector: 'img[appImgFallback]', standalone: true })
export class ImgFallbackDirective {
  private readonly host: ElementRef<HTMLImageElement> = inject(ElementRef);

  @HostListener('error')
  onError(): void {
    const img = this.host.nativeElement;
    if (img.src === IMAGE_PLACEHOLDER) return;
    // <source> candidates would win over the <img> again, so drop them.
    img.parentElement?.querySelectorAll('source').forEach((source) => source.removeAttribute('srcset'));
    img.removeAttribute('srcset');
    img.src = IMAGE_PLACEHOLDER;
  }
}
