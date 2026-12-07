import { Injectable, inject } from '@angular/core';
import { CartItem } from '../models/cart.model';
import { CustomerDetails, PlacedOrder } from '../models/order.model';
import { ESTIMATED_TIME, calculateTotals } from '../utils/pricing';
import { StorageService } from './storage.service';

const LAST_ORDER_KEY = 'cravebite-last-order';

@Injectable({ providedIn: 'root' })
export class OrderService {
  private readonly storage = inject(StorageService);

  /** Builds the order from the cart snapshot, stores it locally (no backend) and returns it. */
  placeOrder(customer: CustomerDetails, items: readonly CartItem[]): PlacedOrder {
    const isPickup = customer.orderType === 'pickup';
    const order: PlacedOrder = {
      orderId: this.createOrderId(),
      customer: {
        ...customer,
        fullName: customer.fullName.trim(),
        email: customer.email.trim(),
        address: isPickup ? '' : customer.address.trim(),
        instructions: customer.instructions.trim(),
      },
      items: items.map(({ food, quantity }) => ({
        foodId: food.id,
        name: food.name,
        image: food.image,
        price: food.price,
        quantity,
      })),
      totals: calculateTotals(items, customer.orderType),
      estimatedTime: ESTIMATED_TIME[customer.orderType],
      createdAt: new Date().toISOString(),
    };

    this.storage.set(LAST_ORDER_KEY, order);
    return order;
  }

  getLastOrder(): PlacedOrder | null {
    const order = this.storage.get<PlacedOrder | null>(LAST_ORDER_KEY, null);
    // Ignore anything that doesn't match the current shape (e.g. data from an older app version).
    const isValid = !!order && typeof order.orderId === 'string' && !!order.totals && Array.isArray(order.items) && !!order.customer;
    return isValid ? order : null;
  }

  private createOrderId(): string {
    const time = Date.now().toString(36).toUpperCase().slice(-5);
    const random = Math.floor(Math.random() * 1296).toString(36).toUpperCase().padStart(2, '0');
    return `CB-${time}${random}`;
  }
}
