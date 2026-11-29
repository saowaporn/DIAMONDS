import { TestBed } from '@angular/core/testing';
import { DiamondHint } from './diamond-hint';
import { LanguageService } from './i18n/language.service';

describe('Supplier diamond specification guides',()=>{
  for(const language of ['en','th'] as const){
    for(const [topic,codes] of [
      ['Bit',['BT0','BT1','NV']],['Bc',['BC0','BC1','NV']],
      ['Wt',['WT0','WT1','NV']],['Wc',['WC0','WC1','NV']],
      ['Milky',['M0 / M1 / M2 / M3']],['Comment',['Cloud','Pinpoint','Cloud / Pinpoint']],
    ] as const){
      it(`explains ${topic} codes in ${language} inside the existing dialog`,()=>{
        TestBed.inject(LanguageService).setLanguage(language);
        const fixture=TestBed.createComponent(DiamondHint);
        fixture.componentRef.setInput('topic',topic);fixture.detectChanges();
        const root:HTMLElement=fixture.nativeElement;
        document.body.appendChild(root);
        root.querySelector<HTMLButtonElement>('.tr-hint-btn')!.click();
        const dialog=root.querySelector<HTMLDialogElement>('dialog')!;
        expect(dialog.open).toBeTrue();
        const labels=Array.from(dialog.querySelectorAll('dt'),x=>x.textContent?.trim());
        const expectedLabels = language === 'th' && topic === 'Comment'
          ? ['กลุ่มมลทินลักษณะเมฆ (Cloud)', 'มลทินจุดเล็ก (Pinpoint)', 'กลุ่มมลทินเมฆ / มลทินจุดเล็ก']
          : codes;
        for(const label of expectedLabels)expect(labels).toContain(label);
        expect(dialog.textContent).not.toContain('This is a supplier-provided specification.');
        expect(dialog.querySelector('a')).toBeNull();
        expect(dialog.textContent).not.toMatch(/supplier|seller|Rapaport|ผู้ขาย|แหล่งอ้างอิง/i);
        const body=dialog.querySelector('.tr-hint-body')?.textContent??'';
        if(language==='th')expect(body).toMatch(/[ก-๙]/);
        root.querySelector<HTMLButtonElement>('.tr-hint-close')!.click();
        root.remove();fixture.destroy();
      });
    }
  }
});
