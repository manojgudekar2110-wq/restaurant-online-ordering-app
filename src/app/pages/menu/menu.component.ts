import { AsyncPipe, DecimalPipe, NgForOf, NgIf } from '@angular/common';
import { ChangeDetectionStrategy, Component, ElementRef, OnDestroy, OnInit, inject } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Params, Router } from '@angular/router';
import {
  Observable,
  Subject,
  debounceTime,
  distinctUntilChanged,
  filter,
  map,
  scan,
  shareReplay,
  skip,
  startWith,
  switchMap,
  takeUntil,
  tap,
} from 'rxjs';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';

import { Category, Diet, Food } from '@core/models/food.model';
import { CartService } from '@core/services/cart.service';
import { ALL_CATEGORIES, FoodService } from '@core/services/food.service';
import { NotificationService } from '@core/services/notification.service';
import { scrollInstantly } from '@core/utils/scroll';
import { EmptyStateComponent } from '@shared/components/empty-state/empty-state.component';
import { FoodCardComponent } from '@shared/components/food-card/food-card.component';
import { FoodDetailDialogComponent } from '@shared/components/food-detail-dialog/food-detail-dialog.component';
import { PageHeroComponent } from '@shared/components/page-hero/page-hero.component';
import { VegMarkComponent } from '@shared/components/veg-mark/veg-mark.component';
import { InViewportDirective } from '@shared/directives/in-viewport.directive';

interface MenuFilters {
  term: string;
  category: string;
  diet: Diet | null;
  minRating: number | null;
}

interface MenuViewModel extends MenuFilters {
  /** Number of dishes matching the filters. */
  total: number;
  /** The dishes rendered so far (the list grows as the user scrolls). */
  visible: readonly Food[];
  hasMore: boolean;
}

/** Rating filter chips ("4.5+", "4.8+"). Dish ratings in this menu sit between 4.6 and 4.9. */
export const RATING_FILTERS: readonly number[] = [4.5, 4.8];

/** Dishes rendered per batch. Divisible by 1, 2 and 3 so grid rows stay complete. */
export const MENU_PAGE_SIZE = 24;

/**
 * How many dishes were rendered for each filter combination. Restoring it when the user comes
 * back to the menu (for example, Back from the cart) means the list is long enough for the
 * scroll position to be restored. Lives for the app session only.
 */
const renderedCount = new Map<string, number>();

/**
 * Menu browsing. Filters live in the URL (`?search=…&category=…&diet=veg&rating=4.5`) so they
 * survive refresh, work with the back button and can be linked to from the home page.
 */
