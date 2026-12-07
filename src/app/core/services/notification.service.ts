import { Injectable, inject } from '@angular/core';
import { MessageService } from 'primeng/api';
import { Food } from '../models/food.model';

/** Key of the single app-wide <p-toast> rendered in the app shell. */
export const APP_TOAST_KEY = 'app';

export interface ToastAction {
  label: string;
  run: () => void;
}

/** App-level notifications built on PrimeNG's MessageService. */
@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly messages = inject(MessageService);

  itemAdded(food: Food, action?: ToastAction): void {
    this.show('success', 'Added to cart', food.name, action, 2200);
  }

  itemRemoved(food: Food, undo: () => void): void {
    this.show('info', 'Removed from cart', food.name, { label: 'Undo', run: undo }, 4000);
  }

  updateAvailable(reload: () => void): void {
    this.messages.add({
      key: APP_TOAST_KEY,
      severity: 'info',
      summary: 'Update available',
      detail: 'A new version of CraveBite is ready.',
      sticky: true,
      data: { action: { label: 'Reload', run: reload } as ToastAction },
    });
  }

  clear(): void {
    this.messages.clear(APP_TOAST_KEY);
  }

  private show(severity: string, summary: string, detail: string, action: ToastAction | undefined, life: number): void {
    // Replace the previous toast so rapid taps don't stack a column of messages on small screens.
    this.messages.clear(APP_TOAST_KEY);
    this.messages.add({ key: APP_TOAST_KEY, severity, summary, detail, life, data: { action } });
  }
}
