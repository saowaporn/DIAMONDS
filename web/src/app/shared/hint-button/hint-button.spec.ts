import { TestBed } from '@angular/core/testing';
import { HintButton } from './hint-button';

describe('Mobile guide compatibility', () => {
  it('keeps the same small circular superscript trigger inside and outside the jewelry theme',()=>{
    const fixture=TestBed.createComponent(HintButton);fixture.detectChanges();
    const wrapper=document.createElement('div');wrapper.appendChild(fixture.nativeElement);document.body.appendChild(wrapper);
    const button=wrapper.querySelector<HTMLButtonElement>('.tr-hint-btn')!;
    const appearance=()=>{const s=getComputedStyle(button);return [s.width,s.height,s.borderTopWidth,s.borderTopStyle,s.borderRadius,s.fontSize,s.transform,s.color];};
    const plain=appearance();wrapper.className='tr-theme';
    expect(appearance()).toEqual(plain);
    expect(plain.slice(0,6)).toEqual(['11px','11px','1px','solid','50%','8px']);
    button.click();expect(wrapper.querySelector<HTMLDialogElement>('dialog')!.open).toBeTrue();
    wrapper.querySelector<HTMLButtonElement>('.tr-hint-close')!.click();wrapper.remove();fixture.destroy();
  });
  it('opens and closes a guide when native dialog is unavailable, then restores focus and markup', () => {
    const fixture = TestBed.createComponent(HintButton);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    document.body.appendChild(root);
    const dialog = root.querySelector('dialog')!;
    Object.defineProperty(dialog, 'showModal', {value:undefined,configurable:true});
    const trigger = root.querySelector<HTMLButtonElement>('.tr-hint-btn')!;
    trigger.focus();
    trigger.click();
    expect(document.querySelector('.tr-hint-fallback-backdrop dialog')).toBe(dialog);
    expect(dialog.hasAttribute('open')).toBeTrue();
    dialog.dispatchEvent(new KeyboardEvent('keydown', {key:'Escape',bubbles:true}));
    fixture.detectChanges();
    expect(document.querySelector('.tr-hint-fallback-backdrop')).toBeNull();
    expect(root.querySelector('dialog')).toBe(dialog);
    expect(dialog.hasAttribute('open')).toBeFalse();
    expect(document.activeElement).toBe(trigger);
    root.remove();
  });

  it('removes a fallback guide if the page changes while it is open', () => {
    const fixture = TestBed.createComponent(HintButton);
    fixture.detectChanges();
    const dialog = fixture.nativeElement.querySelector('dialog');
    Object.defineProperty(dialog, 'showModal', {value:undefined,configurable:true});
    fixture.componentInstance.openDialog();
    fixture.destroy();
    expect(document.querySelector('.tr-hint-fallback-backdrop')).toBeNull();
  });
});
