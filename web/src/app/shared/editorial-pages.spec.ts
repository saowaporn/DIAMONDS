import { TestBed } from '@angular/core/testing';
import { articleTable } from './content/knowledge-tables';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { BrandContent } from '../pages/brand-content/brand-content';
import { Knowledge } from '../pages/knowledge/knowledge';
import { JewelryCatalog } from '../pages/jewelry-catalog/jewelry-catalog';
import { JewelrySalesService } from './jewelry-sales.service';
import { JEWELRY_PRODUCTS } from './content/jewelry-products';
import { Header } from './header/header';
import { LanguageService } from './i18n/language.service';
import { VendorLibsService } from './vendor-libs.service';
import { Router } from '@angular/router';
import { ARTICLES, CUSTOM } from './content/diamond-content';

describe('Burgundy editorial pages', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [
      provideRouter([
        { path: 'faq', component: BrandContent, data: { page: 'faq' } },
        { path: 'custom-jewelry', component: BrandContent, data: { page: 'custom' } },
        { path: 'knowledge', component: Knowledge },
        { path: 'knowledge/:id', component: Knowledge },
        { path: 'jewelry', component: JewelryCatalog },
        { path: 'jewelry/design/:id', component: JewelryCatalog },
        { path: 'jewelry/engagement-ring', component: Knowledge },
        { path: 'jewelry/setting-detail', component: Knowledge },
      ]),
      { provide: JewelrySalesService, useValue: { products: async () => JEWELRY_PRODUCTS, variants: async () => [] } },
      { provide: VendorLibsService, useValue: { createSwiper: () => undefined, initMobileNavigation: () => undefined } },
    ] });
    TestBed.inject(LanguageService).setLanguage('en');
  });

  it('keeps all seven bespoke process descriptions while separating titles in both languages', async () => {
    const harness = await RouterTestingHarness.create('/custom-jewelry');
    for (const lang of ['th', 'en'] as const) {
      TestBed.inject(LanguageService).setLanguage(lang);
      harness.detectChanges();
      const root = harness.routeNativeElement!;
      const steps = root.querySelectorAll('.bespoke-process li');
      expect(steps.length).toBe(7);
      steps.forEach((step, index) => {
        const title = step.querySelector('h3')!.textContent!.trim();
        const text = step.querySelector('p')!.textContent!.trim();
        const original = CUSTOM[lang][index + 4];
        if ('text' in original) expect(title + text).toBe(original.text);
        expect(text.startsWith(title)).toBeFalse();
      });
      expect(root.querySelectorAll('.bespoke-quality-grid h3').length).toBe(4);
      expect(root.querySelector('.bespoke-text-link')!.getAttribute('href')).toBe('/custom-jewelry#bespoke-process');
      expect(root.querySelector('.bespoke-invitation')).toBeNull();
      expect(root.querySelector('.source-cover')).toBeNull();
    }
  });

  it('reads bespoke steps down the left column before the right, and in one column on mobile', async () => {
    const harness = await RouterTestingHarness.create('/custom-jewelry');
    for (const width of [1024, 375]) {
      const frame = document.createElement('iframe');
      frame.style.cssText = `display:block;width:${width}px;height:1200px;border:0`;
      document.body.append(frame);
      try {
        const doc = frame.contentDocument!;
        const style = doc.createElement('style');
        style.textContent = [...document.styleSheets, ...document.adoptedStyleSheets].flatMap(sheet => {
          try { return Array.from(sheet.cssRules).map(rule => rule.cssText); } catch { return []; }
        }).join('\n');
        doc.head.append(style);
        doc.body.append(harness.routeNativeElement!);
        const steps = Array.from(doc.querySelectorAll('.bespoke-process li')).map(step => step.getBoundingClientRect());
        const leftCount = width < 768 ? 7 : 4;
        for (let i = 1; i < leftCount; i++) {
          expect(steps[i].left).toBeCloseTo(steps[0].left, 0);
          expect(steps[i].top).toBeGreaterThan(steps[i - 1].top);
        }
        if (width >= 768) {
          expect(steps[4].left).toBeGreaterThan(steps[0].left);
          expect(steps[4].top).toBeCloseTo(steps[0].top, 0);
          expect(steps[5].top).toBeGreaterThan(steps[4].top);
        }
      } finally { frame.remove(); }
    }
  });

  it('searches FAQ titles and answers, and restores questions after clearing a search', async () => {
    const harness = await RouterTestingHarness.create();
    const page = await harness.navigateByUrl('/faq', BrandContent);
    const root = harness.routeNativeElement!;
    const total = page.faqs().length;
    expect(root.querySelectorAll('details').length).toBe(total);
    expect(root.querySelector('.faq-layout a[href="/contact"]')).toBeNull();
    const field = root.querySelector<HTMLInputElement>('#faq-search')!;
    field.value = page.faqs()[0].title;
    field.dispatchEvent(new Event('input', { bubbles: true }));
    harness.detectChanges();
    expect(root.querySelectorAll('details').length).toBe(1);
    field.value = 'no-matching-question-xyz';
    field.dispatchEvent(new Event('input', { bubbles: true }));
    harness.detectChanges();
    expect(root.querySelectorAll('details').length).toBe(0);
    root.querySelector<HTMLButtonElement>('.faq-questions button')!.click();
    harness.detectChanges();
    expect(root.querySelectorAll('details').length).toBe(total);
  });

  it('opens the featured Knowledge story without changing article content', async () => {
    const harness = await RouterTestingHarness.create('/knowledge');
    const featured = harness.routeNativeElement!.querySelector<HTMLAnchorElement>('.knowledge-featured')!;
    expect(featured.getAttribute('href')).toBe('/knowledge/article-1');
    featured.click();
    await harness.fixture.whenStable();
    harness.detectChanges();
    expect(harness.routeNativeElement!.querySelector('.knowledge-article h1')).not.toBeNull();
    expect(harness.routeNativeElement!.querySelector('app-content-blocks')!.textContent!.trim().length).toBeGreaterThan(50);
  });

  it('keeps generated imagery outside all purchasable product cards', async () => {
    const harness = await RouterTestingHarness.create('/jewelry');
    await harness.fixture.whenStable();
    harness.detectChanges();
    const root = harness.routeNativeElement!;
    expect(root.querySelector('.collection-masthead img')!.getAttribute('src')).toContain('/assets/editorial/');
    const photos = root.querySelectorAll<HTMLImageElement>('app-product-card-content img');
    expect(photos.length).toBeGreaterThan(0);
    photos.forEach(photo => expect(photo.getAttribute('src')).not.toContain('/assets/editorial/'));
    expect(root.querySelector('app-jewelry-flow-header')).toBeNull();
    const filters = root.querySelector('.collection-refine')!;
    expect(filters.querySelectorAll('.tr-filter-section').length).toBe(3);
    expect(filters.querySelectorAll('button.tr-filter-tile').length).toBeGreaterThan(0);
    expect(filters.querySelector('summary')).toBeNull();
  });

  it('keeps the current menu selected across categories, articles and engagement steps', async () => {
    const header = TestBed.createComponent(Header);
    header.detectChanges();
    const router = TestBed.inject(Router);
    for (const [url, selector] of [
      ['/faq', 'a[href="/faq"]'],
      ['/knowledge/article-3', 'a[href="/knowledge"]'],
      ['/jewelry?category=bracelets', '.jewelry-menu-trigger'],
      ['/jewelry/design/example', '.jewelry-menu-trigger'],
      ['/jewelry/setting-detail', 'a[href="/jewelry/engagement-ring"]'],
    ]) {
      await router.navigateByUrl(url);
      await header.whenStable();
      header.detectChanges();
      const selected = header.nativeElement.querySelector(selector) as HTMLElement;
      expect(selected.classList.contains('active')).withContext(url).toBeTrue();
      expect(selected.getAttribute('aria-current')).withContext(url).toBe('page');
      expect(header.nativeElement.querySelectorAll('#navmenu [aria-current="page"]').length).toBe(1);
    }
  });

  it('presents every article in both languages with its complete source content and working section links', async () => {
    const harness = await RouterTestingHarness.create();
    for (const lang of ['th', 'en'] as const) {
      TestBed.inject(LanguageService).setLanguage(lang);
      for (let i = 0; i < ARTICLES[lang].length; i++) {
        const page = await harness.navigateByUrl(`/knowledge/article-${i + 1}`, Knowledge);
        harness.detectChanges();
        const root = harness.routeNativeElement!;
        const text = root.querySelector('.knowledge-reading-body')!.textContent!;
        const readableBlocks = ARTICLES[lang][i].blocks.map(articleTable);
        for (const block of readableBlocks) {
          if (block.kind === 'text' || block.kind === 'heading') expect(text).toContain(block.text);
          if (block.kind === 'table') for (const row of block.rows) for (const cell of row) expect(text).toContain(cell);
        }
        expect(root.querySelectorAll('.knowledge-reading-body .source-figure').length).toBe(readableBlocks.filter(b => b.kind === 'image').length);
        expect(root.querySelectorAll('.knowledge-reading-body table').length).toBe(readableBlocks.filter(b => b.kind === 'table').length);
        for (const link of root.querySelectorAll<HTMLAnchorElement>('.knowledge-reading-aside nav a')) {
          expect(root.querySelector(new URL(link.href).hash)).not.toBeNull();
        }
        expect(page.readingMinutes()).toBeGreaterThan(0);
      }
    }
  });

  for (const lang of ['th', 'en'] as const) {
  for (const width of [375, 768, 1024, 1440]) {
    for (const route of ['knowledge', 'faq', 'jewelry', 'knowledge/article-6']) {
      it(`fits ${route} and its cover within ${width}px in ${lang}`, async () => {
        TestBed.inject(LanguageService).setLanguage(lang);
        const harness = await RouterTestingHarness.create(`/${route}`);
        await harness.fixture.whenStable();
        harness.detectChanges();
        const header = TestBed.createComponent(Header);
        header.detectChanges();
        await header.whenStable();
        header.detectChanges();
        const frame = document.createElement('iframe');
        frame.style.cssText = `display:block;width:${width}px;height:1200px;border:0`;
        document.body.append(frame);
        try {
          const doc = frame.contentDocument!;
          doc.documentElement.lang = lang;
          const sheet = doc.createElement('style');
          sheet.textContent = [...document.styleSheets, ...document.adoptedStyleSheets].flatMap(s => {
            try { return Array.from(s.cssRules).map(rule => rule.cssText); } catch { return []; }
          }).join('\n');
          doc.head.append(sheet);
          doc.body.append(header.nativeElement, harness.routeNativeElement!);
          expect(frame.contentWindow!.innerWidth).toBe(width);
          const visible = doc.querySelectorAll('h1, .editorial-masthead-photo, .knowledge-article-cover img, .faq-question, .knowledge-featured, .knowledge-card, .collection-product');
          expect(visible.length).toBeGreaterThan(1);
          visible.forEach(node => {
            const bounds = node.getBoundingClientRect();
            expect(bounds.width).withContext(node.className).toBeGreaterThan(0);
            expect(bounds.left).withContext(node.className).toBeGreaterThanOrEqual(0);
            expect(bounds.right).withContext(node.className).toBeLessThanOrEqual(width + 1);
          });
          expect(frame.contentWindow!.getComputedStyle(doc.querySelector('.main-header')!).backgroundColor).toBe('rgb(40, 11, 17)');
          const layoutWidth = doc.documentElement.clientWidth;
          const expectedInset = Math.max(0, (layoutWidth - 1280) / 2) + (width < 768 ? 20 : 32);
          expect(doc.querySelector('.editorial-masthead, .knowledge-article-cover')!.getBoundingClientRect().left).withContext('shared cover gutter').toBeCloseTo(expectedInset, 0);
          expect(doc.querySelector('.main-header .logo')!.getBoundingClientRect().left).withContext('aligned header').toBeCloseTo(expectedInset, 0);
          const coverTitle = doc.querySelector('.editorial-masthead h1');
          if (coverTitle) expect(frame.contentWindow!.getComputedStyle(coverTitle).color).toBe('rgb(217, 189, 135)');
          if (coverTitle) expect(frame.contentWindow!.getComputedStyle(coverTitle).fontSize).toBe(width < 768 ? '26px' : lang === 'th' ? '30px' : '32px');
          const coverCopy = doc.querySelector('.editorial-masthead-copy')!;
          expect(coverCopy.querySelector('.editorial-kicker')!.textContent?.trim()).toMatch(/^YANIGA · /);
          expect(frame.contentWindow!.getComputedStyle(coverCopy.querySelector('.editorial-kicker')!).color).toBe('rgb(255, 255, 255)');
          expect(coverCopy.querySelector('p')!.textContent?.trim().length).toBeGreaterThan(0);
          const active = doc.querySelector('#navmenu [aria-current="page"]');
          expect(active).not.toBeNull();
          if (active) expect(frame.contentWindow!.getComputedStyle(active).color).withContext('selected menu gold').toBe('rgb(217, 189, 135)');
          expect(doc.documentElement.scrollWidth).withContext('page does not scroll sideways').toBeLessThanOrEqual(layoutWidth);
        } finally { frame.remove(); }
      });
    }
  }
  }
});
