import { Component } from '@angular/core';
import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { Header } from './header/header';
import { Home } from '../pages/home/home';
import { SettingSummary } from '../pages/setting-summary/setting-summary';
import { VendorLibsService } from './vendor-libs.service';
import { ProductSelectionService } from './product-selection.service';

@Component({ standalone: true, template: '' })
class Destination {}

describe('Brand navigation and policy tabs', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: 'faq', component: Destination }, { path: 'contact', component: Destination }, { path: 'jewelry', component: Destination }, { path: 'jewelry/engagement-ring', component: Destination }, { path: 'diamonds', component: Destination }, { path: 'custom-jewelry', component: Destination }]),
        { provide: VendorLibsService, useValue: { createSwiper: () => undefined, initMobileNavigation: () => undefined } },
        { provide: ProductSelectionService, useValue: { getSelectedProduct: () => null, getSelectedRing: () => ({}) } },
      ],
    });
  });

  it('opens FAQ from the header and all three Home features with Custom last', async () => {
    const header = TestBed.createComponent(Header);
    header.detectChanges();
    const faq = header.nativeElement.querySelector('#navmenu a[href="/faq"]') as HTMLAnchorElement;
    expect(faq).not.toBeNull();
    faq.click();
    await header.whenStable();
    expect(TestBed.inject(Router).url).toBe('/faq');

    const home = TestBed.createComponent(Home);
    home.detectChanges();
    const features = home.nativeElement.querySelectorAll('.home-feature') as NodeListOf<HTMLElement>;
    expect(features.length).toBe(3);
    for (const [index, path] of ['/jewelry/engagement-ring', '/diamonds', '/custom-jewelry'].entries()) {
      expect(features[index].querySelectorAll('a').length).toBe(1);
      const link = features[index].querySelector('a')!;
      expect(link.getAttribute('href')).toBe(path);
      link.click();
      await home.whenStable();
      expect(TestBed.inject(Router).url).toBe(path);
    }
  });

  it('switches policy content by mouse and keyboard without Bootstrap JavaScript', () => {
    const fixture = TestBed.createComponent(SettingSummary);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    const tabs = element.querySelectorAll<HTMLButtonElement>('[role="tab"]');
    const panels = element.querySelectorAll<HTMLElement>('[role="tabpanel"]');
    expect(panels[0].hidden).toBeFalse();
    expect(panels[1].hidden).toBeTrue();
    tabs[1].click();
    fixture.detectChanges();
    expect(tabs[1].getAttribute('aria-selected')).toBe('true');
    expect(panels[0].hidden).toBeTrue();
    expect(panels[1].hidden).toBeFalse();
    tabs[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    fixture.detectChanges();
    expect(panels[2].hidden).toBeFalse();
    expect(tabs[2].tabIndex).toBe(0);
    tabs[2].dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
    fixture.detectChanges();
    expect(panels[0].hidden).toBeFalse();
    expect(tabs[0].getAttribute('aria-selected')).toBe('true');
  });
  it('opens six category cards with images and navigates to the selected jewelry category', async () => {
    const fixture = TestBed.createComponent(Header);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    const trigger = element.querySelector('.jewelry-menu-trigger') as HTMLButtonElement;
    const panel = element.querySelector('#jewelry-dropdown') as HTMLElement;
    expect(getComputedStyle(panel).display).toBe('none');
    trigger.click();
    fixture.detectChanges();
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(getComputedStyle(panel).display).toBe('block');
    const cards = panel.querySelectorAll<HTMLAnchorElement>('.jewelry-menu-card');
    expect(cards.length).toBe(6);
    expect(panel.querySelectorAll('img[src]').length).toBe(6);
    expect(Array.from(cards).every(card => card.getAttribute('href')?.includes('/jewelry?category='))).toBeTrue();
    cards[2].click();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(TestBed.inject(Router).url).toBe('/jewelry?category=couple-rings');
    expect(getComputedStyle(panel).display).toBe('none');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
  });

  it('supports mouse hover below the desktop breakpoint, touch toggling, Escape and outside-click dismissal', fakeAsync(() => {
    spyOn(window, 'matchMedia').and.returnValue({ matches: false } as MediaQueryList);
    const fixture = TestBed.createComponent(Header);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    const trigger = element.querySelector('.jewelry-menu-trigger') as HTMLButtonElement;
    const menu = element.querySelector('.jewelry-menu') as HTMLElement;
    const panel = element.querySelector('#jewelry-dropdown') as HTMLElement;
    menu.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' }));
    fixture.detectChanges();
    expect(getComputedStyle(panel).display).toBe('block');
    menu.dispatchEvent(new PointerEvent('pointerleave', { pointerType: 'mouse' }));
    tick(180);
    fixture.detectChanges();
    expect(getComputedStyle(panel).display).toBe('none');
    menu.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'touch' }));
    fixture.detectChanges();
    expect(getComputedStyle(panel).display).toBe('none');
    trigger.click();
    fixture.detectChanges();
    expect(getComputedStyle(panel).display).toBe('block');
    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    expect(getComputedStyle(panel).display).toBe('none');
    trigger.click();
    fixture.detectChanges();
    document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    fixture.detectChanges();
    expect(getComputedStyle(panel).display).toBe('none');
  }));

  it('keeps the cards open when the mouse moves back into the menu before dismissal', fakeAsync(() => {
    const fixture = TestBed.createComponent(Header);
    fixture.detectChanges();
    const menu = fixture.nativeElement.querySelector('.jewelry-menu') as HTMLElement;
    menu.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' }));
    menu.dispatchEvent(new PointerEvent('pointerleave', { pointerType: 'mouse' }));
    tick(100);
    menu.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' }));
    tick(180);
    fixture.detectChanges();
    expect(getComputedStyle(fixture.nativeElement.querySelector('#jewelry-dropdown')).display).toBe('block');
  }));

  it('renders the dropdown and six cards with visible dimensions inside the viewport', () => {
    document.body.classList.add('mobile-nav-active');
    try {
      const fixture = TestBed.createComponent(Header);
      fixture.detectChanges();
      const menu = fixture.nativeElement.querySelector('.jewelry-menu') as HTMLElement;
      menu.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' }));
      fixture.detectChanges();
      const panel = fixture.nativeElement.querySelector('#jewelry-dropdown') as HTMLElement;
      const bounds = panel.getBoundingClientRect();
      expect(bounds.width).toBeGreaterThan(0);
      expect(bounds.height).toBeGreaterThan(0);
      expect(bounds.left).toBeGreaterThanOrEqual(0);
      expect(bounds.right).toBeLessThanOrEqual(window.innerWidth);
      const cards = panel.querySelectorAll<HTMLElement>('.jewelry-menu-card');
      expect(cards.length).toBe(6);
      cards.forEach(card => {
        expect(card.getBoundingClientRect().width).toBeGreaterThan(0);
        expect(card.getBoundingClientRect().height).toBeGreaterThan(0);
      });
    } finally {
      document.body.classList.remove('mobile-nav-active');
    }
  });
});
