import { TranslatePipe } from '../i18n/translate.pipe';
import { Component, computed, inject } from '@angular/core';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map } from 'rxjs';
import { CONTACT_CHANNELS } from '../contact-channels';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [TranslatePipe, RouterLink],
  templateUrl: './footer.html',
})
export class Footer {
  readonly channels = CONTACT_CHANNELS;
  private readonly router = inject(Router);
  private readonly url = toSignal(this.router.events.pipe(filter(event => event instanceof NavigationEnd), map(() => this.router.url)), { initialValue: this.router.url });
  readonly isCustomJewelry = computed(() => this.url().split(/[?#]/)[0] === '/custom-jewelry');
}
