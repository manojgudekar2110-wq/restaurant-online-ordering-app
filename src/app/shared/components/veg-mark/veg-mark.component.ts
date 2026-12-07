import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

/** Indian food-labelling mark: green square for vegetarian, red for non-vegetarian. */
@Component({
  selector: 'app-veg-mark',
  standalone: true,
  template: `<span class="veg-mark" [class.veg-mark--nonveg]="!isVeg" role="img"
    [attr.aria-label]="isVeg ? 'Vegetarian' : 'Non-vegetarian'" [title]="isVeg ? 'Vegetarian' : 'Non-vegetarian'"></span>`,
  styles: [`
    :host { display: inline-flex; }
    .veg-mark {
      position: relative; display: inline-block; width: 16px; height: 16px;
      border: 1.5px solid var(--cb-green); border-radius: 3px; background: #fff;
    }
    .veg-mark::after {
      content: ''; position: absolute; inset: 3px; border-radius: 50%; background: var(--cb-green);
    }
    .veg-mark--nonveg { border-color: var(--cb-red); }
    .veg-mark--nonveg::after { background: var(--cb-red); }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VegMarkComponent {
  @Input() isVeg = true;
}
