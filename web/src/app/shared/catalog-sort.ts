import { Component, ElementRef, inject, input, output, viewChild } from '@angular/core';
import { TranslatePipe } from './i18n/translate.pipe';

@Component({
  selector: 'app-catalog-sort', standalone: true, imports: [TranslatePipe],
  host: { '(document:pointerdown)': 'closeOutside($event)', '(keydown.escape)': 'close(true)' },
  template: `
    <details #menu>
      <summary #trigger>{{ label() | translate }} <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></summary>
      <div class="sort-options" [attr.aria-label]="'Sort By: Featured' | translate">
        @for (option of options; track option.value) {
          <button type="button" [attr.aria-pressed]="value() === option.value" (click)="choose(option.value)">
            <span>{{ option.label | translate }}</span><span aria-hidden="true">{{ value() === option.value ? '✓' : '' }}</span>
          </button>
        }
      </div>
    </details>
  `,
  styles: `
    :host { display:block; position:relative; z-index:10; font:inherit; }
    details { position:relative; }
    summary { display:flex; align-items:center; justify-content:space-between; gap:24px; list-style:none; cursor:pointer; min-height:44px; padding:10px 0; color:var(--boutique-red); font-size:13px; }
    summary::-webkit-details-marker { display:none; }
    summary:focus { outline:none; box-shadow:none; }
    summary:focus-visible { text-decoration:underline; text-underline-offset:6px; text-decoration-color:var(--gold-color); }
    details[open] summary svg { transform:rotate(180deg); }
    .sort-options { position:absolute; top:100%; right:0; width:max-content; min-width:240px; max-width:calc(100vw - 40px); padding:8px; background:var(--ui-control,var(--boutique-cream,#f5f1e8)); border:1px solid var(--boutique-line); box-shadow:0 12px 24px rgb(36 8 14 / 12%); }
    button { width:100%; display:flex; justify-content:space-between; gap:20px; border:0; background:transparent; color:var(--boutique-ink); font:inherit; font-size:13px; line-height:1.6; padding:12px; min-height:44px; text-align:start; cursor:pointer; }
    button:hover, button:focus-visible { outline:none; background:var(--ui-hover,#eae2d6); color:var(--boutique-red); }
    button[aria-pressed=true] { background:var(--boutique-red); color:#ead5a3; }
    @media(max-width:575px) { summary { font-size:12px; gap:12px; } }
  `,
})
export class CatalogSort {
  readonly value = input('featured');
  readonly valueChange = output<string>();
  readonly options = [{ value: 'featured', label: 'Sort By: Featured' }, { value: 'price-asc', label: 'Price: Low to High' }, { value: 'price-desc', label: 'Price: High to Low' }];
  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly menu = viewChild.required<ElementRef<HTMLDetailsElement>>('menu');
  private readonly trigger = viewChild.required<ElementRef<HTMLElement>>('trigger');
  label(): string { return this.options.find(option => option.value === this.value())?.label ?? this.options[0].label; }
  choose(value: string): void { this.valueChange.emit(value); this.close(true); }
  close(focus = false): void { this.menu().nativeElement.open = false; if (focus) this.trigger().nativeElement.focus(); }
  closeOutside(event: PointerEvent): void { if (!this.host.nativeElement.contains(event.target as Node)) this.close(); }
}
