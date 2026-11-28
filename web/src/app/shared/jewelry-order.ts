import { JewelryProduct } from './content/content-models';
import { RING_SETTING_MATERIALS } from './ring-setting-filters';
import type { ProductGalleryImage } from './product-gallery/product-gallery';
export interface JewelryConfiguration {
    variantId?: string;
    productId: string;
    material: string;
    color: string;
    size?: string;
}
export interface JewelrySaleVariant {
    id?: string;
    selectedOptions?: Array<{ name: string; value: string }>;
    size?: string;
    material: string;
    color: string;
    amount: number;
    currency: string;
    available: boolean;
}
export const JEWELRY_MATERIALS = RING_SETTING_MATERIALS;
export const JEWELRY_COLORS = [
    { value: 'yellow', swatch: 'gold', label: 'Yellow Gold' },
    { value: 'rose', swatch: 'pink_gold', label: 'Pink Gold' },
    { value: 'white', swatch: 'white_gold', label: 'White Gold' },
];
export function jewelryColors(product: JewelryProduct): string[] {
    if (product.variants) return [...new Set(product.variants.map(v => v.color).filter(Boolean))];
    return JEWELRY_COLORS.map(c => c.value).filter(color => product.images.some(i => jewelryImageColor(i) === color));
}
export function jewelryImageColor(image: JewelryProduct['images'][number]): string {
    if (image.color) return image.color;
    for (const name of [image.src.split('?')[0].split('/').pop() ?? '', image.name].map(s => s.toLowerCase())) {
        if (/white|18kw|wg\d/.test(name)) return 'white';
        if (/rose|pink|rg\d/.test(name)) return 'rose';
        if (/yellow|gold|18ky|yg\d/.test(name)) return 'yellow';
    }
    return '';
}
export function jewelryImages(product: JewelryProduct, color: string): JewelryProduct['images'] {
    const imageColor = color === 'platinum' ? 'white' : color;
    const images = product.images.filter(i => jewelryImageColor(i) === imageColor || !jewelryImageColor(i));
    return images.length ? images : product.images.slice(0, 1);
}
export function jewelryGallery(product: JewelryProduct, color: string): ProductGalleryImage[] {
    const images = jewelryImages(product, color);
    const buckets = {front: [] as string[], side: [] as string[], top: [] as string[], other: [] as string[]};
    for (const image of images) {
        const name = image.name.toLowerCase();
        if (/front/.test(name)) buckets.front.push(image.src);
        else if (/side|additional/.test(name)) buckets.side.push(image.src);
        else if (/top/.test(name)) buckets.top.push(image.src);
        else buckets.other.push(image.src);
    }
    const result: ProductGalleryImage[] = [];
    const append = (key: keyof typeof buckets, label: string) => buckets[key].forEach((src, index) => result.push({
        key: key === 'top' ? `top${index + 1}` : index ? `${key}${index + 1}` : key,
        label: key === 'top' ? `Top ${index + 1}` : index ? `${label} ${index + 1}` : label,
        src,
    }));
    append('front', 'Front');
    if (buckets.front.length) { append('side', 'Side'); append('top', 'Top'); }
    else { append('top', 'Top'); append('side', 'Side'); }
    append('other', 'Additional image');
    return result;
}
export function jewelryIsRing(product: JewelryProduct): boolean { return /Rings/.test(product.category); }
export function jewelryNeedsCenterDiamond(product: JewelryProduct): boolean { return product.category === 'Engagement Rings'; }
export function jewelryVariant(variants: JewelrySaleVariant[], selection: JewelryConfiguration): JewelrySaleVariant | undefined {
    return variants.find(v => (!selection.variantId || v.id === selection.variantId) && v.material === selection.material && v.color === selection.color && (!v.size || v.size === selection.size) && v.available && v.currency === 'THB' && Number.isFinite(v.amount) && v.amount > 0);
}
