import { TranslatePipe } from '../i18n/translate.pipe';
import { Component, ElementRef, input, OnDestroy, viewChild } from '@angular/core';

@Component({
  selector: 'app-hint-button',
  standalone: true,
  imports: [TranslatePipe],
  templateUrl: './hint-button.html',
  styleUrl: './hint-button.css',
})
export class HintButton implements OnDestroy {
  readonly label = input<string>('More info');
  private readonly dialogRef = viewChild<ElementRef<HTMLDialogElement>>('dialogRef');
  private fallbackBackdrop?: HTMLElement;
  private originalParent?: Node;
  private returnFocus?: HTMLElement;

  openDialog(): void {
    const dialog = this.dialogRef()?.nativeElement;
    if (!dialog) return;
    this.returnFocus = dialog.ownerDocument.activeElement as HTMLElement;
    if (typeof dialog.showModal === 'function') {
      dialog.showModal();
      return;
    }
    // Older mobile browsers can still open the same guide without native dialog support.
    this.originalParent = dialog.parentNode ?? undefined;
    const backdrop = dialog.ownerDocument.createElement('div');
    backdrop.className = 'tr-hint-fallback-backdrop';
    backdrop.addEventListener('click', event => { if (event.target === backdrop) this.close(); });
    dialog.classList.add('tr-hint-dialog-fallback');
    dialog.setAttribute('open', '');
    dialog.setAttribute('aria-modal', 'true');
    dialog.setAttribute('role', 'dialog');
    backdrop.appendChild(dialog);
    dialog.ownerDocument.body.appendChild(backdrop);
    this.fallbackBackdrop = backdrop;
    dialog.querySelector<HTMLButtonElement>('button')?.focus();
  }

  close(): void {
    const dialog = this.dialogRef()?.nativeElement;
    if (!dialog) return;
    if (this.fallbackBackdrop) {
      this.originalParent?.appendChild(dialog);
      dialog.removeAttribute('open');
      dialog.removeAttribute('aria-modal');
      dialog.classList.remove('tr-hint-dialog-fallback');
      this.fallbackBackdrop.remove();
      this.fallbackBackdrop = undefined;
      this.originalParent = undefined;
    } else if (dialog.open && typeof dialog.close === 'function') dialog.close();
    this.returnFocus?.focus({ preventScroll: true });
    this.returnFocus = undefined;
  }

  ngOnDestroy(): void { this.close(); }

  onBackdropClick(event: MouseEvent): void {
    if (event.target === this.dialogRef()?.nativeElement) {
      this.close();
    }
  }
}
