import { AsyncPipe, NgForOf, NgIf } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router, RouterLinkWithHref } from '@angular/router';
import { ButtonModule } from 'primeng/button';

import { Food } from '@core/models/food.model';
import { CartService } from '@core/services/cart.service';
import { FoodService } from '@core/services/food.service';
import { NotificationService } from '@core/services/notification.service';
import { PRICING } from '@core/utils/pricing';
import { FoodCardComponent } from '@shared/components/food-card/food-card.component';
import { FoodDetailDialogComponent } from '@shared/components/food-detail-dialog/food-detail-dialog.component';
import { ImgFallbackDirective } from '@shared/directives/img-fallback.directive';
import { ImageSizePipe, ImageSrcsetPipe } from '@shared/pipes/image.pipes';
import { PricePipe } from '@shared/pipes/price.pipe';

/**
 * The home page's LCP image. `src/index.html` preloads the same URLs before the app boots,
 * so if you change anything here, change the preload script there too.
 */
export const HERO_IMAGE = {
  url: 'https://images.unsplash.com/photo-1513104890138-7c749659a591',
  mobile: { widths: [480, 720, 960, 1200], aspect: 0.45, sizes: 'calc(100vw - 32px)' },
  desktop: { widths: [400, 800], aspect: 0.95, sizes: '400px' },
} as const;

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    NgIf,
    NgForOf,
    AsyncPipe,
    RouterLinkWithHref,
    ButtonModule,
    FoodCardComponent,
    FoodDetailDialogComponent,
    ImgFallbackDirective,
    ImageSizePipe,
    ImageSrcsetPipe,
    PricePipe,
  ],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeComponent {
  private readonly foods = inject(FoodService);
  private readonly cart = inject(CartService);
  private readonly notify = inject(NotificationService);
  private readonly router = inject(Router);

  readonly hero = HERO_IMAGE;
  readonly freeDeliveryThreshold = PRICING.freeDeliveryThreshold;
  readonly categories = this.foods.categories;
  readonly popular = this.foods.getPopular(4);
  readonly quantities$ = this.cart.quantities$;

  search(term: string): void {
    const search = term.trim();
    this.router.navigate(['/menu'], { queryParams: search ? { search } : {} });
  }

  add(food: Food): void {
    this.cart.add(food);
    this.notify.itemAdded(food, { label: 'View cart', run: () => this.router.navigate(['/cart']) });
  }

  increase(food: Food): void {
    this.cart.increase(food);
  }

  decrease(food: Food): void {
    this.cart.decrease(food);
  }

  trackById(_: number, food: Food): number {
    return food.id;
  }
}
