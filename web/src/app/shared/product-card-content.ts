import { Component, input } from '@angular/core';

@Component({selector:'app-product-card-content',standalone:true,template:`
  <div class="tr-card-image tr-card-image-hover-swap">
    <img [src]="preview()" [alt]="name()" loading="lazy" decoding="async">
    <img class="tr-card-image-hover" [src]="hover() || preview()" [alt]="name()" loading="lazy" decoding="async">
  </div>
  <div class="tr-card-body">
    <div class="tr-card-title">{{ name() }}</div>
    <div class="tr-card-meta-row"><div class="tr-card-meta">{{ meta() }}</div>
      <div class="tr-swatch-dots">@for (key of colors(); track key) { <span class="tr-swatch-dot" [class]="'tr-swatch-' + key"></span> }</div>
    </div>
    <div class="tr-card-price">{{ price() }}</div>
  </div>
`})
export class ProductCardContent {
  readonly preview=input.required<string>();
  readonly hover=input('');
  readonly name=input.required<string>();
  readonly meta=input.required<string>();
  readonly price=input.required<string>();
  readonly colors=input<string[]>([]);
}
