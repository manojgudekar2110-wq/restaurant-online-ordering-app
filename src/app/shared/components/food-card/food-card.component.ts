import { NgIf } from '@angular/common';
import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';

import { Food } from '@core/models/food.model';
import { ImgFallbackDirective } from '../../directives/img-fallback.directive';
import { CompactCountPipe } from '../../pipes/compact-count.pipe';
import { ImageSizePipe, ImageSrcsetPipe } from '../../pipes/image.pipes';
import { PricePipe } from '../../pipes/price.pipe';
import { QuantityStepperComponent } from '../quantity-stepper/quantity-stepper.component';
import { VegMarkComponent } from '../veg-mark/veg-mark.component';

/**
 * Presentational dish card used on the home and menu pages.
 * - `row`  : horizontal list item on phones (image right), switches to a tile from 600px up.
 * - `tile` : always a vertical tile (used in the home carousel).
 */
@Component({
  selector: 'app-food-card',
  standalone: true,
  imports: [
    NgIf,
    ButtonModule,
    TagModule,
    QuantityStepperComponent,
    VegMarkComponent,
    ImgFallbackDirective,
    CompactCountPipe,
    ImageSizePipe,
    ImageSrcsetPipe,
    PricePipe,
  ],
  templateUrl: './food-card.component.html',
  styleUrls: ['./food-card.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FoodCardComponent {
  @Input() food!: Food;
  @Input() quantity = 0;
  @Input() variant: 'row' | 'tile' = 'row';
  /** Load the image eagerly (for cards visible on first paint). */
  @Input() eager = false;

  @Output() readonly add = new EventEmitter<Food>();
  @Output() readonly increase = new EventEmitter<Food>();
  @Output() readonly decrease = new EventEmitter<Food>();
  @Output() readonly open = new EventEmitter<Food>();

  /** Square thumbnail for the phone list row (shown at 112px). */
  readonly thumbWidths = [112, 224, 336] as const;
  /** 4:3 tile image (carousel, and the grid from 600px up). */
  readonly tileWidths = [240, 320, 400, 560, 720] as const;
  readonly tileAspect = 0.75;

  get tileSizes(): string {
    return this.variant === 'tile'
      ? '(min-width: 1024px) 270px, (min-width: 600px) 45vw, 72vw'
      : '(min-width: 1024px) 360px, 45vw';
  }
}
