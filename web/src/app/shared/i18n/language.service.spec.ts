import { DOCUMENT } from '@angular/common';
import { Component, inject, PLATFORM_ID, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { LANGUAGE_STORAGE_KEY, LanguageService } from './language.service';
import { TranslateHelpHtmlPipe, TranslatePipe } from './translate.pipe';

@Component({
  standalone: true,
  imports: [TranslatePipe, TranslateHelpHtmlPipe],
  template: `
    <h1>{{ 'Create Your Perfect Ring' | translate }}</h1>
    <input #name [placeholder]="'Your Name' | translate" (input)="customerName.set(name.value)">
    <span>{{ customerName() }}</span>
    <select><option value="Round">{{ 'Round' | translate }}</option></select>
    <div [innerHTML]="help | translateHelpHtml"></div>
    <p>{{ amount | translate }}</p>
  `,
})
class LanguageHarness {
  readonly language = inject(LanguageService);
  readonly customerName = signal('');
  readonly help = '<h4>Ring Size Guide</h4>';
  readonly amount = 12500;
}

describe('Thai / English language switching', () => {
  beforeEach(() => {
    localStorage.removeItem(LANGUAGE_STORAGE_KEY);
    TestBed.configureTestingModule({ imports: [LanguageHarness] });
  });

  afterEach(() => localStorage.removeItem(LANGUAGE_STORAGE_KEY));

  it('renders English by default and switches existing text, placeholders and help without recreating the page', () => {
    const fixture = TestBed.createComponent(LanguageHarness);
    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;
    const service = fixture.componentInstance.language;
    expect(element.querySelector('h1')?.textContent).toBe('Create Your Perfect Ring');
    expect(element.querySelector('input')?.placeholder).toBe('Your Name');
    expect(element.querySelector('h4')?.textContent).toBe('Ring Size Guide');
    expect(element.querySelector('p')?.textContent).toBe('12500');

    service.setLanguage('en');
    fixture.detectChanges();
    expect(element.querySelector('h1')?.textContent).toBe('Create Your Perfect Ring');
    expect(element.querySelector('input')?.placeholder).toBe('Your Name');
    expect(element.querySelector('h4')?.textContent).toBe('Ring Size Guide');
    expect(TestBed.inject(DOCUMENT).documentElement.lang).toBe('en');

    service.setLanguage('th');
    fixture.detectChanges();
    expect(element.querySelector('h1')?.textContent).toBe('สร้างแหวนที่สมบูรณ์แบบสำหรับคุณ');
    expect(element.querySelector('input')?.placeholder).toBe('ชื่อของคุณ');
    expect(element.querySelector('h4')?.textContent).toBe('คู่มือขนาดแหวน');
    expect(element.querySelector('option')?.textContent).toBe('ทรงกลม');
    expect(TestBed.inject(DOCUMENT).documentElement.lang).toBe('th');
  });

  it('preserves customer input and machine-readable product filter values when changing language', () => {
    const fixture = TestBed.createComponent(LanguageHarness);
    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;
    const input = element.querySelector('input')!;
    input.value = 'คุณ May / Round';
    input.dispatchEvent(new Event('input'));
    fixture.componentInstance.language.setLanguage('en');
    fixture.detectChanges();
    fixture.componentInstance.language.setLanguage('th');
    fixture.detectChanges();
    expect(input.value).toBe('คุณ May / Round');
    expect(element.querySelector('span')?.textContent).toBe('คุณ May / Round');
    expect(element.querySelector('option')?.value).toBe('Round');
  });

  it('persists a selection and restores it after rendering a new application instance', () => {
    TestBed.inject(LanguageService).setLanguage('th');
    expect(localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe('th');
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ imports: [LanguageHarness] });
    expect(TestBed.inject(LanguageService).language()).toBe('en');
    const fixture = TestBed.createComponent(LanguageHarness);
    fixture.detectChanges();
    fixture.detectChanges();
    expect(fixture.componentInstance.language.language()).toBe('th');
    expect(fixture.nativeElement.querySelector('h1').textContent).toBe('สร้างแหวนที่สมบูรณ์แบบสำหรับคุณ');
  });

  it('ignores invalid saved preferences', () => {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, 'xx');
    const fixture = TestBed.createComponent(LanguageHarness);
    fixture.detectChanges();
    expect(fixture.componentInstance.language.language()).toBe('en');
  });

  it('can switch languages even when browser storage is blocked', () => {
    spyOn(Storage.prototype, 'getItem').and.throwError('Storage blocked');
    spyOn(Storage.prototype, 'setItem').and.throwError('Storage blocked');
    const fixture = TestBed.createComponent(LanguageHarness);
    expect(() => fixture.detectChanges()).not.toThrow();
    expect(() => fixture.componentInstance.language.setLanguage('en')).not.toThrow();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('h1').textContent).toBe('Create Your Perfect Ring');
  });

  it('supports unknown text, uppercase API grades and parameterized result counts', () => {
    const service = TestBed.inject(LanguageService);
    service.setLanguage('th');
    expect(service.translate('New collection')).toBe('New collection');
    expect(service.translate('constructor')).toBe('constructor');
    expect(service.translate('EXCELLENT')).toBe('ยอดเยี่ยม');
    expect(service.translate('found {count} diamonds', { count: 23 })).toBe('พบเพชร 23 เม็ด');
    service.setLanguage('en');
    expect(service.translate('found {count} diamonds', { count: 23 })).toBe('found 23 diamonds');
  });

  it('does not write browser storage when running on the server', () => {
    TestBed.overrideProvider(PLATFORM_ID, { useValue: 'server' });
    const write = spyOn(Storage.prototype, 'setItem');
    const service = TestBed.inject(LanguageService);
    expect(() => service.setLanguage('en')).not.toThrow();
    expect(write).not.toHaveBeenCalled();
  });
});