@Component({
  selector: 'app-menu',
  standalone: true,
  imports: [
    NgIf,
    NgForOf,
    AsyncPipe,
    DecimalPipe,
    ReactiveFormsModule,
    ButtonModule,
    InputTextModule,
    EmptyStateComponent,
    FoodCardComponent,
    FoodDetailDialogComponent,
    PageHeroComponent,
    VegMarkComponent,
    InViewportDirective,
  ],
  templateUrl: './menu.component.html',
  styleUrls: ['./menu.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MenuComponent implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly foods = inject(FoodService);
  private readonly cart = inject(CartService);
  private readonly notify = inject(NotificationService);
  private readonly host: ElementRef<HTMLElement> = inject(ElementRef);

  readonly allCategories = ALL_CATEGORIES;
  readonly ratingFilters = RATING_FILTERS;
  readonly categories: Category[] = [{ name: ALL_CATEGORIES, emoji: '🍽️' }, ...this.foods.categories];
  readonly searchControl = new FormControl('', { nonNullable: true });
  readonly quantities$ = this.cart.quantities$;
  /** The menu couldn't be downloaded (e.g. first visit while offline). */
  readonly menuUnavailable = this.foods.loadFailed;

  private readonly filters$: Observable<MenuFilters> = this.route.queryParamMap.pipe(
    map((params): MenuFilters => {
      const category = params.get('category') ?? ALL_CATEGORIES;
      const diet = params.get('diet');
      const rating = Number(params.get('rating'));
      return {
        term: (params.get('search') ?? '').trim(),
        category: this.foods.isCategory(category) ? category : ALL_CATEGORIES,
        diet: diet === 'veg' || diet === 'nonveg' ? diet : null,
        minRating: RATING_FILTERS.includes(rating) ? rating : null,
      };
    }),
    distinctUntilChanged(
      (a, b) => a.term === b.term && a.category === b.category && a.diet === b.diet && a.minRating === b.minRating,
    ),
    shareReplay({ bufferSize: 1, refCount: true }),
  );

  private readonly showMore$ = new Subject<void>();

  /**
   * Large menus are rendered in batches: filtering is cheap (indexed), but creating thousands of
   * cards at once is not. A new batch is added as the end of the list comes into view.
   */
  readonly vm$: Observable<MenuViewModel> = this.filters$.pipe(
    switchMap((filters) => {
      const foods = this.foods.filter(filters);
      const key = [filters.category, filters.term, filters.diet, filters.minRating].join('|');
      const initial = Math.max(MENU_PAGE_SIZE, renderedCount.get(key) ?? 0);

      return this.showMore$.pipe(
        scan((count) => Math.min(count + MENU_PAGE_SIZE, foods.length), initial),
        startWith(initial),
        distinctUntilChanged(),
        tap((count) => renderedCount.set(key, count)),
        map((count) => ({
          ...filters,
          total: foods.length,
          visible: foods.slice(0, count),
          hasMore: count < foods.length,
        })),
      );
    }),
  );

  private currentTerm = '';
  private readonly destroy$ = new Subject<void>();

  ngOnInit(): void {
    // URL -> input (e.g. arriving from the home page search).
    this.filters$.pipe(takeUntil(this.destroy$)).subscribe(({ term }) => {
      this.currentTerm = term;
      if (this.searchControl.value.trim() !== term) {
        this.searchControl.setValue(term, { emitEvent: false });
      }
    });

    // New filters while scrolled down a long list: show the start of the new results instead of
    // leaving the user somewhere past their end.
    this.filters$.pipe(skip(1), takeUntil(this.destroy$)).subscribe(() => this.scrollToResults());

    // Input -> URL, debounced so we don't navigate on every keystroke.
    this.searchControl.valueChanges
      .pipe(
        debounceTime(250),
        map((value) => value.trim()),
        filter((term) => term !== this.currentTerm),
        takeUntil(this.destroy$),
      )
      .subscribe((term) => this.updateFilters({ search: term || null }));
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  reload(): void {
    location.reload();
  }

  showMore(): void {
    this.showMore$.next();
  }

  selectCategory(name: string): void {
    this.updateFilters({ category: name === ALL_CATEGORIES ? null : name });
  }

  clearSearch(): void {
    this.searchControl.setValue('', { emitEvent: false });
    this.updateFilters({ search: null });
  }

  /** Veg and non-veg are mutually exclusive; tapping the active one turns it off. */
  toggleDiet(current: Diet | null, diet: Diet): void {
    this.updateFilters({ diet: current === diet ? null : diet });
  }

  toggleRating(current: number | null, rating: number): void {
    this.updateFilters({ rating: current === rating ? null : rating });
  }

  clearQuickFilters(): void {
    this.updateFilters({ diet: null, rating: null });
  }

  resetFilters(): void {
    this.searchControl.setValue('', { emitEvent: false });
    this.updateFilters({ search: null, category: null, diet: null, rating: null });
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

  trackByName(_: number, category: Category): string {
    return category.name;
  }

  private scrollToResults(): void {
    const heading = this.host.nativeElement.querySelector<HTMLElement>('#menu-results');
    const toolbar = this.host.nativeElement.querySelector<HTMLElement>('.toolbar');
    if (!heading || !toolbar) return;
    const offset = heading.getBoundingClientRect().top - toolbar.getBoundingClientRect().bottom - 12;
    if (offset < 0) scrollInstantly(window, window.scrollY + offset);
  }

  private updateFilters(params: Params): void {
    this.router.navigate([], { relativeTo: this.route, queryParams: params, queryParamsHandling: 'merge', replaceUrl: true });
  }
}
