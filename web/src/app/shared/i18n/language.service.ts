import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { afterNextRender, effect, inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import { TH_TRANSLATIONS } from './translations';

const CASE_INSENSITIVE_TRANSLATIONS = new Map<string, string>(
  Object.entries(TH_TRANSLATIONS).map(([key, value]) => [key.trim().replace(/\s+/g, ' ').toLowerCase(), value]),
);

export type Language = 'th' | 'en';
export const LANGUAGE_STORAGE_KEY = 'yaniga.language';

@Injectable({ providedIn: 'root' })
export class LanguageService {
  private readonly document = inject(DOCUMENT);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly selectedLanguage = signal<Language>('en');
  readonly language = this.selectedLanguage.asReadonly();

  constructor() {
    effect(() => this.document.documentElement.lang = this.language());
    // Restore browser preferences after hydration so server and client markup agree.
    afterNextRender(() => {
      try {
        const saved = this.document.defaultView?.localStorage.getItem(LANGUAGE_STORAGE_KEY);
        if (saved === 'th' || saved === 'en') this.selectedLanguage.set(saved);
      } catch { /* Language switching still works when browser storage is unavailable. */ }
    });
  }

  setLanguage(language: Language): void {
    if (language !== 'th' && language !== 'en') return;
    this.selectedLanguage.set(language);
    if (this.isBrowser) {
      try {
        this.document.defaultView?.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
      } catch { /* Keep the preference in memory if storage is blocked. */ }
    }
  }

  translate(message: string, params: Record<string, string | number> = {}): string {
    const key = message.trim().replace(/\s+/g, ' ');
    const translated = this.language() === 'th'
      ? CASE_INSENSITIVE_TRANSLATIONS.get(key.toLowerCase()) ?? message
      : message;
    return translated.replace(/\{(\w+)\}/g, (match, name: string) =>
      Object.prototype.hasOwnProperty.call(params, name) ? String(params[name]) : match,
    );
  }
}
