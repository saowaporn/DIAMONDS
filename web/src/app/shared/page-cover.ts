import { Component, computed, inject } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map } from 'rxjs';
import { LanguageService } from './i18n/language.service';
import { JEWELRY_CATEGORY_PHOTOS } from './jewelry-navigation';
import { EditorialCover } from './editorial-cover';

@Component({ selector: 'app-page-cover', standalone: true, imports: [EditorialCover], template: `
  @if (cover(); as c) {
    <section class="editorial-shell route-cover" [attr.aria-label]="title()">
      <div appEditorialCover [kicker]="c.kicker" [title]="title()" [description]="description()" [image]="c.image" [ring]="c.ring" [position]="c.position"></div>
    </section>
  }` })
export class PageCover {
  private readonly router = inject(Router);
  private readonly language = inject(LanguageService);
  private readonly url = toSignal(this.router.events.pipe(filter(e => e instanceof NavigationEnd), map(() => this.router.url)), { initialValue: this.router.url });
  readonly cover = computed(() => {
    const path = this.url().split(/[?#]/)[0];
    if (path === '/' || path === '/jewelry' || path.startsWith('/knowledge') || path === '/faq') return null;
    const titles: Record<string, [string, string]> = {
      '/contact': ['ติดต่อเรา', 'Contact Us'], '/about': ['เกี่ยวกับเรา', 'About YANIGA'],
      '/custom-jewelry': ['เครื่องประดับสั่งทำ', 'Custom Jewelry'], '/diamond-guide': ['คู่มือเลือกเพชร', 'Diamond Guide'],
      '/policies': ['การจัดส่งและบริการหลังการขาย', 'Shipping & After-Sales Care'],
      '/cart': ['ถุงช้อปปิ้ง', 'Shopping Bag'], '/favorites': ['รายการโปรด', 'Your Favorites'],
      '/diamonds': ['เลือกเพชรของคุณ', 'Choose Your Diamond'],
      '/jewelry/engagement-ring': ['เลือกแหวนของคุณ', 'Choose Your Setting'],
      '/jewelry/diamond-selection': ['เลือกเพชรของคุณ', 'Choose Your Diamond'],
      '/jewelry/engagement-summary': ['แหวนที่เป็นคุณ', 'Your Perfect Ring'],
      '/jewelry/setting-detail': ['รายละเอียดตัวเรือน', 'Your Ring Setting'],
      '/jewelry/diamond-detail': ['รายละเอียดเพชร', 'Your Diamond'],
      '/setting/custom': ['ออกแบบแหวนของคุณ', 'Design Your Ring'],
      '/setting/bespoke': ['แหวนสั่งทำพิเศษ', 'Your Bespoke Ring'],
      '/setting/summary': ['แหวนที่เป็นคุณ', 'Your Perfect Ring'],
    };
    const title = titles[path] ?? (path.includes('summary') ? ['สรุปรายการ', 'Your Selection'] : ['รายละเอียดเครื่องประดับ', 'The Finer Details']);
    const ringPhoto = JEWELRY_CATEGORY_PHOTOS['womens-rings'].src;
    const diamondPhoto = '/assets/editorial/education-cover-v2.jpg';
    const carePhoto = '/assets/editorial/care-cover-v2.jpg';
    const images: Record<string, string> = {
      '/jewelry/engagement-ring': ringPhoto,
      '/jewelry/setting-detail': ringPhoto,
      '/jewelry/engagement-summary': ringPhoto,
      '/setting/custom': ringPhoto,
      '/setting/bespoke': ringPhoto,
      '/setting/summary': ringPhoto,
      '/diamonds': diamondPhoto,
      '/diamond-guide': diamondPhoto,
      '/jewelry/diamond-selection': diamondPhoto,
      '/jewelry/diamond-detail': diamondPhoto,
      '/contact': carePhoto,
      '/policies': carePhoto,
      '/cart': carePhoto,
      '/favorites': carePhoto,
      '/custom-jewelry': '/assets/editorial/bespoke-cover-v3.jpg',
      '/about': '/assets/editorial/worn-jewelry-v1.jpg',
    };
    const image = images[path] ?? carePhoto;
    const copy: Record<string, [string, string, string]> = {
      '/about': ['OUR STORY', 'รู้จักความตั้งใจและงานฝีมือเบื้องหลังเครื่องประดับทุกชิ้นของเรา', 'Discover the care and craftsmanship behind every YANIGA piece.'],
      '/contact': ['PERSONAL CONSULTATION', 'พูดคุยกับผู้เชี่ยวชาญ เพื่อค้นหาเครื่องประดับที่เหมาะกับคุณ', 'Speak with our specialists to find the piece that feels right for you.'],
      '/custom-jewelry': ['BESPOKE JEWELRY', 'จากเรื่องราวของคุณ สู่เครื่องประดับที่ออกแบบอย่างพิถีพิถัน', 'Your story, thoughtfully translated into a piece made just for you.'],
      '/diamond-guide': ['DIAMOND GUIDE', 'เข้าใจรายละเอียดของเพชร เพื่อเลือกประกายที่ใช่ได้อย่างมั่นใจ', 'Understand the finer details and choose your diamond with confidence.'],
      '/policies': ['AFTERCARE', 'ดูแลทุกขั้นตอน ตั้งแต่การจัดส่งจนถึงการดูแลเครื่องประดับของคุณ', 'Thoughtful care, from delivery to the years you wear your jewelry.'],
      '/cart': ['YOUR SELECTION', 'ตรวจสอบชิ้นสำคัญที่คุณเลือก ก่อนก้าวสู่ขั้นตอนถัดไป', 'Review your chosen pieces before taking the next step.'],
      '/favorites': ['YOUR FAVORITES', 'เก็บประกายที่คุณชื่นชอบไว้ แล้วกลับมาเลือกในเวลาที่ใช่', 'Keep the pieces you love close, ready for the right moment.'],
      '/diamonds': ['DIAMOND COLLECTION', 'ค้นหาเพชรที่ใช่ ด้วยรายละเอียดและงบประมาณในแบบของคุณ', 'Discover a diamond that suits your vision and your budget.'],
      '/jewelry/diamond-selection': ['CHOOSE YOUR DIAMOND', 'เลือกเพชรที่จะเติมเต็มตัวเรือน และบอกเล่าเรื่องราวของคุณ', 'Choose the diamond that brings your setting and your story together.'],
      '/jewelry/diamond-detail': ['DIAMOND DETAILS', 'พิจารณารายละเอียดและประกายของเพชรเม็ดที่คุณเลือก', 'Explore the character and finer details of your chosen diamond.'],
      '/jewelry/engagement-ring': ['ENGAGEMENT RINGS', 'เริ่มต้นด้วยตัวเรือนที่สะท้อนความรักและสไตล์ของคุณ', 'Begin with a setting that reflects your love and personal style.'],
      '/jewelry/setting-detail': ['RING SETTINGS', 'เลือกวัสดุ สี และรายละเอียด เพื่อสร้างตัวเรือนในแบบของคุณ', 'Refine the metal, color and details of your personal ring setting.'],
      '/jewelry/engagement-summary': ['YOUR PERFECT RING', 'ทบทวนทุกรายละเอียดของแหวนที่คุณตั้งใจเลือก', 'Every detail, brought together in the ring you have made your own.'],
      '/setting/custom': ['RING DESIGN', 'สร้างแหวนที่เป็นคุณ ด้วยตัวเรือนและรายละเอียดที่เลือกได้', 'Create a ring that feels like you, down to the smallest detail.'],
      '/setting/bespoke': ['BESPOKE RINGS', 'ร่วมออกแบบแหวนชิ้นพิเศษกับทีมผู้เชี่ยวชาญของเรา', 'Shape your vision into a personal ring with our specialists.'],
      '/setting/summary': ['YOUR PERFECT RING', 'ตรวจสอบรายละเอียดของแหวน ก่อนเริ่มต้นเรื่องราวบทใหม่', 'Review your ring, ready for the next chapter of your story.'],
    };
    const details = copy[path] ?? (path.endsWith('/summary')
      ? ['YOUR SELECTION', 'ทบทวนรายละเอียดของเครื่องประดับที่คุณเลือก', 'Review the details of your chosen jewelry.']
      : ['JEWELRY DETAILS', 'ค้นพบงานฝีมือและรายละเอียดของเครื่องประดับชิ้นสำคัญ', 'Discover the craftsmanship and details of your chosen piece.']);
    return { title, image, kicker: details[0], description: [details[1], details[2]], ring: image === ringPhoto, position: path === '/custom-jewelry' ? 'right center' : image === ringPhoto ? 'center 60%' : 'center 50%' };
  });
  readonly title = computed(() => this.cover()?.title[this.language.language() === 'th' ? 0 : 1] ?? '');
  readonly description = computed(() => this.cover()?.description[this.language.language() === 'th' ? 0 : 1] ?? '');
}
