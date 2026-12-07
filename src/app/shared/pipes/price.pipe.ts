import { formatCurrency } from '@angular/common';
import { LOCALE_ID, Pipe, PipeTransform, inject } from '@angular/core';

/** Formats a whole-rupee amount, e.g. 1249 -> "₹1,249". */
@Pipe({ name: 'price', standalone: true })
export class PricePipe implements PipeTransform {
  private readonly locale = inject(LOCALE_ID);

  transform(value: number | null | undefined): string {
    return formatCurrency(value ?? 0, this.locale, '₹', 'INR', '1.0-0');
  }
}
