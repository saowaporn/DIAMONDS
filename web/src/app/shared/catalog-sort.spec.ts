import { TestBed } from '@angular/core/testing';
import { CatalogSort } from './catalog-sort';
import { LanguageService } from './i18n/language.service';
import { articleTable } from './content/knowledge-tables';
import { ARTICLES } from './content/diamond-content';

describe('Catalog sorting and readable article tables', () => {
  it('emits the chosen sort, marks the active choice, and closes the dropdown', () => {
    TestBed.inject(LanguageService).setLanguage('en');
    const fixture = TestBed.createComponent(CatalogSort);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    const menu = root.querySelector('details')!;
    menu.open = true;
    let selected = '';
    fixture.componentInstance.valueChange.subscribe(value => selected = value);
    root.querySelectorAll<HTMLButtonElement>('button')[1].click();
    expect(selected).toBe('price-asc');
    expect(menu.open).toBeFalse();
    fixture.componentRef.setInput('value', selected);
    fixture.detectChanges();
    expect(root.querySelector('summary')!.textContent).toContain('Price: Low to High');
    expect(root.querySelectorAll('button')[1].getAttribute('aria-pressed')).toBe('true');
    menu.open = true;
    root.dispatchEvent(new KeyboardEvent('keydown', {key:'Escape', bubbles:true}));
    expect(menu.open).toBeFalse();
    menu.open = true;
    document.body.dispatchEvent(new PointerEvent('pointerdown', {bubbles:true}));
    expect(menu.open).toBeFalse();
  });

  it('replaces all five raster tables in each language, retaining row and column structure', () => {
    for (const language of ['th', 'en'] as const) {
      const blocks = ARTICLES[language].flatMap(article => article.blocks);
      const replacements = blocks.filter(block => articleTable(block) !== block).map(articleTable);
      expect(replacements.length).toBe(5);
      for (const block of replacements) {
        if (block.kind !== 'table') throw new Error('Expected table');
        expect(block.rows.every(row => row.length === block.rows[0].length)).toBeTrue();
        expect(block.rows.every(row => row.every(cell => cell.length > 0))).toBeTrue();
      }
      const comparison = articleTable({kind:'image',src:`/assets/diamond/knowledge-knowledge-${language === 'th' ? 'thai' : 'eng'}-docx/image3.png`});
      if (comparison.kind !== 'table') throw new Error('Expected comparison');
      expect(comparison.rows.length).toBe(9);
      expect(comparison.rows[1].slice(1)).toEqual(language === 'th' ? ['✓ ใช่', '✓ ใช่'] : ['✓ Yes', '✓ Yes']);
    }
  });
});
