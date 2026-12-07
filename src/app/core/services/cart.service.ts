import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, distinctUntilChanged, filter, fromEvent, map, shareReplay } from 'rxjs';
import { CartItem, OrderTotals, OrderType } from '../models/cart.model';
import { Food } from '../models/food.model';
import { PRICING, calculateTotals } from '../utils/pricing';
import { FoodService } from './food.service';
import { StorageService } from './storage.service';

/** Only ids and quantities are persisted, so prices/names always come from the current menu. */
interface StoredCartLine {
  id: number;
  quantity: number;
}

/** Shape written by the first version of the app ({ food, quantity }); still accepted when restoring. */
interface LegacyCartLine {
  food?: { id?: number };
  quantity?: number;
}

const STORAGE_KEY = 'cravebite-cart';

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly foodService = inject(FoodService);
  private readonly storage = inject(StorageService);
  private readonly itemsSubject: BehaviorSubject<CartItem[]>;

  readonly items$: Observable<CartItem[]>;
  readonly totals$: Observable<OrderTotals>;
  readonly itemCount$: Observable<number>;
  /** Quantity in the cart keyed by food id; handy for menu cards. */
  readonly quantities$: Observable<Record<number, number>>;

  constructor() {
    this.itemsSubject = new BehaviorSubject<CartItem[]>(this.restore());
    this.items$ = this.itemsSubject.asObservable();
    this.totals$ = this.items$.pipe(map((items) => calculateTotals(items)), shareReplay({ bufferSize: 1, refCount: true }));
    this.itemCount$ = this.totals$.pipe(map((totals) => totals.itemCount), distinctUntilChanged());
    this.quantities$ = this.items$.pipe(
      map((items) => Object.fromEntries(items.map((item) => [item.food.id, item.quantity])) as Record<number, number>),
      shareReplay({ bufferSize: 1, refCount: true }),
    );

    // Keep several open tabs/windows of the app in sync.
    fromEvent<StorageEvent>(window, 'storage')
      .pipe(filter((event) => event.key === STORAGE_KEY))
      .subscribe(() => this.itemsSubject.next(this.restore()));
  }

  get items(): CartItem[] {
    return this.itemsSubject.value;
  }

  get isEmpty(): boolean {
    return this.items.length === 0;
  }

  totalsFor(orderType: OrderType): OrderTotals {
    return calculateTotals(this.items, orderType);
  }

  quantityOf(foodId: number): number {
    return this.items.find((item) => item.food.id === foodId)?.quantity ?? 0;
  }

  add(food: Food, quantity = 1): void {
    this.setQuantity(food, this.quantityOf(food.id) + quantity);
  }

  increase(food: Food): void {
    this.add(food, 1);
  }

  decrease(food: Food): void {
    this.setQuantity(food, this.quantityOf(food.id) - 1);
  }

  remove(foodId: number): void {
    this.save(this.items.filter((item) => item.food.id !== foodId));
  }

  clear(): void {
    this.save([]);
  }

  /** Sets an absolute quantity (clamped to the allowed range); 0 removes the line. Never mutates existing state. */
  setQuantity(food: Food, quantity: number): void {
    const next = Math.min(Math.max(0, Math.floor(quantity)), PRICING.maxQuantityPerItem);
    const exists = this.items.some((item) => item.food.id === food.id);

    if (next === 0) {
      this.remove(food.id);
    } else if (exists) {
      this.save(this.items.map((item) => (item.food.id === food.id ? { ...item, quantity: next } : item)));
    } else {
      this.save([...this.items, { food, quantity: next }]);
    }
  }

  private save(items: CartItem[]): void {
    this.itemsSubject.next(items);
    const lines: StoredCartLine[] = items.map((item) => ({ id: item.food.id, quantity: item.quantity }));
    this.storage.set(STORAGE_KEY, lines);
  }

  private restore(): CartItem[] {
    const stored = this.storage.get<Array<StoredCartLine | LegacyCartLine>>(STORAGE_KEY, []);
    if (!Array.isArray(stored)) return [];

    const seen = new Set<number>();
    const items: CartItem[] = [];
    for (const line of stored) {
      if (!line || typeof line !== 'object') continue;
      const id = 'id' in line ? line.id : line.food?.id;
      const food = typeof id === 'number' ? this.foodService.getById(id) : undefined;
      const quantity = Math.min(Math.floor(Number(line.quantity) || 0), PRICING.maxQuantityPerItem);
      // Skip dishes no longer on the menu, invalid quantities and duplicate lines.
      if (food && quantity > 0 && !seen.has(food.id)) {
        seen.add(food.id);
        items.push({ food, quantity });
      }
    }
    return items;
  }
}
