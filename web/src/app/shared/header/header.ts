import { TranslatePipe } from '../i18n/translate.pipe';
import { AfterViewInit, Component, DestroyRef, ElementRef, HostListener, inject, signal, viewChild } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { JEWELRY_NAVIGATION } from '../jewelry-navigation';
import { VendorLibsService } from '../vendor-libs.service';
import { CartService } from '../cart.service';
import { FavoriteService } from '../favorite.service';
import { LanguageService } from '../i18n/language.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [TranslatePipe, RouterLink, RouterLinkActive],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header implements AfterViewInit {
  private readonly announcementSlider = viewChild<ElementRef<HTMLElement>>('announcementSlider');
  private readonly jewelryMenu = viewChild<ElementRef<HTMLElement>>('jewelryMenu');
  private readonly jewelryTrigger = viewChild<ElementRef<HTMLButtonElement>>('jewelryTrigger');
  readonly jewelryCategories = JEWELRY_NAVIGATION;
  readonly jewelryMenuOpen = signal(false);
  readonly jewelryHoverDismissed = signal(false);
  readonly currentPath = signal(inject(Router).url.split(/[?#]/)[0]);
  private jewelryCloseTimer?: ReturnType<typeof setTimeout>;

  readonly cart = inject(CartService);
  readonly favorites = inject(FavoriteService);
  readonly router = inject(Router);
  readonly language = inject(LanguageService);

  jewelryActive(): boolean {
    return this.currentPath() === '/jewelry' || this.currentPath().startsWith('/jewelry/design/');
  }

  engagementActive(): boolean {
    return ['/jewelry/engagement-ring', '/jewelry/setting-detail', '/jewelry/diamond-selection', '/jewelry/engagement-summary'].includes(this.currentPath());
  }

  constructor(private readonly vendorLibs: VendorLibsService) {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.jewelryCloseTimer));
    this.router.events.pipe(takeUntilDestroyed()).subscribe(event => {
      if (event instanceof NavigationEnd) {
        this.currentPath.set(event.urlAfterRedirects.split(/[?#]/)[0]);
        this.closeJewelryMenu();
      }
    });
  }

  openJewelryMenu(): void {
    clearTimeout(this.jewelryCloseTimer);
    this.jewelryHoverDismissed.set(false);
    this.jewelryMenuOpen.set(true);
  }

  toggleJewelryMenu(): void {
    if (this.jewelryMenuOpen()) this.closeJewelryMenu();
    else this.openJewelryMenu();
  }

  closeJewelryMenu(): void {
    clearTimeout(this.jewelryCloseTimer);
    this.jewelryHoverDismissed.set(true);
    this.jewelryMenuOpen.set(false);
  }

  onJewelryPointerEnter(event: PointerEvent): void {
    if (event.pointerType === 'mouse') this.openJewelryMenu();
  }

  onJewelryPointerLeave(event: PointerEvent): void {
    if (event.pointerType === 'mouse') {
      clearTimeout(this.jewelryCloseTimer);
      this.jewelryCloseTimer = setTimeout(() => this.closeJewelryMenu(), 180);
    }
  }

  onJewelryFocusOut(event: FocusEvent): void {
    if (!this.jewelryMenu()?.nativeElement.contains(event.relatedTarget as Node | null)) this.closeJewelryMenu();
  }

  onJewelryEscape(event: Event): void {
    if (!this.jewelryMenuOpen()) return;
    event.preventDefault();
    event.stopPropagation();
    this.closeJewelryMenu();
    this.jewelryTrigger()?.nativeElement.focus();
  }

  @HostListener('document:pointerdown', ['$event'])
  onOutsidePointerDown(event: PointerEvent): void {
    if (!this.jewelryMenu()?.nativeElement.contains(event.target as Node | null)) this.closeJewelryMenu();
  }

  ngAfterViewInit(): void {
    const sliderEl = this.announcementSlider()?.nativeElement;
    if (sliderEl) {
      this.vendorLibs.createSwiper(sliderEl, {
        loop: true,
        speed: 600,
        autoplay: { delay: 5000 },
        slidesPerView: 1,
        direction: 'vertical',
        effect: 'slide',
      });
    }

    this.vendorLibs.initMobileNavigation();
  }
}
