import { Component, computed, input, output } from '@angular/core';
import { TranslatePipe } from '../i18n/translate.pipe';
import { HintButton } from '../hint-button/hint-button';

export const RING_SIZES = Array.from({ length: 59 - 44 + 1 }, (_, i) => String(44 + i));

@Component({
  selector: 'app-ring-size-selector', standalone: true, imports: [TranslatePipe, HintButton],
  templateUrl: './ring-size-selector.html',
})
export class RingSizeSelector {
  readonly ringSize = input<string | null>(null);
  readonly selected = output<string>();
  readonly sizes = input<readonly string[]>(RING_SIZES);
  readonly ringSizes = computed(() => this.sizes());
  circumferenceCm(size: string): string { return (Number(size) / 10).toFixed(1); }
}
