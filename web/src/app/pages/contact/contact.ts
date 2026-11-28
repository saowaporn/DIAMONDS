import { TranslatePipe } from '../../shared/i18n/translate.pipe';
import { Component, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { resolveApiBaseUrl } from '../../shared/api-base-url';

type ContactStatus = 'idle' | 'sending' | 'sent' | 'error';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [TranslatePipe],
  templateUrl: './contact.html',
  styles: `
    :host .contact-2.section { padding-top:28px; }
    .contact-map-column,.contact-form-column { display:flex; }
    .contact-form-column .php-email-form { width:100%; }
    .contact-map-frame { display:block; flex:1; width:100%; min-height:400px; border:0; }
    @media(max-width:991px) { .contact-map-frame { flex:none; height:360px; min-height:0; } }
  `,
})
export class Contact {
  private readonly platformId = inject(PLATFORM_ID);

  readonly name = signal('');
  readonly email = signal('');
  readonly phone = signal('');
  readonly subject = signal(inject(ActivatedRoute).snapshot.queryParamMap.get('subject') ?? '');
  readonly message = signal(inject(ActivatedRoute).snapshot.queryParamMap.get('message') ?? '');
  readonly status = signal<ContactStatus>('idle');
  readonly errorMessage = signal('');

  onNameInput(event: Event): void {
    this.name.set((event.target as HTMLInputElement).value);
  }

  onEmailInput(event: Event): void {
    this.email.set((event.target as HTMLInputElement).value);
  }

  onPhoneInput(event: Event): void {
    this.phone.set((event.target as HTMLInputElement).value);
  }

  onSubjectInput(event: Event): void {
    this.subject.set((event.target as HTMLInputElement).value);
  }

  onMessageInput(event: Event): void {
    this.message.set((event.target as HTMLTextAreaElement).value);
  }

  async submit(): Promise<void> {
    const nameValue = this.name().trim();
    if (!nameValue) {
      this.status.set('error');
      this.errorMessage.set('Please enter your name.');
      return;
    }

    const emailValue = this.email().trim();
    if (!EMAIL_PATTERN.test(emailValue)) {
      this.status.set('error');
      this.errorMessage.set('Please enter a valid email address.');
      return;
    }

    const subjectValue = this.subject().trim();
    if (!subjectValue) {
      this.status.set('error');
      this.errorMessage.set('Please enter a subject.');
      return;
    }

    const messageValue = this.message().trim();
    if (!messageValue) {
      this.status.set('error');
      this.errorMessage.set('Please enter a message.');
      return;
    }

    this.status.set('sending');
    this.errorMessage.set('');

    try {
      const baseUrl = resolveApiBaseUrl(isPlatformBrowser(this.platformId));
      const response = await fetch(`${baseUrl}/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: nameValue,
          email: emailValue,
          phone: this.phone().trim(),
          subject: subjectValue,
          message: messageValue,
        }),
      });

      if (!response.ok) throw new Error('Request failed');
      this.status.set('sent');
    } catch {
      this.status.set('error');
      this.errorMessage.set('Something went wrong sending your message. Please try again.');
    }
  }
}
