import { Pipe, PipeTransform } from '@angular/core';

/** Short count for tight spaces: 980 -> "980", 1240 -> "1.2k", 15320 -> "15k", 2400000 -> "2.4M". */
export function compactCount(value: number): string {
  const count = Math.max(0, Math.round(value || 0));
  const format = (n: number, unit: string) => `${n < 10 ? Math.floor(n * 10) / 10 : Math.floor(n)}${unit}`;
  if (count < 1000) return String(count);
  if (count < 1_000_000) return format(count / 1000, 'k');
  return format(count / 1_000_000, 'M');
}

@Pipe({ name: 'compactCount', standalone: true })
export class CompactCountPipe implements PipeTransform {
  transform(value: number | null | undefined): string {
    return compactCount(value ?? 0);
  }
}
