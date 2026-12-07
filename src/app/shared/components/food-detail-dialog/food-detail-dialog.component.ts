import { AsyncPipe, DecimalPipe, Location, NgForOf, NgIf } from '@angular/common';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnDestroy, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { ChipModule } from 'primeng/chip';
import { DialogModule } from 'primeng/dialog';
import { TagModule } from 'primeng/tag';
import { Subject, distinctUntilChanged, map, takeUntil } from 'rxjs';

import { Food } from '@core/models/food.model';
import { CartService } from '@core/services/cart.service';
import { FoodService } from '@core/services/food.service';
import { NotificationService } from '@core/services/notification.service';
import { ImgFallbackDirective } from '../../directives/img-fallback.directive';
import { ImageSizePipe, ImageSrcsetPipe } from '../../pipes/image.pipes';
import { PricePipe } from '../../pipes/price.pipe';
import { QuantityStepperComponent } from '../quantity-stepper/quantity-stepper.component';
import { VegMarkComponent } from '../veg-mark/veg-mark.component';

const ITEM_PARAM = 'item';
const MOBILE_QUERY = '(max-width: 599.98px)';

@Component({
  selector: 'app-food-detail-dialog',
  standalone: true,
  imports: [
    NgIf,
    NgForOf,
    AsyncPipe,
    DecimalPipe,
    ButtonModule,
    ChipModule,
    DialogModule,
    TagModule,
    QuantityStepperComponent,
    VegMarkComponent,
    ImgFallbackDirective,
    ImageSizePipe,
    ImageSrcsetPipe,
    PricePipe,
  ],
  templateUrl: './food-detail-dialog.component.html',
  styleUrls: ['./food-detail-dialog.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FoodDetailDialogComponent implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly location = inject(Location);
  private readonly foods = inject(FoodService);
  private readonly cart = inject(CartService);
  private readonly notify = inject(NotificationService);
  private readonly cdr = inject(ChangeDetectorRef);

  food: Food | null = null;
  visible = false;
  position: 'bottom' | 'center' = 'center';

  readonly quantities$ = this.cart.quantities$;
  readonly imageAspect = 0.625;
  readonly imageWidths = [480, 720, 960, 1120] as const;

  private readonly destroy$ = new Subject<void>();
  private readonly mobileQuery = window.matchMedia(MOBILE_QUERY);
  private readonly onMediaChange = () => this.updatePosition();

  ngOnInit(): void {
    this.updatePosition();
    this.mobileQuery.addEventListener('change', this.onMediaChange);

    this.route.queryParamMap
      .pipe(
        map((params) => Number(params.get(ITEM_PARAM)) || 0),
        distinctUntilChanged(),
        takeUntil(this.destroy$),
      )
      .subscribe((id) => {
        const food = id ? this.foods.getById(id) : undefined;
        if (food) this.food = food;
        this.visible = !!food;
        this.cdr.markForCheck();
      });
  }

  ngOnDestroy(): void {
    this.mobileQuery.removeEventListener('change', this.onMediaChange);
    this.destroy$.next();
    this.destroy$.complete();
  }

  open(food: Food): void {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { [ITEM_PARAM]: food.id },
      queryParamsHandling: 'merge',
      state: { foodDetail: true },
    });
  }

  close(): void {
    if (!this.visible) return;
    this.visible = false;

    const state = this.location.getState() as { foodDetail?: boolean } | null;
    if (state?.foodDetail) {
      this.location.back();
    } else {
      this.router.navigate([], {
        relativeTo: this.route,
        queryParams: { [ITEM_PARAM]: null },
        queryParamsHandling: 'merge',
        replaceUrl: true,
      });
    }
  }

  add(food: Food): void {
    this.cart.add(food);
    this.notify.itemAdded(food);
  }

  increase(food: Food): void {
    this.cart.increase(food);
  }

  decrease(food: Food): void {
    this.cart.decrease(food);
  }

  private updatePosition(): void {
    this.position = this.mobileQuery.matches ? 'bottom' : 'center';
    this.cdr.markForCheck();
  }
}
