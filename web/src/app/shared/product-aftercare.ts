import { Component } from '@angular/core';
import { TranslatePipe } from './i18n/translate.pipe';
import { TRUST_BADGES } from './trust-badges';
@Component({selector:'app-product-aftercare',standalone:true,imports:[TranslatePipe],
 styles:':host{display:block;margin-top:24px}.aftercare-badges{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;text-align:center}.aftercare-badges i{color:var(--tr-secondary);font-size:18px}.aftercare-badges span{display:block;font-size:11px;color:var(--tr-on-surface-variant);margin-top:4px}.jewel-checkout-note{justify-content:center;text-align:center;margin:20px 0 24px}',
 template:`<div class="aftercare-badges">@for(badge of badges;track badge.label){<div><i class="bi {{badge.icon}}" aria-hidden="true"></i><span>{{badge.label|translate}}</span></div>}</div><p class="jewel-checkout-note"><i class="bi bi-shield-check" aria-hidden="true"></i>{{'Prices and availability are confirmed again at secure checkout.'|translate}}</p>`})
export class ProductAftercare {readonly badges=TRUST_BADGES;}
