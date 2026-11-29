import { TestBed } from '@angular/core/testing';
import { provideRouter, ActivatedRoute } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { BrandContent } from '../pages/brand-content/brand-content';
import { EngagementRing } from '../pages/engagement-ring/engagement-ring';
import { ContactLauncher } from './contact-launcher/contact-launcher';
import { Footer } from './footer/footer';
import { LanguageService } from './i18n/language.service';
import { VendorLibsService } from './vendor-libs.service';
import { DiamondApiService } from './diamond-api.service';
import { PageCover } from './page-cover';

describe('Storefront refinements', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [
      provideRouter([{ path: 'faq', component: BrandContent, data: { page: 'faq' } }, { path: 'contact', component: BrandContent }, { path: 'custom-jewelry', component: BrandContent, data: { page: 'custom' } }, { path: 'jewelry/engagement-summary', component: BrandContent }]),
      { provide: VendorLibsService, useValue: { isBrowser: false } },
      { provide: DiamondApiService, useValue: {} },
    ] });
    TestBed.inject(LanguageService).setLanguage('en');
  });

  it('constrains global cover photos outside main to the compact banner at desktop and mobile widths', async () => {
    await RouterTestingHarness.create('/contact');
    const fixture = TestBed.createComponent(PageCover);
    fixture.detectChanges();
    for (const width of [1440, 375]) {
      const frame = document.createElement('iframe');
      frame.style.cssText = `display:block;width:${width}px;height:800px;border:0`;
      document.body.append(frame);
      try {
        const doc = frame.contentDocument!;
        const style = doc.createElement('style');
        style.textContent = [...document.styleSheets, ...document.adoptedStyleSheets].flatMap(sheet => {
          try { return Array.from(sheet.cssRules).map(rule => rule.cssText); } catch { return []; }
        }).join('\n');
        doc.head.append(style);
        doc.body.append(fixture.nativeElement);
        const cover = doc.querySelector<HTMLElement>('.editorial-masthead')!;
        const photo = cover.querySelector<HTMLImageElement>('img')!;
        expect(cover.closest('main')).toBeNull();
        expect(cover.getBoundingClientRect().height).toBeLessThanOrEqual(240);
        expect(frame.contentWindow!.getComputedStyle(photo).position).toBe('absolute');
        expect(photo.getBoundingClientRect().height).toBeCloseTo(cover.getBoundingClientRect().height, 0);
      } finally { frame.remove(); }
    }
  });

  it('shows a ring photograph for Your Perfect Ring on the engagement summary', async () => {
    await RouterTestingHarness.create('/jewelry/engagement-summary');
    const fixture = TestBed.createComponent(PageCover);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('h1').textContent.trim()).toBe('Your Perfect Ring');
    expect(fixture.nativeElement.querySelector('img').getAttribute('src')).toBe('/assets/editorial/silk-worn-womens-rings-v6.jpg');
    expect(fixture.nativeElement.querySelector('.editorial-kicker').textContent).toBe('YANIGA · YOUR PERFECT RING');
    expect(fixture.nativeElement.querySelector('.editorial-masthead-copy p').textContent.trim()).not.toBe('');
    expect(fixture.nativeElement.querySelector('nav')).toBeNull();
  });

  it('opens a suggested FAQ answer and offers alternatives when nothing matches', async () => {
    const harness = await RouterTestingHarness.create('/faq');
    const root = harness.routeNativeElement!;
    const field = root.querySelector<HTMLInputElement>('#faq-search')!;
    field.value = 'shipping';
    field.dispatchEvent(new Event('input', { bubbles: true }));
    harness.detectChanges();
    const suggestion = root.querySelector<HTMLButtonElement>('.faq-suggestions button')!;
    expect(suggestion).not.toBeNull();
    const title = suggestion.querySelector('span')!.textContent!.trim();
    suggestion.click();
    harness.detectChanges();
    await new Promise(resolve => setTimeout(resolve));
    const openQuestion = root.querySelector('details[open]');
    expect(openQuestion?.querySelector('summary span')?.textContent?.trim()).toBe(title);
    expect(root.querySelector('.faq-suggestions')).toBeNull();
    field.value = 'unmatched-question-xyz';
    field.dispatchEvent(new Event('input', { bubbles: true }));
    harness.detectChanges();
    expect(root.querySelector('.faq-suggestions')?.textContent).toContain('No exact match');
    expect(root.querySelectorAll('.faq-suggestions button').length).toBeGreaterThan(0);
  });

  it('offers contact destinations with names and icons and closes with Escape or outside click', () => {
    const fixture = TestBed.createComponent(ContactLauncher);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    const trigger = root.querySelector<HTMLButtonElement>('.contact-launcher-toggle')!;
    trigger.click(); fixture.detectChanges();
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(root.querySelectorAll('nav a').length).toBe(7);
    expect(root.querySelector('a[href="https://lin.ee/4yK7TDX"] i')).not.toBeNull();
    expect(root.querySelector('a[href="mailto:info@yanigadiamond.com"]')?.textContent?.trim()).toBe('Email');
    root.querySelector('nav')!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    expect(root.querySelector('nav')).toBeNull();
    trigger.click(); fixture.detectChanges();
    document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    fixture.detectChanges();
    expect(root.querySelector('nav')).toBeNull();
  });

  it('replaces subscription inputs with Contact Us and groups footer links', () => {
    const fixture = TestBed.createComponent(Footer);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('form, input')).toBeNull();
    expect(root.querySelector('.footer-newsletter a[href="/contact"]')).not.toBeNull();
    expect(root.querySelectorAll('.footer-explore .footer-widget').length).toBe(3);
  });

  it('invites custom jewelry ideas with one action and restores normal footer copy on other pages', async () => {
    const harness = await RouterTestingHarness.create('/custom-jewelry');
    const fixture = TestBed.createComponent(Footer);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('.footer-consultation h2')!.textContent).toBe('Tell Us Your Idea');
    expect(root.querySelectorAll('.footer-consultation-actions a').length).toBe(1);
    expect(root.querySelector('.footer-contact-button')!.textContent).toContain('Share Your Idea');
    await harness.navigateByUrl('/contact');
    fixture.detectChanges();
    expect(root.querySelector('.footer-consultation h2')!.textContent).toBe('Consult a Jewelry Specialist');
  });

  it('limits the engagement diamond step to origin, carat and price without filtering other qualities', () => {
    TestBed.inject(ActivatedRoute).snapshot.data = { shapeLocked: true };
    const fixture = TestBed.createComponent(EngagementRing);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelectorAll('.filter-card').length).toBe(2);
    expect(root.querySelector('#carat_min')).not.toBeNull();
      expect(root.querySelector('app-price-range-filter input[type="number"]')).not.toBeNull();
    expect(root.querySelector('#advanced_filters, .cert-grid, .shape-option, #color_min_range')).toBeNull();
    const request = (fixture.componentInstance as any).buildFilterRequestBody();
    expect(Object.keys(request).sort()).toEqual(['carat', 'origin', 'price']);
  });
});
