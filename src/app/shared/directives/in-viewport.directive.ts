import { Directive, ElementRef, EventEmitter, Input, NgZone, OnDestroy, OnInit, Output, inject } from '@angular/core';

/**
 * Emits when the element comes within `inViewportMargin` of the bottom of the viewport.
 * Used as an "infinite scroll" sentinel. While the element stays in range it keeps emitting
 * (once per frame), so a tall screen is filled without the user having to scroll.
 *
 * The observer runs outside Angular's zone, so scrolling never triggers change detection.
 */
@Directive({ selector: '[appInViewport]', standalone: true })
export class InViewportDirective implements OnInit, OnDestroy {
  @Input() inViewportMargin = '800px';
  @Output() readonly appInViewport = new EventEmitter<void>();

  private readonly host: ElementRef<HTMLElement> = inject(ElementRef);
  private readonly zone = inject(NgZone);
  private observer?: IntersectionObserver;
  private frame = 0;

  ngOnInit(): void {
    if (typeof IntersectionObserver === 'undefined') return; // the fallback button still works
    const element = this.host.nativeElement;

    this.zone.runOutsideAngular(() => {
      this.observer = new IntersectionObserver(
        (entries) => {
          if (!entries.some((entry) => entry.isIntersecting)) return;
          this.zone.run(() => this.appInViewport.emit());
          // Re-observing makes the observer report the current state again: if the sentinel is
          // still in range after the new items rendered, we get another callback.
          cancelAnimationFrame(this.frame);
          this.frame = requestAnimationFrame(() => {
            this.observer?.unobserve(element);
            this.observer?.observe(element);
          });
        },
        { rootMargin: `0px 0px ${this.inViewportMargin} 0px` },
      );
      this.observer.observe(element);
    });
  }

  ngOnDestroy(): void {
    cancelAnimationFrame(this.frame);
    this.observer?.disconnect();
    this.observer = undefined;
  }
}
