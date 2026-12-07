import { NgForOf, NgIf } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { RESTAURANT, RESTAURANT_ADDRESS_LINES, RESTAURANT_MAPS_URL } from '@core/data/restaurant.data';

export type RestaurantInfoPart = 'address' | 'landmark' | 'contact' | 'hours' | 'directions';

/** The restaurant's address, contact details and opening hours (footer, pickup info, confirmation). */
@Component({
  selector: 'app-restaurant-info',
  standalone: true,
  imports: [NgIf, NgForOf],
  templateUrl: './restaurant-info.component.html',
  styleUrls: ['./restaurant-info.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RestaurantInfoComponent {
  /** Which parts to render, in a fixed order. */
  @Input() show: readonly RestaurantInfoPart[] = ['address', 'landmark', 'contact', 'hours', 'directions'];
  /** `dark` for use on the dark footer. */
  @Input() theme: 'light' | 'dark' = 'light';

  readonly restaurant = RESTAURANT;
  readonly addressLines = RESTAURANT_ADDRESS_LINES;
  readonly mapsUrl = RESTAURANT_MAPS_URL;

  has(part: RestaurantInfoPart): boolean {
    return this.show.includes(part);
  }
}
