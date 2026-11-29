import { Directive, HostListener, output } from '@angular/core';

/** Horizontal touch gestures leave vertical page scrolling and pinch zoom available. */
@Directive({selector:'[appSwipeGallery]',standalone:true,host:{style:'touch-action:pan-y pinch-zoom;'}})
export class SwipeGallery {
 readonly swipeNext=output<void>();
 readonly swipePrevious=output<void>();
 private start: {id:number;x:number;y:number}|null=null;
 @HostListener('pointerdown',['$event']) down(event:PointerEvent):void {
  if(event.pointerType==='mouse'||!event.isPrimary||event.target instanceof Element && event.target.closest('button')) return;
  this.start={id:event.pointerId,x:event.clientX,y:event.clientY};
 }
 @HostListener('pointerup',['$event']) up(event:PointerEvent):void {
  const start=this.start;this.start=null;
  if(!start||start.id!==event.pointerId)return;
  const dx=event.clientX-start.x,dy=event.clientY-start.y;
  if(Math.abs(dx)<40||Math.abs(dx)<Math.abs(dy)*1.3)return;
  dx<0?this.swipeNext.emit():this.swipePrevious.emit();
 }
 @HostListener('pointercancel') cancel():void {this.start=null;}
}
