import { TestBed } from '@angular/core/testing';
import { CartService } from './cart.service';
import { SavedRingItem } from './saved-ring-item';
import { Cart } from '../pages/cart/cart';
import { provideRouter } from '@angular/router';

describe('Cart quantities',()=>{
  const item:SavedRingItem={id:'legacy',addedAt:1,settingName:'Ring',settingImage:'',settingMaterialLabel:'Silver',settingColorLabel:'White',settingPrice:100,diamondTitle:'',diamondImage:'',diamondPrice:0,totalPrice:100};
  beforeEach(()=>localStorage.setItem('cartItems',JSON.stringify([item])));
  afterEach(()=>localStorage.removeItem('cartItems'));
  it('submits the quantity shown in the cart without performing an actual checkout',async()=>{
    TestBed.configureTestingModule({providers:[provideRouter([])]});
    const fixture=TestBed.createComponent(Cart);fixture.detectChanges();
    const cart=TestBed.inject(CartService);
    const increase=fixture.nativeElement.querySelector('.cart-quantity button:last-child');
    increase.click();increase.click();fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.cart-quantity output').textContent.trim()).toBe('3');
    expect(fixture.nativeElement.querySelector('.tr-card-price').textContent).toContain('100');
    expect(fixture.nativeElement.querySelector('.tr-total').textContent).toContain('300');
    const request=spyOn(window,'fetch').and.resolveTo(new Response('{}',{status:409}));
    await fixture.componentInstance.submit();
    const payload=JSON.parse(String(request.calls.mostRecent().args[1]?.body));
    expect(payload.items[0].quantity).toBe(3);
  });
  it('defaults saved bags to one, updates totals and persists quantity',()=>{
    const cart=TestBed.inject(CartService);
    expect(cart.count()).toBe(1);expect(cart.subtotal()).toBe(100);
    cart.setQuantity('legacy',3);
    expect(cart.count()).toBe(3);expect(cart.subtotal()).toBe(300);
    expect(cart.items()[0].totalPrice).toBe(100);
    expect(JSON.parse(localStorage.getItem('cartItems')!)[0].quantity).toBe(3);
    cart.update('legacy',{...item,totalPrice:200});
    expect(cart.subtotal()).toBe(600);
    cart.setQuantity('legacy',0);expect(cart.count()).toBe(1);
    cart.setQuantity('legacy',100);expect(cart.count()).toBe(99);
    cart.setQuantity('legacy',NaN);expect(cart.count()).toBe(99);
    cart.remove('legacy');expect(cart.subtotal()).toBe(0);expect(cart.count()).toBe(0);
  });
});
