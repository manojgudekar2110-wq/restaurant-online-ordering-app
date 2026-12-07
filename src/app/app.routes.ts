import { Routes } from '@angular/router';

/**
 * Every page is a standalone component, lazily loaded into its own chunk. Each chunk holds only
 * what that page's template imports. `PreloadAllModules` (see app.config.ts) fetches them in the
 * background once the first page is up.
 */
export const APP_ROUTES: Routes = [
  {
    path: '',
    title: 'CraveBite | Food worth craving',
    loadComponent: () => import('./pages/home/home.component').then((m) => m.HomeComponent),
  },
  {
    path: 'menu',
    title: 'Menu | CraveBite',
    loadComponent: () => import('./pages/menu/menu.component').then((m) => m.MenuComponent),
  },
  {
    path: 'cart',
    title: 'Your cart | CraveBite',
    loadComponent: () => import('./pages/cart/cart.component').then((m) => m.CartComponent),
  },
  {
    path: 'checkout',
    title: 'Checkout | CraveBite',
    loadComponent: () => import('./pages/checkout/checkout.component').then((m) => m.CheckoutComponent),
  },
  {
    path: 'confirmation',
    title: 'Order confirmed | CraveBite',
    loadComponent: () => import('./pages/confirmation/confirmation.component').then((m) => m.ConfirmationComponent),
  },
  { path: '**', redirectTo: '' },
];
