import { Food } from './food.model';

export interface CartItem {
  food: Food;
  quantity: number;
}

export type OrderType = 'delivery' | 'pickup';

export interface OrderTotals {
  itemCount: number;
  subtotal: number;
  deliveryFee: number;
  tax: number;
  total: number;
}
