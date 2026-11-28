import { TranslatePipe } from '../i18n/translate.pipe';
import { Component } from '@angular/core';

@Component({
  selector: 'app-good-to-know',
  standalone: true,
  imports: [TranslatePipe],
  templateUrl: './good-to-know.html',
})
export class GoodToKnow {}
