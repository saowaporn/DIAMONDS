import { TranslatePipe } from '../../shared/i18n/translate.pipe';
import { EditorialCover } from '../../shared/editorial-cover';
import { ClearFilters } from '../../shared/clear-filters';
import { Component, ElementRef, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { LanguageService } from '../../shared/i18n/language.service';
import { ContentBlocks } from '../../shared/content/content-blocks';
import { ABOUT, CUSTOM, DIAMONDS, FAQS, POLICIES } from '../../shared/content/diamond-content';

@Component({selector: 'app-brand-content', standalone: true, imports: [TranslatePipe, ClearFilters, EditorialCover, RouterLink, ContentBlocks], templateUrl: './brand-content.html', styleUrl: './brand-content.css'})
export class BrandContent {
  readonly language = inject(LanguageService);
  private readonly route = inject(ActivatedRoute);
  private readonly data = toSignal(this.route.data, {initialValue: this.route.snapshot.data});
  readonly page = computed(() => String(this.data()['page'] ?? 'about'));
  readonly title = computed(() => {
    const titles: Record<string, [string, string]> = {
      about: ['เกี่ยวกับเรา', 'About YANIGA DIAMOND'], custom: ['เครื่องประดับสั่งทำ', 'Custom Jewelry'],
      diamonds: ['เพชรโดย YANIGA DIAMOND', 'Diamonds by YANIGA DIAMOND'],
      faq: ['คำถามที่พบบ่อย', 'Frequently Asked Questions'], policies: ['การจัดส่งและบริการหลังการขาย', 'Shipping & After-Sales Care'],
    };
    return (titles[this.page()] ?? titles['about'])[this.language.language() === 'th' ? 0 : 1];
  });
  readonly blocks = computed(() => {
    const pages: Record<string, typeof ABOUT> = {about: ABOUT, custom: CUSTOM, diamonds: DIAMONDS, policies: POLICIES};
    return (pages[this.page()] ?? ABOUT)[this.language.language()];
  });
  private readonly customBlocks = computed(() => CUSTOM[this.language.language()].filter(block => 'text' in block));
  readonly customIntro = computed(() => this.customBlocks()[1].text);
  readonly customSteps = computed(() => {
    const titles = this.language.language() === 'th'
      ? ['การนัดหมายปรึกษาเบื้องต้น', 'การออกแบบร่วมกัน', 'การเลือกเพชร', 'การเลือกวัสดุ', 'การผลิต', 'การตรวจสอบและการปรับแต่งขั้นสุดท้าย', 'การจัดส่ง']
      : ['Initial Consultation', 'Design Collaboration', 'Diamond Selection', 'Material Selection', 'Production', 'Final Touches', 'Delivery'];
    return this.customBlocks().slice(4, 11).map((block, index) => ({
      title: titles[index],
      text: block.text.startsWith(titles[index]) ? block.text.slice(titles[index].length).trim() : block.text,
    }));
  });
  readonly customQualities = computed(() => {
    const titles = this.language.language() === 'th'
      ? ['งานฝีมือที่เชี่ยวชาญ', 'บริการเฉพาะบุคคล', 'วัสดุคุณภาพสูง', 'ความใส่ใจในทุกชิ้นงาน']
      : ['Expert Craftsmanship', 'Personalized Service', 'High-Quality Materials', 'Care in Every Detail'];
    const prefixes = this.language.language() === 'th'
      ? ['งานฝีมือชั้นเยี่ยม', 'บริการที่เป็นส่วนตัว', 'วัสดุคุณภาพสูง', 'ความพึงพอใจการันตี']
      : ['Expert Craftsmanship', 'Personalized Service', 'High-Quality Materials', 'Satisfaction Guaranteed'];
    return this.customBlocks().slice(12, 16).map((block, index) => ({
      title: titles[index],
      text: block.text.startsWith(prefixes[index]) ? block.text.slice(prefixes[index].length).trim() : block.text,
      icon: ['bi-gem', 'bi-chat-square-heart', 'bi-stars', 'bi-check2-circle'][index],
    }));
  });
  readonly faqs = computed(() => FAQS[this.language.language()]);
  readonly faqSearch = signal('');
  readonly suggestionsOpen = signal(false);
  private readonly host: ElementRef<HTMLElement> = inject(ElementRef);
  readonly faqSuggestions = computed(() => this.filteredFaqs().length ? this.filteredFaqs().slice(0, 5) : this.faqs().filter(faq => /ship|deliver|warrant|custom|contact|จัดส่ง|ประกัน|สั่งทำ|ติดต่อ/.test(faq.title.toLowerCase())).slice(0, 4));
  searchFaq(value: string): void { this.faqSearch.set(value); this.suggestionsOpen.set(!!value.trim()); }
  focusSuggestion(event: Event): void {
    const button = this.host.nativeElement.querySelector<HTMLButtonElement>('.faq-suggestions button');
    if (button) { event.preventDefault(); button.focus(); }
  }
  selectFaq(title: string): void {
    this.faqSearch.set('');
    this.suggestionsOpen.set(false);
    setTimeout(() => {
      const question = Array.from(this.host.nativeElement.querySelectorAll<HTMLDetailsElement>('.faq-question')).find(el => el.querySelector('summary span')?.textContent?.trim() === title);
      if (question) {
        question.open = true;
        question.querySelector('summary')?.focus({ preventScroll: true });
        question.scrollIntoView({ block: 'start', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
      }
    });
  }
  readonly filteredFaqs = computed(() => {
    const query = this.faqSearch().trim().toLocaleLowerCase();
    return this.faqs().filter(faq => !query || [faq.title, ...faq.blocks.filter(block => block.kind === 'text').map(block => block.text)].join(' ').toLocaleLowerCase().includes(query));
  });
}
