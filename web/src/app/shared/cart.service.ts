import { Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { SavedRingItem } from './saved-ring-item';

const CART_STORAGE_KEY = 'cartItems';

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly platformId = inject(PLATFORM_ID);

  private get isBrowser(): boolean {
    return isPlatformBrowser(this.platformId);
  }

  private readonly itemsSignal = signal<SavedRingItem[]>(this.readFromStorage());
  readonly items = this.itemsSignal.asReadonly();
  readonly count = computed(() => this.itemsSignal().reduce((sum,item)=>sum+this.quantity(item),0));
  readonly subtotal = computed(() => this.itemsSignal().reduce((sum, item) => sum + this.lineTotal(item), 0));
  quantity(item:SavedRingItem):number {
    return Number.isFinite(item.quantity) ? Math.max(1,Math.min(99,Math.floor(item.quantity!))) : 1;
  }
  lineTotal(item:SavedRingItem):number { return item.totalPrice*this.quantity(item); }
  adjustQuantity(id:string,change:number):void {
    const item=this.itemsSignal().find(item=>item.id===id);
    if(item)this.setQuantity(id,this.quantity(item)+change);
  }
  setQuantity(id:string,value:number):void {
    if(!Number.isFinite(value))return;
    const next=this.itemsSignal().map(item=>item.id===id?{...item,quantity:this.quantity({...item,quantity:value})}:item);
    this.itemsSignal.set(next);this.persist(next);
  }

  add(item: Omit<SavedRingItem, 'id' | 'addedAt'>): string {
    const newItem: SavedRingItem = { ...item, id: crypto.randomUUID(), addedAt: Date.now() };
    const next = [...this.itemsSignal(), newItem];
    this.itemsSignal.set(next);
    this.persist(next);
    return newItem.id;
  }

  update(id: string, item: Omit<SavedRingItem, 'id' | 'addedAt'>): void {
    const next = this.itemsSignal().map((existing) =>
      existing.id === id ? { ...item, quantity:item.quantity??this.quantity(existing), id: existing.id, addedAt: existing.addedAt } : existing,
    );
    this.itemsSignal.set(next);
    this.persist(next);
  }

  remove(id: string): void {
    const next = this.itemsSignal().filter((item) => item.id !== id);
    this.itemsSignal.set(next);
    this.persist(next);
  }

  clear(): void {
    this.itemsSignal.set([]);
    this.persist([]);
  }

  private readFromStorage(): SavedRingItem[] {
    if (!this.isBrowser) return [];
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as SavedRingItem[]) : [];
    } catch {
      return [];
    }
  }

  private persist(items: SavedRingItem[]): void {
    if (!this.isBrowser) return;
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  }
}
