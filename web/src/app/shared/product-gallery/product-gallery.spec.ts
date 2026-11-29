import { TestBed } from '@angular/core/testing';
import { ProductGallery } from './product-gallery';
import { RingSizeSelector, RING_SIZES } from '../ring-size-selector/ring-size-selector';
import { jewelryGallery, jewelryImages } from '../jewelry-order';
import { JewelryProduct } from '../content/content-models';

describe('Shared Engagement gallery behavior', () => {
  const images = [
    {key:'front',label:'Front',src:'/front.webp'},
    {key:'side',label:'Side',src:'/side.webp'},
    {key:'top1',label:'Top 1',src:'/top.webp'},
  ];
  function gallery() {
    const fixture=TestBed.createComponent(ProductGallery);
    fixture.componentRef.setInput('images',images);
    fixture.componentRef.setInput('name','Test setting');
    fixture.componentRef.setInput('productId','setting');
    fixture.detectChanges();
    return fixture;
  }
  it('starts at Front, selects thumbnails and wraps previous/next in the same angle order',()=>{
    const fixture=gallery();const page=fixture.componentInstance;
    expect(page.active()?.key).toBe('front');
    page.step(-1);expect(page.active()?.key).toBe('top1');
    page.step(1);expect(page.active()?.key).toBe('front');
    const thumbnails=fixture.nativeElement.querySelectorAll('.tr-thumb') as NodeListOf<HTMLButtonElement>;
    thumbnails[1].click();fixture.detectChanges();
    expect(page.active()?.src).toBe('/side.webp');
    expect(thumbnails[1].classList.contains('active')).toBeTrue();
  });
  it('swipes both directions, ignores vertical scroll, short taps and cancelled gestures',()=>{
    const fixture=gallery();const hero=fixture.nativeElement.querySelector('.tr-zoom') as HTMLElement;
    const event=(type:string,x:number,y:number)=>hero.dispatchEvent(new PointerEvent(type,{pointerType:'touch',pointerId:1,isPrimary:true,clientX:x,clientY:y,bubbles:true}));
    event('pointerdown',260,150);event('pointerup',100,155);fixture.detectChanges();
    expect(fixture.componentInstance.active()?.key).toBe('side');
    event('pointerdown',100,150);event('pointerup',260,150);fixture.detectChanges();
    expect(fixture.componentInstance.active()?.key).toBe('front');
    event('pointerdown',200,150);event('pointerup',180,330);
    event('pointerdown',200,150);event('pointerup',185,150);
    event('pointerdown',260,150);event('pointercancel',200,150);event('pointerup',80,150);
    expect(fixture.componentInstance.active()?.key).toBe('front');
  });
  it('follows the cursor, disables zoom within the 56px arrow zones and resets on mouse leave',()=>{
    const fixture=gallery();const page=fixture.componentInstance;
    const hero=fixture.nativeElement.querySelector('.tr-zoom') as HTMLElement;
    spyOn(hero,'getBoundingClientRect').and.returnValue({left:0,top:0,width:400,height:400} as DOMRect);
    hero.dispatchEvent(new MouseEvent('mousemove',{clientX:240,clientY:120}));fixture.detectChanges();
    expect(page.isZooming()).toBeTrue();expect(page.zoomOrigin()).toBe('60% 30%');
    expect(hero.querySelector('img')?.classList.contains('tr-zoom-img--active')).toBeTrue();
    hero.dispatchEvent(new MouseEvent('mousemove',{clientX:30,clientY:120}));fixture.detectChanges();
    expect(page.isZooming()).toBeFalse();
    hero.dispatchEvent(new MouseEvent('mouseleave'));fixture.detectChanges();
    expect(page.zoomOrigin()).toBe('50% 50%');
  });
  it('keeps the selected angle on a color change and resets for a different design',()=>{
    const fixture=gallery();const page=fixture.componentInstance;
    page.select('top1');
    fixture.componentRef.setInput('images',images.map(i=>({...i,src:'/rose'+i.src})));fixture.detectChanges();
    expect(page.active()?.src).toBe('/rose/top.webp');
    fixture.componentRef.setInput('productId','other-setting');fixture.detectChanges();
    expect(page.active()?.key).toBe('front');
  });
});

describe('Shared Engagement ring-size control',()=>{
  it('uses sizes 44–59, opens the measurement dialog, and highlights the selected circumference',()=>{
    const fixture=TestBed.createComponent(RingSizeSelector);
    fixture.componentRef.setInput('ringSize','54');fixture.detectChanges();
    expect(RING_SIZES).toEqual(Array.from({length:16},(_,i)=>String(44+i)));
    const dialog=fixture.nativeElement.querySelector('dialog') as HTMLDialogElement;
    (fixture.nativeElement.querySelector('.tr-hint-btn') as HTMLButtonElement).click();
    expect(dialog.open).toBeTrue();
    expect(dialog.querySelector('tr.active')?.textContent).toContain('5.4');
    (dialog.querySelector('.tr-hint-close') as HTMLButtonElement).click();
    expect(dialog.open).toBeFalse();
    const selected=jasmine.createSpy('selected');fixture.componentInstance.selected.subscribe(selected);
    const sizes=fixture.nativeElement.querySelectorAll('.tr-chip') as NodeListOf<HTMLButtonElement>;
    sizes[15].click();expect(selected).toHaveBeenCalledWith('59');
  });
});

describe('Jewelry image-angle mapping',()=>{
  const product:JewelryProduct={id:'ring',name:'Ring',category:'Wedding Rings - Man',price:100,shape:'Round',source:'test',images:[
    {name:'Top_White.webp',color:'white',src:'/white-top.webp'},
    {name:'Front_Gold.webp',color:'',src:'/gold-front.webp'},
    {name:'Front_White.webp',color:'white',src:'/white-front.webp'},
  ]};
  it('uses named angles rather than alphabetical order and never mixes an untagged gold image into white',()=>{
    expect(jewelryImages(product,'white').map(i=>i.src)).toEqual(['/white-top.webp','/white-front.webp']);
    expect(jewelryGallery(product,'white').map(i=>i.key)).toEqual(['front','top1']);
    expect(jewelryGallery(product,'white')[0].src).toBe('/white-front.webp');
    expect(jewelryGallery(product,'platinum')[0].src).toBe('/white-front.webp');
  });
});
