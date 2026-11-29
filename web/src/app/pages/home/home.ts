import { TranslatePipe } from '../../shared/i18n/translate.pipe';
import { Component, computed, inject } from '@angular/core';
import { LanguageService } from '../../shared/i18n/language.service';
import { RouterLink } from '@angular/router';
import { JEWELRY_NAVIGATION, JEWELRY_CATEGORY_PHOTOS } from '../../shared/jewelry-navigation';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [TranslatePipe, RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  private readonly language = inject(LanguageService);
  readonly heroHeading = computed(() => {
    const title = this.language.translate('Create Your Perfect Piece');
    const word = this.language.language() === 'th' ? 'สมบูรณ์แบบ' : 'Perfect Piece';
    const [before, after = ''] = word ? title.split(word) : [title];
    return { before, word, after };
  });
  readonly promises = [
    { title: 'A diamond choice you understand', text: 'Compare natural and lab-grown diamonds, understand the 4Cs, and choose what matters to you.', path: 'M3 8l4-5h10l4 5-9 13L3 8zm0 0h18M7 3l5 18 5-18' },
    { title: 'Your style, in every detail', text: 'Shape your piece through your choice of diamond, precious metal and setting, with guidance along the way.', path: 'M12 20h9M16 3a2.1 2.1 0 013 3L8 17l-4 1 1-4L16 3z' },
    { title: 'Clarity before commitment', text: 'Review the specifications, design and quotation with our team before confirming your order.', path: 'M9 3h6l1 2h3v16H5V5h3l1-2zm0 0v4h6V3M8 12l2 2 5-5M8 18h8' },
    { title: 'Care beyond the moment', text: 'Find clear guidance on delivery, warranty and after-sales care, with a team you can contact.', path: 'M12 3l8 3v6c0 5-8 9-8 9s-8-4-8-9V6l8-3zm-4 9l3 3 5-6' },
  ];
  readonly categories = JEWELRY_NAVIGATION.map(category => ({ ...category, image: JEWELRY_CATEGORY_PHOTOS[category.id].src, position: JEWELRY_CATEGORY_PHOTOS[category.id].position }));
}
