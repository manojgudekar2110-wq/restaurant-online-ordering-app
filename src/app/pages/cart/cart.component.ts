import { AsyncPipe, NgForOf, NgIf } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLinkWithHref } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { combineLatest, map } from 'rxjs';

import { CartItem } from '@core/models/cart.model';
import { CartService } from '@core/services/cart.service';
import { NotificationService } from '@core/services/notification.service';
import { EmptyStateComponent } from '@shared/components/empty-state/empty-state.component';
import { OrderSummaryComponent } from '@shared/components/order-summary/order-summary.component';
import { PageHeroComponent } from '@shared/components/page-hero/page-hero.component';
import { QuantityStepperComponent } from '@shared/components/quantity-stepper/quantity-stepper.component';
import { VegMarkComponent } from '@shared/components/veg-mark/veg-mark.component';
import { ImgFallbackDirective } from '@shared/directives/img-fallback.directive';
import { ImageSizePipe } from '@shared/pipes/image.pipes';
import { PricePipe } from '@shared/pipes/price.pipe';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [
    NgIf,
    NgForOf,
    AsyncPipe,
    RouterLinkWithHref,
    ButtonModule,
    EmptyStateComponent,
    OrderSummaryComponent,
    PageHeroComponent,
    QuantityStepperComponent,
    VegMarkComponent,
    ImgFallbackDirective,
    ImageSizePipe,
    PricePipe,
  ],
  templateUrl: './cart.component.html',
  styleUrls: ['./cart.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CartComponent {
  private readonly cart = inject(CartService);
  private readonly notify = inject(NotificationService);

  readonly vm$ = combineLatest([this.cart.items$, this.cart.totals$]).pipe(
    map(([items, totals]) => ({ items, totals })),
  );

  increase(item: CartItem): void {
    this.cart.increase(item.food);
  }

  decrease(item: CartItem): void {
    if (item.quantity <= 1) {
      this.remove(item);
    } else {
      this.cart.decrease(item.food);
    }
  }

  /** Removes the line and offers an Undo that restores the previous quantity. */
  remove(item: CartItem): void {
    const { food, quantity } = item;
    this.cart.remove(food.id);
    this.notify.itemRemoved(food, () => this.cart.add(food, quantity));
  }

  trackByFoodId(_: number, item: CartItem): number {
    return item.food.id;
  }
}
