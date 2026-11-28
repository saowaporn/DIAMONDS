import { Component, output } from '@angular/core';
import { TranslatePipe } from './i18n/translate.pipe';

@Component({selector:'app-clear-filters',standalone:true,imports:[TranslatePipe],styles:`
  :host { display:inline-flex; margin-left:auto; flex-shrink:0; }
  button { display:inline-flex; align-items:center; min-height:24px; padding:0; border:0; background:transparent; color:#71685d; font:inherit; font-size:12px; font-weight:400; line-height:1.5; white-space:nowrap; cursor:pointer; }
  button:hover { color:#92713c; text-decoration:underline; text-underline-offset:3px; }
  button:focus-visible { outline:2px solid #b79a64; outline-offset:3px; }
`,template:`<button type="button" (click)="cleared.emit()">{{ 'Clear filters' | translate }}</button>`})
export class ClearFilters { readonly cleared=output<void>(); }
