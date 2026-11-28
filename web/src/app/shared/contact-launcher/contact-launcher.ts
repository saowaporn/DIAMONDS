import { Component, ElementRef, HostListener, inject, signal, viewChild } from '@angular/core';
import { CONTACT_CHANNELS } from '../contact-channels';
import { TranslatePipe } from '../i18n/translate.pipe';

@Component({ selector: 'app-contact-launcher', standalone: true, imports: [TranslatePipe],
  styleUrl: './contact-launcher.css', template: `
  <div class="contact-launcher" (keydown.escape)="close(true)">
    <button #trigger type="button" class="contact-launcher-toggle" aria-controls="contact-channels" [attr.aria-expanded]="open()" [attr.aria-label]="'Contact Us' | translate" (click)="open.set(!open())">
      <i [class]="open() ? 'bi bi-x-lg' : 'bi bi-chat-dots'" aria-hidden="true"></i>
    </button>
    @if (open()) {
      <nav id="contact-channels" class="contact-channel-panel" [attr.aria-label]="'Contact Us' | translate">
        @for (channel of channels; track channel.name) {
          <a [href]="channel.href" [attr.target]="channel.href.startsWith('https:') ? '_blank' : null" rel="noopener noreferrer" (click)="close()">
            <i [class]="'bi bi-' + channel.icon" aria-hidden="true"></i><span>{{ channel.name | translate }}</span>
          </a>
        }
      </nav>
    }
  </div>` })
export class ContactLauncher {
  readonly channels = CONTACT_CHANNELS;
  readonly open = signal(false);
  private readonly host: ElementRef<HTMLElement> = inject(ElementRef);
  private readonly trigger = viewChild<ElementRef<HTMLButtonElement>>('trigger');
  close(focus = false): void { this.open.set(false); if (focus) this.trigger()?.nativeElement.focus(); }
  @HostListener('document:pointerdown', ['$event'])
  outside(event: PointerEvent): void { if (!this.host.nativeElement.contains(event.target as Node)) this.close(); }
}
