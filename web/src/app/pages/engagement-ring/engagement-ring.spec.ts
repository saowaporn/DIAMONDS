import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { EngagementRing } from './engagement-ring';
import { DiamondApiService } from '../../shared/diamond-api.service';
import { SettingSelectionService } from '../../shared/setting-selection.service';
import { ProductSelectionService } from '../../shared/product-selection.service';
import { VendorLibsService } from '../../shared/vendor-libs.service';

describe('Choosing a diamond for an empty setting', () => {
  it('sorts the entire filtered result, including later server pages, in both price directions', async () => {
    api.fetchDiamondsByShape.and.callFake(async (_shape, _filters, options) => {
      const page = options?.page || 1;
      return { ...response([{ ...diamond, id: page === 1 ? 'expensive' : 'cheap', price: page === 1 ? 100000 : 5000 }]), total: 2, page, totalPages: 2, hasNextPage: page === 1, hasPrevPage: page > 1 };
    });
    const harness = await RouterTestingHarness.create();
    const page = await harness.navigateByUrl('/jewelry/diamond-selection', EngagementRing);
    await harness.fixture.whenStable(); harness.detectChanges();
    const prices = () => Array.from(harness.routeNativeElement!.querySelectorAll('.product-price span'), element => Number(element.textContent!.replace(/[^0-9.]/g, '')));
    page.setSortBy('price-asc');
    await harness.fixture.whenStable(); harness.detectChanges();
    expect(prices()).toEqual([5000,100000]);
    page.setSortBy('price-desc');
    await harness.fixture.whenStable(); harness.detectChanges();
    expect(prices()).toEqual([100000,5000]);
    expect(api.fetchDiamondsByShape.calls.mostRecent().args[1].origin).toBe('NATURAL');
    page.clearFilters();
    expect(page.sortBy()).toBe('featured');
  });
  it('filters origin on both diamond pages, preserves the price and keeps the selected origin when clearing filters', async () => {
    api.fetchDiamondsByShape.and.resolveTo(response([diamond]));
    const harness = await RouterTestingHarness.create();
    for (const route of ['/diamonds', '/jewelry/diamond-selection']) {
      const page = await harness.navigateByUrl(route, EngagementRing);
      await harness.fixture.whenStable(); harness.detectChanges();
      expect(harness.routeNativeElement!.querySelectorAll('.diamond-origin-tabs button').length).toBe(2);
      page.setPriceRange({ min: 10000, max: 50000 });
      harness.routeNativeElement!.querySelectorAll<HTMLButtonElement>('.diamond-origin-tabs button')[1].click();
      await new Promise(resolve => setTimeout(resolve, 300));
      await harness.fixture.whenStable(); harness.detectChanges();
      expect(api.fetchDiamondsByShape.calls.mostRecent().args[1].origin).toBe('LAB_GROWN');
      expect(api.fetchDiamondsByShape.calls.mostRecent().args[1].price).toEqual({ min: 10000, max: 50000 });
      harness.routeNativeElement!.querySelectorAll<HTMLButtonElement>('.diamond-origin-tabs button')[0].click();
      await new Promise(resolve => setTimeout(resolve, 300));
      await harness.fixture.whenStable(); harness.detectChanges();
      expect(api.fetchDiamondsByShape.calls.mostRecent().args[1].origin).toBe('NATURAL');
      page.clearFilters();
      await harness.fixture.whenStable(); harness.detectChanges();
      expect(page.diamondOrigin()).toBe('NATURAL');
      expect(api.fetchDiamondsByShape.calls.mostRecent().args[1].origin).toBe('NATURAL');
    }
  });
  it('clears every range and requests all diamonds compatible with the selected setting',async()=>{
    api.fetchDiamondsByShape.and.resolveTo(response([diamond]));
    const harness=await RouterTestingHarness.create();
    const page=await harness.navigateByUrl('/jewelry/diamond-selection',EngagementRing);
    await harness.fixture.whenStable();harness.detectChanges();
    page.setPriceRange({min:10000,max:20000});
    page.clearFilters();await harness.fixture.whenStable();harness.detectChanges();
    const last=api.fetchDiamondsByShape.calls.mostRecent().args;
    expect(last[0]).toBe('ROUND');expect(last[1]).toEqual({origin:'NATURAL'});
    expect(page.priceRange()).toEqual({min:0,max:2000000});
    expect(harness.routeNativeElement!.querySelector<HTMLInputElement>('#carat_min')!.value).toBe('0.00');
    expect(page.diamondStatus()).toBe('ready');
  });
  let api: jasmine.SpyObj<DiamondApiService>;
  const diamond={id:'diamond',carat:1,shape:'ROUND',price:20000,color:'D',clarity:'VS1',cut:'EX'};
  const response=(data: typeof diamond[])=>({status:'success',data,total:data.length,count:data.length,page:1,limit:50,totalPages:1,hasNextPage:false,hasPrevPage:false});
  beforeEach(()=>{
    api=jasmine.createSpyObj('DiamondApiService',['fetchDiamondsByShape']);
    TestBed.configureTestingModule({providers:[
      provideRouter([{path:'jewelry/diamond-selection',component:EngagementRing,data:{shapeLocked:true}},{path:'diamonds',component:EngagementRing}]),
      {provide:DiamondApiService,useValue:api},
      {provide:SettingSelectionService,useValue:{getSelectedSetting:()=>({name:'Solitaire',shape:'round',price:'5900'})}},
      {provide:ProductSelectionService,useValue:{getSelectedProduct:()=>null}},
      {provide:VendorLibsService,useValue:{isBrowser:true}},
    ]});
  });
  it('combines multiple shapes and certificates, toggles individual choices and clears them all',async()=>{
    api.fetchDiamondsByShape.and.resolveTo(response([diamond]));
    const harness=await RouterTestingHarness.create();
    const page=await harness.navigateByUrl('/diamonds',EngagementRing);
    await harness.fixture.whenStable();harness.detectChanges();api.fetchDiamondsByShape.calls.reset();
    const root=harness.routeNativeElement!;
    const click=(selector:string)=>root.querySelector<HTMLButtonElement>(selector)!.click();
    click('[data-shape="Round"]');click('[data-shape="Oval"]');
    click('.cert-btn[data-value="GIA"]');click('.cert-btn[data-value="IGI"]');
    await harness.fixture.whenStable();harness.detectChanges();
    expect(root.querySelectorAll('#shape_filter .active').length).toBe(2);
    expect(root.querySelectorAll('.cert-btn.active').length).toBe(2);
    expect(api.fetchDiamondsByShape.calls.allArgs().map(args=>args[0]).sort()).toEqual(['OVAL','ROUND']);
    expect(api.fetchDiamondsByShape.calls.mostRecent().args[1].certificate).toEqual({values:['GIA','IGI']});
    api.fetchDiamondsByShape.calls.reset();click('[data-shape="Round"]');
    await harness.fixture.whenStable();harness.detectChanges();
    expect(api.fetchDiamondsByShape.calls.mostRecent().args[0]).toBe('OVAL');
    page.clearFilters();await harness.fixture.whenStable();harness.detectChanges();
    expect(root.querySelectorAll('.cert-btn[aria-pressed="true"]').length).toBe(1);
    expect(root.querySelector('.cert-btn.active')?.getAttribute('data-value')).toBe('ANY');
    expect(api.fetchDiamondsByShape.calls.mostRecent().args[1]).toEqual({origin:'NATURAL'});
  });
  it('loads the setting shape using only carat and price, with no previously chosen diamond',async()=>{
    api.fetchDiamondsByShape.and.resolveTo(response([diamond]));
    const harness=await RouterTestingHarness.create();
    const page=await harness.navigateByUrl('/jewelry/diamond-selection',EngagementRing);
    await harness.fixture.whenStable();harness.detectChanges();
    expect(api.fetchDiamondsByShape.calls.first().args[0]).toBe('ROUND');
    expect(api.fetchDiamondsByShape.calls.first().args[1]).toEqual({origin:'NATURAL',carat:{min:0,max:12},price:{min:0,max:2000000}});
    expect(page.diamondStatus()).toBe('ready');
    expect(harness.routeNativeElement?.querySelectorAll('.product-item').length).toBe(1);
    expect(harness.routeNativeElement?.querySelector('.isotope-container')).toBeNull();
  });
  it('keeps a visible empty result panel in normal document flow',async()=>{
    api.fetchDiamondsByShape.and.resolveTo(response([]));
    const harness=await RouterTestingHarness.create();
    const page=await harness.navigateByUrl('/jewelry/diamond-selection',EngagementRing);
    await harness.fixture.whenStable();harness.detectChanges();
    const state=harness.routeNativeElement?.querySelector<HTMLElement>('.diamond-results-state')!;
    expect(page.diamondStatus()).toBe('empty');
    expect(state.getBoundingClientRect().height).toBeGreaterThanOrEqual(160);
    expect(state.querySelector('a')?.getAttribute('href')).toBe('/jewelry/engagement-ring');
    expect(state.getAttribute('role')).toBe('status');
  });
  it('shows a request failure separately from an empty catalog and retries successfully',async()=>{
    spyOn(console,'error');
    api.fetchDiamondsByShape.and.rejectWith(new Error('Network unavailable'));
    const harness=await RouterTestingHarness.create();
    const page=await harness.navigateByUrl('/jewelry/diamond-selection',EngagementRing);
    await harness.fixture.whenStable();harness.detectChanges();
    expect(page.diamondStatus()).toBe('error');
    api.fetchDiamondsByShape.and.resolveTo(response([diamond]));
    harness.routeNativeElement?.querySelector<HTMLButtonElement>('.diamond-results-state button')!.click();
    await harness.fixture.whenStable();harness.detectChanges();
    expect(page.diamondStatus()).toBe('ready');
    expect(harness.routeNativeElement?.querySelector('.diamond-results-state')).toBeNull();
    expect(harness.routeNativeElement?.querySelectorAll('.product-item').length).toBe(1);
  });
});
