import { Component, inject, input } from '@angular/core';
import { LanguageService } from './i18n/language.service';

@Component({
  selector: 'app-product-selection-heading',
  standalone: true,
  styles: ':host { display:block; }',
  template: `
    <header class="jewel-intro">
      <p class="jewel-kicker">YANIGA · FINE JEWELRY</p>
      <h1>{{ name() }}</h1>
      <p class="jewel-price" aria-live="polite">{{ price() }}</p>
    </header>
  `,
})
export class ProductSelectionHeading {
  readonly name = input.required<string>();
  readonly price = input.required<string>();
}

@Component({
  selector: 'app-product-selection-details',
  standalone: true,
  styles: ':host { display:block; }',
  template: `
    <section class="tr-card jewel-details">
      <h2 class="jewel-details-title">{{ language.language() === 'th' ? 'รายละเอียดสินค้า' : 'The finer details' }}</h2>
      <div class="jewel-description"><ng-content /></div>
    </section>
  `,
})
export class ProductSelectionDetails {
  readonly language = inject(LanguageService);
}
