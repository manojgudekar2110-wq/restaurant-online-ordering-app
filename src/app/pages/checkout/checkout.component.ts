import { AsyncPipe, NgForOf, NgIf } from '@angular/common';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, ElementRef, OnDestroy, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLinkWithHref } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { SelectButtonModule } from 'primeng/selectbutton';
import { Observable, Subject, combineLatest, defer, map, startWith, takeUntil } from 'rxjs';

import { RESTAURANT, RESTAURANT_SHORT_LOCATION } from '@core/data/restaurant.data';
import { CartItem, OrderTotals, OrderType } from '@core/models/cart.model';
import { CustomerDetails } from '@core/models/order.model';
import { CartService } from '@core/services/cart.service';
import { OrderService } from '@core/services/order.service';
import { ESTIMATED_TIME, calculateTotals } from '@core/utils/pricing';
import { EmptyStateComponent } from '@shared/components/empty-state/empty-state.component';
import { OrderSummaryComponent } from '@shared/components/order-summary/order-summary.component';
import { PageHeroComponent } from '@shared/components/page-hero/page-hero.component';
import { RestaurantInfoComponent } from '@shared/components/restaurant-info/restaurant-info.component';
import { ImgFallbackDirective } from '@shared/directives/img-fallback.directive';
import { ImageSizePipe } from '@shared/pipes/image.pipes';
import { PricePipe } from '@shared/pipes/price.pipe';

/** Indian mobile number: 10 digits starting 6–9. */
const PHONE_PATTERN = /^[6-9]\d{9}$/;
const ADDRESS_VALIDATORS = [Validators.required, Validators.minLength(10), Validators.maxLength(250)];

interface OrderTypeOption {
  value: OrderType;
  label: string;
  icon: string;
  hint: string;
}

interface CheckoutViewModel {
  items: CartItem[];
  orderType: OrderType;
  totals: OrderTotals;
  eta: string;
}

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [
    NgIf,
    NgForOf,
    AsyncPipe,
    ReactiveFormsModule,
    RouterLinkWithHref,
    ButtonModule,
    InputTextModule,
    InputTextareaModule,
    SelectButtonModule,
    EmptyStateComponent,
    OrderSummaryComponent,
    PageHeroComponent,
    RestaurantInfoComponent,
    ImgFallbackDirective,
    ImageSizePipe,
    PricePipe,
  ],
  templateUrl: './checkout.component.html',
  styleUrls: ['./checkout.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CheckoutComponent implements OnInit, OnDestroy {
  private readonly fb = inject(FormBuilder);
  private readonly cart = inject(CartService);
  private readonly orders = inject(OrderService);
  private readonly router = inject(Router);
  private readonly host: ElementRef<HTMLElement> = inject(ElementRef);
  private readonly cdr = inject(ChangeDetectorRef);

  readonly kitchenName = RESTAURANT.kitchenName;
  readonly kitchenLocation = RESTAURANT_SHORT_LOCATION;
  readonly orderTypeOptions: OrderTypeOption[] = [
    { value: 'delivery', label: 'Delivery', icon: 'pi pi-truck', hint: `${ESTIMATED_TIME.delivery} · to your door` },
    { value: 'pickup', label: 'Pickup', icon: 'pi pi-building', hint: `${ESTIMATED_TIME.pickup} · no delivery fee` },
  ];

  readonly form = this.fb.nonNullable.group({
    fullName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(60)]],
    phone: ['', [Validators.required, Validators.pattern(PHONE_PATTERN)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(100)]],
    orderType: this.fb.nonNullable.control<OrderType>('delivery'),
    address: ['', ADDRESS_VALIDATORS],
    instructions: ['', [Validators.maxLength(200)]],
  });

  private readonly orderType$: Observable<OrderType> = defer(() =>
    this.form.controls.orderType.valueChanges.pipe(startWith(this.form.controls.orderType.value)),
  );

  /** Live totals: switching to pickup immediately drops the delivery fee. */
  readonly vm$: Observable<CheckoutViewModel> = combineLatest([this.cart.items$, this.orderType$]).pipe(
    map(([items, orderType]) => ({
      items,
      orderType,
      totals: calculateTotals(items, orderType),
      eta: ESTIMATED_TIME[orderType],
    })),
  );

  submitted = false;
  placing = false;

  private readonly destroy$ = new Subject<void>();

  ngOnInit(): void {
    this.prefillFromLastOrder();

    // Address is only required for delivery.
    this.orderType$.pipe(takeUntil(this.destroy$)).subscribe((orderType) => {
      const address = this.form.controls.address;
      address.setValidators(orderType === 'delivery' ? ADDRESS_VALIDATORS : null);
      address.updateValueAndValidity({ emitEvent: false });
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  showError(name: keyof CheckoutComponent['form']['controls']): boolean {
    const control = this.form.controls[name];
    return control.invalid && (control.touched || this.submitted);
  }

  placeOrder(): void {
    if (this.placing) return;
    this.submitted = true;

    if (this.cart.isEmpty) {
      this.router.navigate(['/menu']);
      return;
    }

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.focusFirstInvalidField();
      return;
    }

    this.placing = true;
    const customer: CustomerDetails = this.form.getRawValue();
    this.orders.placeOrder(customer, this.cart.items);

    // Clear the cart only once we've left the page, so it never flashes an "empty basket" state.
    this.router.navigate(['/confirmation'], { replaceUrl: true }).then((navigated) => {
      if (navigated) {
        this.cart.clear();
      } else {
        // Async callback, outside any template event: OnPush needs telling to re-enable the button.
        this.placing = false;
        this.cdr.markForCheck();
      }
    });
  }

  trackByFoodId(_: number, item: CartItem): number {
    return item.food.id;
  }

  private prefillFromLastOrder(): void {
    const previous = this.orders.getLastOrder()?.customer;
    if (!previous) return;
    const { fullName, phone, email, address, orderType } = previous;
    this.form.patchValue({ fullName, phone, email, address, orderType });
  }

  private focusFirstInvalidField(): void {
    const field = this.host.nativeElement.querySelector<HTMLElement>('input.ng-invalid, textarea.ng-invalid');
    if (!field) return;
    field.focus({ preventScroll: true });
    field.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
}
