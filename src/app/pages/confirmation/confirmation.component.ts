import { DatePipe, NgForOf, NgIf } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLinkWithHref } from '@angular/router';
import { ButtonModule } from 'primeng/button';

import { RESTAURANT, RESTAURANT_SHORT_LOCATION } from '@core/data/restaurant.data';
import { PlacedOrder } from '@core/models/order.model';
import { OrderService } from '@core/services/order.service';
import { EmptyStateComponent } from '@shared/components/empty-state/empty-state.component';
import { OrderSummaryComponent } from '@shared/components/order-summary/order-summary.component';
import { RestaurantInfoComponent } from '@shared/components/restaurant-info/restaurant-info.component';
import { PricePipe } from '@shared/pipes/price.pipe';

@Component({
  selector: 'app-confirmation',
  standalone: true,
  imports: [
    NgIf,
    NgForOf,
    DatePipe,
    RouterLinkWithHref,
    ButtonModule,
    EmptyStateComponent,
    OrderSummaryComponent,
    RestaurantInfoComponent,
    PricePipe,
  ],
  templateUrl: './confirmation.component.html',
  styleUrls: ['./confirmation.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ConfirmationComponent {
  readonly order: PlacedOrder | null = inject(OrderService).getLastOrder();
  readonly kitchenName = RESTAURANT.kitchenName;
  readonly kitchenLocation = RESTAURANT_SHORT_LOCATION;

  get isPickup(): boolean {
    return this.order?.customer.orderType === 'pickup';
  }
}
