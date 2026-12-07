import { NgIf } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

/** Compact page title band used by the inner pages. */
@Component({
  selector: 'app-page-hero',
  standalone: true,
  imports: [NgIf],
  template: `
    <header class="page-hero">
      <div class="container">
        <span class="eyebrow" *ngIf="eyebrow">{{ eyebrow }}</span>
        <h1>{{ title }} <em *ngIf="highlight">{{ highlight }}</em></h1>
        <p *ngIf="subtitle">{{ subtitle }}</p>
        <ng-content></ng-content>
      </div>
    </header>
  `,
  styleUrls: ['./page-hero.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PageHeroComponent {
  @Input() eyebrow = '';
  @Input() title = '';
  @Input() highlight = '';
  @Input() subtitle = '';
}
