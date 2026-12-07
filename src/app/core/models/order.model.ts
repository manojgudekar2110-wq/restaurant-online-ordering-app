import { OrderTotals, OrderType } from './cart.model';

export interface CustomerDetails {
  fullName: string;
  phone: string;
  email: string;
  address: string;
  instructions: string;
  orderType: OrderType;
}

export interface OrderLine {
  foodId: number;
  name: string;
  image: string;
  price: number;
  quantity: number;
}

export interface PlacedOrder {
  orderId: string;
  customer: CustomerDetails;
  items: OrderLine[];
  totals: OrderTotals;
  estimatedTime: string;
  createdAt: string;
}
