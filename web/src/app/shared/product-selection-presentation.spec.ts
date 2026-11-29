import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { SettingDetail } from '../pages/setting-detail/setting-detail';
import { DiamondDetail } from '../pages/diamond-detail/diamond-detail';
import { JewelryCatalog } from '../pages/jewelry-catalog/jewelry-catalog';
import { SettingSelectionService, SelectedSetting } from './setting-selection.service';
import { ProductSelectionService } from './product-selection.service';
import { RingSettingsApiService } from './ring-settings-api.service';
import { JewelrySalesService } from './jewelry-sales.service';
import { LanguageService } from './i18n/language.service';

describe('Consistent product selection presentation', () => {
  it('opens every main diamond specification guide using the existing hint dialog and image assets',async()=>{
    const harness=await RouterTestingHarness.create('/jewelry/diamond-detail');
    await harness.fixture.whenStable();harness.detectChanges();
    const root=harness.routeNativeElement!;
    const hints=Array.from(root.querySelectorAll('app-product-selection-details app-hint-button'));
    expect(hints.length).toBe(6);
    for(const hint of hints){
      hint.querySelector<HTMLButtonElement>('button')!.click();
      const dialog=hint.querySelector<HTMLDialogElement>('dialog')!;
      expect(dialog.open).toBeTrue();
      expect(dialog.querySelector('.tr-hint-body')?.textContent?.trim()).toBeTruthy();
      for(const image of Array.from(dialog.querySelectorAll('img'))) expect(image.getAttribute('src')).toMatch(/^\/assets\/img\/hint\/.+\.jpg$/);
      hint.querySelector<HTMLButtonElement>('.tr-hint-close')!.click();
    }
  });
  beforeEach(() => {
    const setting: SelectedSetting = { settingId:'setting',settingType:'Solitaire',name:'Solitaire Setting',shape:'Round',material:'18k',color:'yellow',price:'12000',images:{},ringSize:'54' };
    TestBed.configureTestingModule({providers:[
      provideRouter([
        {path:'jewelry/setting-detail',component:SettingDetail},
        {path:'jewelry/diamond-detail',component:DiamondDetail},
        {path:'jewelry/design/:id',component:JewelryCatalog},
      ]),
      {provide:SettingSelectionService,useValue:{getSelectedSetting:()=>setting}},
      {provide:ProductSelectionService,useValue:{getSelectedProduct:()=>({name:'Round diamond',price:20000,fullData:{carat:1,shape:'Round',price:20000,color:'D',clarity:'VS1'}})}},
      {provide:RingSettingsApiService,useValue:{getAllSettings:async()=>[]}},
      {provide:JewelrySalesService,useValue:{products:async()=>[{id:'earrings',name:'Diamond Earrings',category:'Earrings',price:10000,shape:'Round',source:'Shopify',shopifyHandle:'earrings',images:[],descriptionHtml:'<p>Diamond earrings details.</p>',variants:[{id:'variant',material:'18k',color:'white',amount:10000,currency:'THB',available:true}]}],variants:async()=>[]}},
    ]});
  });

  for (const language of ['en','th'] as const) {
    it(`shows consistent headings, prices and navigation with details only where needed on every detail page in ${language}`,async()=>{
      const harness=await RouterTestingHarness.create();
      TestBed.inject(LanguageService).setLanguage(language);
      for (const path of ['/jewelry/setting-detail','/jewelry/diamond-detail','/jewelry/design/earrings']) {
        await harness.navigateByUrl(path);
        await harness.fixture.whenStable();harness.detectChanges();
        const root=harness.routeNativeElement!;
        const info=root.querySelector('.jewel-information')!;
        const intro=info.querySelector('.jewel-intro')!;
        const details=info.querySelector('.jewel-details')!;
        expect(intro.querySelector('.jewel-kicker')?.textContent).toBe('YANIGA · FINE JEWELRY');
        expect(intro.querySelector('h1')?.textContent?.trim()).toBeTruthy();
        expect(getComputedStyle(intro.querySelector('h1')!).fontFamily).toContain('Bellefair');
        expect(intro.querySelector('.jewel-price')?.textContent).toMatch(/\d/);
        const options=info.querySelector('.jewel-options');
        if(path.includes('setting-detail')) {
          expect(details).toBeNull();
          expect(options).not.toBeNull();
          expect(intro.compareDocumentPosition(options!)&Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
        } else {
          expect(intro.compareDocumentPosition(details)&Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
          expect(details.querySelector('h2')?.textContent).toBe(language==='th'?'รายละเอียดสินค้า':'The finer details');
          expect(details.tagName).toBe('SECTION');
          if(options) expect(details.compareDocumentPosition(options)&Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
        }
        expect(info.querySelector('.jewel-primary')).not.toBeNull();
        expect(info.querySelector('a.jewel-back')).not.toBeNull();
        expect(!!info.querySelector('app-ring-size-selector')).toBe(path.includes('setting-detail'));
      }
    });
  }
});
