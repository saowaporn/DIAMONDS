import { SwipeGallery } from '../swipe-gallery';
import { Component, ElementRef, computed, effect, input, output, signal, viewChild } from '@angular/core';
import { TranslatePipe } from '../i18n/translate.pipe';

export interface ProductGalleryImage { key: string; label: string; src: string }

@Component({
  selector: 'app-product-gallery', standalone: true, imports: [TranslatePipe, SwipeGallery],
  templateUrl: './product-gallery.html',
})
export class ProductGallery {
  readonly imageElement = viewChild<ElementRef<HTMLImageElement>>('productImage');
  readonly images = input.required<ProductGalleryImage[]>();
  readonly name = input.required<string>();
  readonly productId = input('');
  readonly imageChanged = output<string>();
  readonly activeKey = signal('front');
  readonly active = computed<ProductGalleryImage | undefined>(() => this.images().find(i => i.key === this.activeKey()) ?? this.images()[0]);
  readonly zoomOrigin = signal('50% 50%');
  readonly isZooming = signal(false);

  constructor() {
    effect(() => { this.productId(); this.activeKey.set('front'); this.onImageMouseLeave(); });
    effect(() => this.imageChanged.emit(this.active()?.src ?? ''));
  }

  step(direction: number): void {
    const images = this.images();
    if (images.length < 2) return;
    const index = images.findIndex(i => i.key === this.active()?.key);
    this.activeKey.set(images[(index + direction + images.length) % images.length].key);
    this.onImageMouseLeave();
  }

  select(key: string): void { this.activeKey.set(key); this.onImageMouseLeave(); }

  onImageMouseMove(event: MouseEvent): void {
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    const px = event.clientX - rect.left;
    this.zoomOrigin.set(`${px / rect.width * 100}% ${(event.clientY - rect.top) / rect.height * 100}%`);
    this.isZooming.set(!(px < 56 || px > rect.width - 56));
  }

  onImageMouseLeave(): void { this.isZooming.set(false); this.zoomOrigin.set('50% 50%'); }
}
