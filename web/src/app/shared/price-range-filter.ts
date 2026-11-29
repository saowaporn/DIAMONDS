import { Component, computed, input, output } from '@angular/core';
import { TranslatePipe } from './i18n/translate.pipe';

@Component({
  selector:'app-price-range-filter', standalone:true, imports:[TranslatePipe],
  styles:`:host { display:block; min-width:0; }
    .price-range-controls { display:flex; flex-direction:column; justify-content:center; gap:6px; box-sizing:border-box; height:160px; background:var(--ui-control,#faf8f3); box-shadow:none; padding:16px; border:1px solid var(--boutique-line,#d8cfc1); border-radius:5px; }
    .price-range-controls .range-slider { margin:8px 0 12px; }
    .price-range-heading { font-family:var(--default-font); font-size:15px; font-weight:600; color:#3e1020; margin-bottom:8px; }`,
  template:`
    @if(externalHeading()) { <div class="tr-filter-title price-range-heading">{{ 'Price' | translate }}</div> }
    <div class="filter-card shared-price-filter" [class.price-range-controls]="externalHeading()">
      @if(!externalHeading()) { <div class="filter-card__header"><span>{{ 'Price' | translate }}</span></div> }
      <div class="range-slider">
        <div class="range-slider__track"><div class="range-slider__fill" [style.left.%]="minimum()/limit()*100" [style.width.%]="(maximum()-minimum())/limit()*100"></div></div>
        <div class="range-slider__inputs">
          <input type="range" min="0" [max]="limit()" step="1" [value]="minimum()" [attr.aria-label]="'Minimum price' | translate" (input)="change('min',$any($event.target).value)">
          <input type="range" min="0" [max]="limit()" step="1" [value]="maximum()" [attr.aria-label]="'Maximum price' | translate" (input)="change('max',$any($event.target).value)">
        </div>
      </div>
      <div class="minmax-row mb-0">
        <div class="minmax-field"><label [for]="prefix()+'-min'">{{ 'From' | translate }}</label><div class="input-currency-wrapper"><span class="input-currency-prefix">{{ 'THB' | translate }}</span><input [id]="prefix()+'-min'" type="number" min="0" [max]="maximum()" inputmode="numeric" [value]="minimum()" (change)="change('min',$any($event.target).value)"></div></div>
        <div class="minmax-separator" aria-hidden="true">—</div>
        <div class="minmax-field"><label [for]="prefix()+'-max'">{{ 'To' | translate }}</label><div class="input-currency-wrapper"><span class="input-currency-prefix">{{ 'THB' | translate }}</span><input [id]="prefix()+'-max'" type="number" [min]="minimum()" [max]="limit()" inputmode="numeric" [value]="maximum()" (change)="change('max',$any($event.target).value)"></div></div>
      </div>
    </div>`,
})
export class PriceRangeFilter {
  readonly externalHeading=input(false);
  readonly min=input<number|null>(null);
  readonly max=input<number|null>(null);
  readonly limit=input(2000000);
  readonly prefix=input('price');
  readonly minimum=computed(()=>Math.max(0,Math.min(this.min()??0,this.limit())));
  readonly maximum=computed(()=>Math.max(this.minimum(),Math.min(this.max()??this.limit(),this.limit())));
  readonly rangeChange=output<{min:number;max:number}>();
  change(bound:'min'|'max',value:string):void {
    const amount=Number(value);
    if(!Number.isFinite(amount))return;
    const clamped=Math.max(0,Math.min(amount,this.limit()));
    this.rangeChange.emit(bound==='min'?{min:Math.min(clamped,this.maximum()),max:this.maximum()}:{min:this.minimum(),max:Math.max(clamped,this.minimum())});
  }
}
