import { Directive, ElementRef, EventEmitter, Input, NgZone, OnDestroy, OnInit, Output, inject } from '@angular/core';

@Directive({ selector: '[appInViewport]', standalone: true })
export class InViewportDirective implements OnInit, OnDestroy {
  @Input() inViewportMargin = '800px';
  @Output() readonly appInViewport = new EventEmitter<void>();

  private readonly host: ElementRef<HTMLElement> = inject(ElementRef);
  private readonly zone = inject(NgZone);
  private observer?: IntersectionObserver;
  private frame = 0;

  ngOnInit(): void {
    if (typeof IntersectionObserver === 'undefined') return;
    const element = this.host.nativeElement;

    this.zone.runOutsideAngular(() => {
      this.observer = new IntersectionObserver(
        (entries) => {
          if (!entries.some((entry) => entry.isIntersecting)) return;
          this.zone.run(() => this.appInViewport.emit());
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
