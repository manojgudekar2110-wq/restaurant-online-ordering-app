import { AsyncPipe, DOCUMENT, NgClass, NgIf } from '@angular/common';
import { ChangeDetectionStrategy, Component, NgZone, OnDestroy, OnInit, inject } from '@angular/core';
import { NavigationEnd, Router, RouterLinkActive, RouterLinkWithHref, RouterOutlet, Scroll } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { Observable, Subject, combineLatest, filter, map, startWith, take, takeUntil } from 'rxjs';

import {
  RESTAURANT,
  RESTAURANT_FULL_ADDRESS,
  RESTAURANT_MAPS_URL,
  RESTAURANT_SHORT_LOCATION,
} from '@core/data/restaurant.data';
import { CartService } from '@core/services/cart.service';
import { APP_TOAST_KEY, NotificationService, ToastAction } from '@core/services/notification.service';
import { PwaService } from '@core/services/pwa.service';
import { scrollInstantly } from '@core/utils/scroll';
import { addRestaurantStructuredData } from '@core/utils/structured-data';
import { RestaurantInfoComponent } from '@shared/components/restaurant-info/restaurant-info.component';
import { PricePipe } from '@shared/pipes/price.pipe';

/** Pages where the floating "View cart" bar is shown (phones/tablets). */
const CART_BAR_PATHS = ['/', '/menu'];

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    NgIf,
    NgClass,
    AsyncPipe,
    RouterOutlet,
    RouterLinkWithHref,
    RouterLinkActive,
    ButtonModule,
    ToastModule,
    PricePipe,
    RestaurantInfoComponent,
  ],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent implements OnInit, OnDestroy {
  private readonly cart = inject(CartService);
  private readonly pwa = inject(PwaService);
  private readonly notify = inject(NotificationService);
  private readonly router = inject(Router);
  private readonly zone = inject(NgZone);
  private readonly document = inject(DOCUMENT);

  readonly toastKey = APP_TOAST_KEY;
  readonly city = RESTAURANT.address.city;
  readonly shortLocation = RESTAURANT_SHORT_LOCATION;
  readonly fullAddress = RESTAURANT_FULL_ADDRESS;
  readonly mapsUrl = RESTAURANT_MAPS_URL;
  readonly year = new Date().getFullYear();
  /** routerLinkActive options for "/" that ignore query params such as ?item=3. */
  readonly exactPath = { paths: 'exact', queryParams: 'ignored', matrixParams: 'ignored', fragment: 'ignored' } as const;
  readonly toastBreakpoints = { '599.98px': { width: 'calc(100vw - 24px)', left: '12px', right: '12px', transform: 'none' } };

  readonly totals$ = this.cart.totals$;
  readonly online$ = this.pwa.online$;
  readonly canInstall$ = this.pwa.canInstall$;

  private readonly path$: Observable<string> = this.router.events.pipe(
    filter((event): event is NavigationEnd => event instanceof NavigationEnd),
    map((event) => this.pathOf(event.urlAfterRedirects)),
    startWith(this.pathOf(this.router.url)),
  );

  readonly showCartBar$: Observable<boolean> = combineLatest([this.path$, this.cart.itemCount$]).pipe(
    map(([path, count]) => count > 0 && CART_BAR_PATHS.includes(path)),
  );

  private lastPath = '';
  private readonly destroy$ = new Subject<void>();

  ngOnInit(): void {
    this.handleScrollRestoration();
    addRestaurantStructuredData(this.document);

    this.pwa.updateReady$
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => this.notify.updateAvailable(() => this.pwa.reload()));
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  install(): void {
    this.pwa.install();
  }

  runToastAction(action: ToastAction): void {
    this.notify.clear();
    action.run();
  }

  /**
   * Back/forward restores the previous position; moving to a different page scrolls to top;
   * query-param-only changes (menu filters, opening a dish) keep the current position.
   */
  private handleScrollRestoration(): void {
    this.router.events
      .pipe(
        filter((event): event is Scroll => event instanceof Scroll),
        takeUntil(this.destroy$),
      )
      .subscribe((event) => {
        const path = this.pathOf(event.routerEvent.urlAfterRedirects);
        const position = event.position ?? (path !== this.lastPath ? ([0, 0] as [number, number]) : null);
        this.lastPath = path;
        if (!position) return;
        // Wait until the new page has rendered; scrolling earlier gets clamped to the old, shorter page.
        this.zone.onStable.pipe(take(1)).subscribe(() => {
          const view = this.document.defaultView;
          if (view) scrollInstantly(view, position[1], position[0]);
        });
      });
  }

  private pathOf(url: string): string {
    return url.split(/[?#]/)[0] || '/';
  }
}
