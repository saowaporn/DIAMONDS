import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { resolveApiBaseUrl } from './api-base-url';
import { JewelrySaleVariant } from './jewelry-order';
import { JewelryProduct } from './content/content-models';
@Injectable({ providedIn: 'root' })
export class JewelrySalesService {
    private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
    private readonly cache = new Map<string, Promise<JewelrySaleVariant[]>>();
    async products(): Promise<JewelryProduct[]> {
        if (!this.isBrowser) return [];
        const response = await fetch(`${resolveApiBaseUrl(true)}/shopify/jewelry`);
        if (!response.ok) throw new Error('Could not load jewelry from Shopify. Please try again.');
        const payload = await response.json() as { data?: JewelryProduct[] };
        if (!Array.isArray(payload.data)) throw new Error('Invalid Shopify catalog response.');
        return payload.data;
    }
    async variants(id: string): Promise<JewelrySaleVariant[]> {
        if (!this.isBrowser)
            return [];
        if (!this.cache.has(id)) {
            const request = fetch(`${resolveApiBaseUrl(true)}/shopify/jewelry/${encodeURIComponent(id)}`)
                .then(async (response) => {
                if (!response.ok)
                    throw new Error('Jewelry pricing unavailable');
                const payload = await response.json() as {
                    variants?: JewelrySaleVariant[];
                };
                return Array.isArray(payload.variants) ? payload.variants : [];
            }).catch(error => { this.cache.delete(id); throw error; });
            this.cache.set(id, request);
        }
        return this.cache.get(id)!;
    }
}
