import { NgIf } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { ProgressBarModule } from 'primeng/progressbar';

import { OrderTotals, OrderType } from '@core/models/cart.model';
import { PRICING, amountToFreeDelivery } from '@core/utils/pricing';
import { PricePipe } from '../../pipes/price.pipe';

/** Bill breakdown shared by the cart, checkout and confirmation pages. */
@Component({
  selector: 'app-order-summary',
  standalone: true,
  imports: [NgIf, ProgressBarModule, PricePipe],
  templateUrl: './order-summary.component.html',
  styleUrls: ['./order-summary.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrderSummaryComponent {
  @Input() totals!: OrderTotals;
  @Input() orderType: OrderType = 'delivery';
  @Input() showFreeDeliveryProgress = false;
  @Input() totalLabel = 'To pay';

  readonly taxPercent = Math.round(PRICING.taxRate * 100);

  get remainingForFreeDelivery(): number {
    return amountToFreeDelivery(this.totals.subtotal);
  }

  get freeDeliveryProgress(): number {
    return Math.min(100, Math.round((this.totals.subtotal / PRICING.freeDeliveryThreshold) * 100));
  }
}
