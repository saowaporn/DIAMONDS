import { Component, input, inject } from '@angular/core';
import { TranslatePipe } from './i18n/translate.pipe';
import { LanguageService } from './i18n/language.service';
@Component({ selector: 'app-jewelry-flow-header', standalone: true, imports: [TranslatePipe], template: `
  <div class="tr-theme jewelry-flow"><div class="tr-container" style="padding-top:32px;">

    <div class="tr-flow-header">
      <div class="tr-flow-header-label">{{ language.language() === 'th' ? 'เลือกเครื่องประดับของคุณ' : 'Create Your Jewelry' }}</div>
      <div class="tr-flow-step" [class.active]="step() === 1"><div class="tr-flow-step-title"><span class="tr-flow-step-number">1</span>{{ language.language() === 'th' ? 'เลือกแบบที่เป็นคุณ' : 'Personalize Your Piece' }}</div><div class="tr-flow-step-meta">{{ language.language() === 'th' ? 'สี วัสดุ และรายละเอียด' : 'Color, material & details' }}</div></div>
      <i class="bi bi-chevron-right tr-flow-chevron"></i>
      <div class="tr-flow-step" [class.active]="step() === 2"><div class="tr-flow-step-title"><span class="tr-flow-step-number">2</span>{{ 'Order Summary' | translate }}</div><div class="tr-flow-step-meta">{{ language.language() === 'th' ? 'ตรวจสอบก่อนชำระเงิน' : 'Review before payment' }}</div></div>
      <i class="bi bi-gem tr-flow-icon"></i>
    </div>
  </div></div>
` })
export class JewelryFlowHeader {
    readonly language = inject(LanguageService);
    readonly step = input(1);
    readonly name = input('');
}
