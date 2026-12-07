import { NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { PRICING } from '@core/utils/pricing';

/** Touch-friendly − / qty / + control used on cards, the detail sheet and the cart. */
@Component({
  selector: 'app-quantity-stepper',
  standalone: true,
  imports: [NgClass],
  templateUrl: './quantity-stepper.component.html',
  styleUrls: ['./quantity-stepper.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class QuantityStepperComponent {
  @Input() quantity = 0;
  @Input() max: number = PRICING.maxQuantityPerItem;
  @Input() itemName = 'item';
  @Input() size: 'md' | 'lg' = 'md';

  @Output() readonly increase = new EventEmitter<void>();
  @Output() readonly decrease = new EventEmitter<void>();
}
