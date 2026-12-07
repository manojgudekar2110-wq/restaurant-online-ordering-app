import { CartItem, OrderTotals, OrderType } from '../models/cart.model';

export const PRICING = {
  freeDeliveryThreshold: 499,
  deliveryFee: 39,
  taxRate: 0.05,
  maxQuantityPerItem: 20,
} as const;

export const ESTIMATED_TIME: Record<OrderType, string> = {
  delivery: '30–40 min',
  pickup: '15–20 min',
};

export function calculateTotals(items: readonly CartItem[], orderType: OrderType = 'delivery'): OrderTotals {
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.food.price * item.quantity, 0);
  const qualifiesForFreeDelivery = subtotal >= PRICING.freeDeliveryThreshold;
  const deliveryFee = orderType === 'pickup' || subtotal === 0 || qualifiesForFreeDelivery ? 0 : PRICING.deliveryFee;
  const tax = Math.round(subtotal * PRICING.taxRate);

  return { itemCount, subtotal, deliveryFee, tax, total: subtotal + deliveryFee + tax };
}

export function amountToFreeDelivery(subtotal: number): number {
  return Math.max(0, PRICING.freeDeliveryThreshold - subtotal);
}
