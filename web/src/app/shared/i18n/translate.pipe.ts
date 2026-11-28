import { inject, Pipe, PipeTransform } from '@angular/core';
import { LanguageService } from './language.service';

@Pipe({ name: 'translate', standalone: true, pure: false })
export class TranslatePipe implements PipeTransform {
  private readonly language = inject(LanguageService);

  transform(value: unknown): string {
    return value == null ? '' : this.language.translate(String(value));
  }
}

/** For bundled help content only; Angular still sanitizes the resulting HTML. */
@Pipe({ name: 'translateHelpHtml', standalone: true, pure: false })
export class TranslateHelpHtmlPipe implements PipeTransform {
  private readonly language = inject(LanguageService);

  transform(html: string): string {
    return html.replace(/>([^<]+)</g, (_, text: string) => `>${this.language.translate(text)}<`);
  }
}
