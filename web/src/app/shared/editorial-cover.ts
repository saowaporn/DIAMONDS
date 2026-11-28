import { Component, input } from '@angular/core';

/** The same cover markup is used by route pages, collections, FAQ and articles. */
@Component({
  selector: '[appEditorialCover]',
  standalone: true,
  host: { class: 'editorial-masthead' },
  template: `
    <div class="editorial-masthead-copy">
      <span class="editorial-kicker">YANIGA · {{ kicker() }}</span>
      <h1 [attr.id]="titleId() || null">{{ title() }}</h1>
      <p>{{ description() }}</p>
    </div>
    <img class="editorial-masthead-photo" [class.ring-cover-photo]="ring()" [src]="image()" [style.object-position]="position()" alt="" width="1536" height="1024" fetchpriority="high">
  `,
})
export class EditorialCover {
  readonly kicker = input.required<string>();
  readonly title = input.required<string>();
  readonly description = input.required<string>();
  readonly image = input.required<string>();
  readonly position = input('center 55%');
  readonly ring = input(false);
  readonly titleId = input('');
}
