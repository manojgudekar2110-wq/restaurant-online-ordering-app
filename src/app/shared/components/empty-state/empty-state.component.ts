import { NgIf } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

/** Friendly empty/zero-result message; project action buttons as content. */
@Component({
  selector: 'app-empty-state',
  standalone: true,
  imports: [NgIf],
  template: `
    <section class="empty">
      <div class="empty__icon" aria-hidden="true"><i [class]="icon"></i></div>
      <h2 class="empty__title">{{ title }}</h2>
      <p class="empty__message" *ngIf="message">{{ message }}</p>
      <div class="empty__actions"><ng-content></ng-content></div>
    </section>
  `,
  styles: [`
    .empty { max-width: 420px; margin: 0 auto; padding: 48px 20px; text-align: center; }
    .empty__icon {
      display: grid; place-items: center; width: 72px; height: 72px; margin: 0 auto 18px;
      border-radius: 24px; background: var(--cb-primary-soft); color: var(--cb-action); font-size: 1.75rem;
    }
    .empty__icon i { font-size: inherit; }
    .empty__title { margin: 0 0 8px; font-size: 1.35rem; letter-spacing: -0.02em; }
    .empty__message { margin: 0 0 22px; color: var(--cb-muted); line-height: 1.55; }
    .empty__actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmptyStateComponent {
  @Input() icon = 'pi pi-inbox';
  @Input() title = '';
  @Input() message = '';
}
