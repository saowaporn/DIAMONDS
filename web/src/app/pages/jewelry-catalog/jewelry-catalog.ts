import { PriceRangeFilter } from '../../shared/price-range-filter';
import { ClearFilters } from '../../shared/clear-filters';
import { ProductSelectionHeading, ProductSelectionDetails } from '../../shared/product-selection-presentation';
import { EditorialCover } from '../../shared/editorial-cover';
import { CatalogSort } from '../../shared/catalog-sort';
import { Component, computed, effect, ElementRef, inject, signal, viewChild } from '@angular/core';
import { DOCUMENT, Location } from '@angular/common';
import { productDescription } from '../../shared/product-description';
import { ActivatedRoute, NavigationEnd, Router, RouterLink } from '@angular/router';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { LanguageService } from '../../shared/i18n/language.service';
import { TranslatePipe } from '../../shared/i18n/translate.pipe';
import { JewelryProduct } from '../../shared/content/content-models';
import { JEWELRY_COLORS, JEWELRY_MATERIALS, JewelryConfiguration, JewelrySaleVariant, jewelryColors, jewelryImages, jewelryGallery, jewelryIsRing, jewelryNeedsCenterDiamond, jewelryVariant } from '../../shared/jewelry-order';
import { ProductGallery } from '../../shared/product-gallery/product-gallery';
import { RingSizeSelector, RING_SIZES } from '../../shared/ring-size-selector/ring-size-selector';
import { HintButton } from '../../shared/hint-button/hint-button';
import { COLOR_GUIDE, MATERIAL_GUIDE } from '../../shared/ring-setting-filters';
import { ProductCardContent } from '../../shared/product-card-content';
import { ConsultModal } from '../../shared/consult-modal/consult-modal';
import { FlyToTargetService } from '../../shared/fly-to-target.service';
import { JewelrySalesService } from '../../shared/jewelry-sales.service';
import { JewelryFlowHeader } from '../../shared/jewelry-flow-header';
import { GoodToKnow } from '../../shared/good-to-know/good-to-know';
import { CartService } from '../../shared/cart.service';
import { FavoriteService } from '../../shared/favorite.service';
import { TRUST_BADGES } from '../../shared/trust-badges';
import { SavedRingItem } from '../../shared/saved-ring-item';
import { JEWELRY_CATEGORY_PHOTOS } from '../../shared/jewelry-navigation';
export const JEWELRY_CATEGORIES = [
    { id: 'womens-rings', source: "Women's Rings", th: 'แหวนผู้หญิง', en: "Women's Rings" },
    { id: 'mens-rings', source: "Men's Rings", th: 'แหวนผู้ชาย', en: "Men's Rings" },
    { id: 'couple-rings', source: 'Couple Rings', th: 'แหวนคู่', en: 'Couple Rings' },
    { id: 'necklaces', source: 'Necklace', th: 'สร้อยคอ', en: 'Necklaces' },
    { id: 'earrings', source: 'Earrings', th: 'ต่างหู', en: 'Earrings' },
    { id: 'bracelets', source: 'Bracelets', th: 'สร้อยข้อมือ', en: 'Bracelets' },
];
@Component({ selector: 'app-jewelry-catalog', standalone: true, host: { '(document:pointerdown)': 'closeCategoryOutside($event)' }, imports: [ClearFilters, PriceRangeFilter, ProductSelectionHeading, ProductSelectionDetails, CatalogSort, EditorialCover, RouterLink, TranslatePipe, JewelryFlowHeader, GoodToKnow, ProductGallery, RingSizeSelector, HintButton, ProductCardContent, ConsultModal], templateUrl: './jewelry-catalog.html', styleUrl: './jewelry-catalog.css' })
export class JewelryCatalog {
    private readonly categoryPicker = viewChild<ElementRef<HTMLDetailsElement>>('categoryPicker');
    closeCategoryOutside(event: Event): void {
        const picker = this.categoryPicker()?.nativeElement;
        if (picker?.open && !picker.contains(event.target as Node)) picker.open = false;
    }
    private readonly document = inject(DOCUMENT);
    readonly productDetails = computed(() => productDescription(this.product()?.descriptionHtml ?? '',this.document));
    readonly language = inject(LanguageService);
    private readonly route = inject(ActivatedRoute);
    private readonly router = inject(Router);
    private readonly location = inject(Location);
    private readonly localOptions = signal<Record<string, string | null>>({});
    private readonly sales = inject(JewelrySalesService);
    private readonly cart = inject(CartService);
    private readonly favorites = inject(FavoriteService);
    private readonly fly = inject(FlyToTargetService);
    private readonly gallery = viewChild(ProductGallery);
    private readonly params = toSignal(this.route.paramMap, { initialValue: this.route.snapshot.paramMap });
    private readonly query = toSignal(this.route.queryParamMap, { initialValue: this.route.snapshot.queryParamMap });
    private readonly data = toSignal(this.route.data, { initialValue: this.route.snapshot.data });
    readonly categories = JEWELRY_CATEGORIES;
    readonly allProducts = signal<JewelryProduct[]>([]);
    readonly catalogLoading = signal(true);
    readonly catalogError = signal('');
    get materials() {
        const variants = this.product()?.variants;
        return variants ? JEWELRY_MATERIALS.filter(m => variants.some(v => v.material === m.value)) : JEWELRY_MATERIALS;
    }
    readonly colors = JEWELRY_COLORS;
    readonly trustBadges = TRUST_BADGES;
    readonly ringSizes = RING_SIZES;
    readonly materialGuide = MATERIAL_GUIDE;
    readonly colorGuide = COLOR_GUIDE;
    readonly category = computed(() => {
        const value = this.option('category');
        const aliases: Record<string, string> = { 'wedding-rings-woman': 'womens-rings', 'wedding-rings-man': 'mens-rings', 'women-rings': 'womens-rings', 'men-rings': 'mens-rings' };
        return this.categories.find(c => c.id === (aliases[value || ''] || value));
    });
    readonly categoryCover = computed(() => {
        const id = this.category()?.id;
        return id ? JEWELRY_CATEGORY_PHOTOS[id].src : '/assets/editorial/worn-jewelry-v1.jpg';
    });
    readonly categoryCoverPosition = computed(() => ({
        'womens-rings': '50% 60%', 'mens-rings': '50% 60%', 'couple-rings': '50% 55%',
        necklaces: '50% 65%', earrings: '50% 60%', bracelets: '50% 50%',
    } as Record<string, string>)[this.category()?.id ?? ''] ?? 'center 55%');
    readonly product = computed(() => this.allProducts().find(p => p.id === this.params().get('id')));
    readonly isDetail = computed(() => this.params().has('id'));
    readonly directOrder = computed(() => (this.product()?.category ?? this.category()?.source) === 'Bracelets');
    readonly isSummary = computed(() => this.data()['summary'] === true || (this.isDetail() && this.directOrder()));
    readonly material = computed(() => {
        const variants = this.product()?.variants;
        const explicit = variants?.find(v => v.id === this.option('variant'));
        if (explicit) return explicit.material;
        const requested = this.option('material');
        if (variants) return variants.find(v => v.material === requested)?.material
            ?? (variants.find(v => v.available) || variants[0])?.material ?? '';
        return this.materials.find(m => m.value === requested)?.value ?? 'silver';
    });
    readonly colorFilter = computed(() => this.colors.find(c => c.value === this.option('color'))?.value ?? 'yellow');
    readonly hasColorFilter = computed(()=>!!this.option('color'));
    readonly selectedColors = computed(()=>this.colors.filter(c=>this.option('color')?.split(',').includes(c.value)).map(c=>c.value));
    toggleColor(value:string):void {
        const colors=this.selectedColors();
        this.updateQuery('color',(colors.includes(value)?colors.filter(c=>c!==value):[...colors,value]).join(',')||null);
    }
    readonly color = computed(() => {
        const explicit = this.product()?.variants?.find(v => v.id === this.option('variant'));
        if (explicit) return explicit.color;
        if (this.material() === 'platinum') return 'platinum';
        const available = this.product() ? jewelryColors(this.product()!) : [];
        const variants = this.product()?.variants?.filter(v => v.material === this.material());
        if (variants?.length) return variants.find(v => this.option('color') !== null && v.color === this.colorFilter())?.color
            ?? (variants.find(v => v.available) || variants[0]).color;
        return available.find(c => c === this.colorFilter()) ?? available[0] ?? '';
    });
    readonly hasSizedVariants = computed(() => !!this.product()?.variants?.some(v => v.size));
    readonly size = computed(() => {
        const size = this.product()?.variants?.find(v => v.id === this.option('variant'))?.size || this.option('size') || '';
        const sizes = this.product()?.variants?.flatMap(v => v.size ? [v.size] : []);
        return (sizes?.length ? sizes : this.ringSizes).includes(size) ? size : '';
    });
    readonly sort = computed(() => this.option('sort') ?? 'featured');
    readonly minPrice = computed(() => this.priceBound('minPrice'));
    clearFilters():void {
        for(const key of ['category','material','color','minPrice','maxPrice','sort','variant','size']) this.updateQuery(key,null);
    }
    readonly maxPrice = computed(() => this.priceBound('maxPrice'));
    readonly priceLimit = computed(() => Math.max(2000000,...this.allProducts().flatMap(p=>p.variants?.map(v=>v.amount)??[p.price??0])));
    setPriceRange(range:{min:number;max:number}):void {
        this.updateQuery('minPrice',range.min === 0 ? null : String(range.min));
        this.updateQuery('maxPrice',range.max === this.priceLimit() ? null : String(range.max));
    }
    private priceBound(key: string): number | null {
        const value=this.option(key);
        if (!value?.trim()) return null;
        const amount=Number(value);
        return Number.isFinite(amount) && amount >= 0 ? amount : null;
    }
    private withinPrice(amount: number | null): boolean {
        return amount === null ? this.minPrice() === null && this.maxPrice() === null
            : (this.minPrice() === null || amount >= this.minPrice()!) && (this.maxPrice() === null || amount <= this.maxPrice()!);
    }
    setPriceBound(key: 'minPrice' | 'maxPrice', value: string): void {
        const amount=Number(value);
        this.updateQuery(key,value.trim() && Number.isFinite(amount) && amount >= 0 ? String(amount) : null);
    }
    readonly products = computed(() => {
        const products = this.allProducts().filter(p => !this.category() || p.category === this.category()?.source);
        return this.sort() === 'featured' ? products : [...products].sort((a, b) => a.price === null ? (b.price === null ? 0 : 1) : b.price === null ? -1 : this.sort() === 'price-asc' ? a.price - b.price : b.price - a.price);
    });
    readonly selectedMaterials = computed(() => {
        const value = this.option('material');
        return value === null ? [] : this.materials.filter(m => value.split(',').includes(m.value)).map(m => m.value);
    });
    readonly cards = computed(() => this.products().flatMap(product => {
        if (product.variants) {
            const matches = product.variants.filter(v => this.withinPrice(v.amount)
                && (!this.selectedMaterials().length || this.selectedMaterials().includes(v.material))
                && (!this.selectedColors().length || this.selectedColors().includes(v.color) || (v.color === 'platinum' && this.selectedColors().includes('white'))));
            const variant = matches.find(v => v.available) || matches[0];
            return variant ? [{ product, material: variant.material }] : [];
        }
        const materials = this.selectedMaterials().length ? this.selectedMaterials() : this.materials.map(m => m.value);
        return materials.filter(material => this.withinPrice(product.price) && (!this.selectedColors().length || this.selectedColors().some(color=>jewelryColors(product).includes(material === 'platinum' ? 'white' : color)))).map(material => ({product, material}));
    }));
    readonly images = computed(() => this.product() ? jewelryImages(this.product()!, this.color()) : []);
    readonly galleryImages = computed(() => this.product() ? jewelryGallery(this.product()!, this.color()) : []);
    readonly gallerySelection = signal('');
    readonly activeImage = computed(() => this.galleryImages().some(i => i.src === this.gallerySelection()) ? this.gallerySelection() : this.galleryImages()[0]?.src ?? '');
    private readonly legacyVariants = signal<JewelrySaleVariant[]>([]);
    readonly variants = computed(() => this.product()?.variants ?? this.legacyVariants());
    readonly pricingStatus = signal<'loading' | 'ready' | 'quote' | 'error'>('loading');
    readonly configuration = computed<JewelryConfiguration>(() => ({ productId: this.product()?.id ?? '', material: this.material(), color: this.color(), ...(this.option('variant') ? { variantId: this.option('variant')! } : {}), ...(this.isRing() ? { size: this.size() } : this.option('size') ? { size: this.option('size')! } : {}) }));
    readonly saleVariant = computed(() => jewelryVariant(this.variants(), this.configuration()));
    readonly isRing = computed(() => !!this.product() && jewelryIsRing(this.product()!));
    readonly requiresCenterDiamond = computed(() => !!this.product() && jewelryNeedsCenterDiamond(this.product()!));
    readonly validConfiguration = computed(() => !!this.product() && (this.product()?.shopifyHandle ? !!this.saleVariant() : !!this.color()) && (!this.isRing() || !!this.size()));
    readonly readyForPayment = computed(() => this.validConfiguration() && !!this.saleVariant() && !this.requiresCenterDiamond());
    readonly configuredVariant = computed(() => this.variants().find(v => this.option('variant') ? v.id === this.option('variant') :
        v.material === this.material() && v.color === this.color() && (!v.size || v.size === this.size())));
    readonly shopifyOptions = computed(() => {
        const groups = new Map<string, Set<string>>();
        for (const variant of this.product()?.variants ?? []) {
            for (const option of variant.selectedOptions ?? []) {
                if (option.value === 'Default Title') continue;
                if (!groups.has(option.name)) groups.set(option.name, new Set());
                groups.get(option.name)!.add(option.value);
            }
        }
        return [...groups].map(([name, values]) => ({ name, values: [...values] }));
    });
    readonly selectionGroups = computed(() => (['Color', 'Material'] as const).map(name => {
        const source = this.shopifyOptions().find(group => name === 'Color' ? /^(colou?r|สี)$/i.test(group.name) : /^(material|metal|วัสดุ)$/i.test(group.name));
        const key = name === 'Color' ? 'color' : 'material';
        const values = source ? source.values.map(value => ({value,label:value,swatch:this.optionSwatch(name,value)}))
            : name === 'Material' ? this.materials.map(m => ({value:m.value,label:m.label,swatch:''}))
            : this.productColors().map(c => ({value:c.value,label:c.label,swatch:this.optionSwatch('Color',c.label)}));
        return {name,key,source:source?.name ?? '',values};
    }));
    readonly availableRingSizes = computed(() => {
        const sizes = [...new Set(this.product()?.variants?.flatMap(v => v.size ? [v.size] : []) ?? [])];
        return sizes.length ? sizes : this.ringSizes;
    });
    choiceSelected(group: {key:string;source:string}, value: string): boolean {
        return group.source ? this.selectedOption(group.source) === value : (group.key === 'material' ? this.material() : this.color()) === value;
    }
    chooseOption(group: {key:string;source:string}, value: string): void {
        if (group.source) this.selectOption(group.source,value);
        else this.updateQuery(group.key,value);
    }
    readonly displayPrice = computed(() => this.configuredVariant()?.amount ?? this.saleVariant()?.amount ?? this.product()?.price ?? null);
    readonly displayPriceText = computed(() => this.displayPrice() ? `${this.language.translate('THB')} ${this.displayPrice()!.toLocaleString('th-TH')}` : this.language.translate('Quotation required'));
    readonly added = signal(false);
    readonly saved = signal(false);
    private readonly addedCartId = signal<string | null>(null);
    private readonly addedFavoriteId = signal<string | null>(null);
    readonly editId = computed(() => this.option('cartItemId') ?? this.addedCartId());
    readonly favoriteId = computed(() => this.option('favoriteItemId') ?? this.addedFavoriteId());
    readonly productColors = computed(() => this.colors.filter(c => this.product()?.variants
        ? this.product()!.variants!.some(v => v.material === this.material() && v.color === c.value)
        : !!this.product() && jewelryColors(this.product()!).includes(c.value)));
    readonly selectionParams = computed(() => ({ material: this.material(), color: this.color(), size: this.size() || null, variant: this.option('variant'), cartItemId: this.editId(), favoriteItemId: this.favoriteId() }));
    readonly changeParams = computed(() => ({...this.selectionParams(),from:'summary'}));
    readonly continueButtonLabel = computed(() => this.option('from') === 'summary' ? 'Save Changes' : 'Select This Setting');
    readonly summaryText = computed(() => `${this.product()?.name ?? ''}\n${this.label('วัสดุ', 'Material')}: ${this.material().toUpperCase()}\n${this.label('สี', 'Color')}: ${this.colorLabel(this.color())}${this.isRing() ? '\n' + this.label('ไซส์แหวน', 'Ring size') + ': ' + this.size() : ''}\n${this.readyForPayment() ? this.label('ราคา', 'Price') + ': THB ' + this.displayPrice() : this.label('กรุณายืนยันราคาและรายละเอียดก่อนสั่งผลิต', 'Please confirm the quotation and specifications before production.')}`);
    readonly quoteParams = computed(() => ({ subject: this.product()?.name ?? '', message: this.summaryText() }));
    readonly description = computed(() => {
        const p = this.product();
        if (!p)
            return '';
        if (p.category === 'Earrings')
            return this.label('ต่างหูแบบ ' + p.name + ' เลือกสีและวัสดุของตัวเรือนให้เข้ากับสไตล์ของคุณ โปรดยืนยันขนาด จำนวนชิ้น และรายละเอียดเพชรกับทีมงานก่อนสั่งผลิต', p.name + ' earrings. Choose your preferred metal and color; confirm dimensions, quantity and diamond specifications with our team before production.');
        if (p.category === 'Necklace')
            return this.label('สร้อยคอแบบ ' + p.name + ' เลือกสีและวัสดุที่ต้องการ พร้อมปรึกษาเรื่องความยาวสร้อย ขนาดจี้ และรายละเอียดเพชรก่อนสั่งผลิต', p.name + ' necklace. Select your metal and color, then confirm chain length, pendant dimensions and diamond specifications before production.');
        if (p.category === 'Bracelets')
            return this.label('สร้อยข้อมือแบบ ' + p.name + ' เลือกสีและวัสดุของตัวเรือน พร้อมยืนยันความยาวรอบข้อมือ ตัวล็อก และรายละเอียดเพชรกับทีมงาน', p.name + ' bracelet. Choose your metal and color, and confirm wrist length, clasp and diamond specifications with our team.');
        return this.label('แหวนแบบ ' + p.name + ' เลือกวัสดุ สี และไซส์แหวนตามที่ต้องการ รายละเอียดน้ำหนักเพชรและตัวเรือนจะได้รับการยืนยันก่อนสั่งผลิต', p.name + ' ring. Select your metal, color and ring size. Diamond weight and setting specifications are confirmed before production.');
    });
    readonly categoryLabel = computed(() => {
        const category = this.categories.find(c => c.source === this.product()?.category);
        return category?.[this.language.language()] ?? '';
    });
    constructor() {
        // Local filter edits use replaceState. When a real navigation selects a
        // different category, the new URL must win over those previous edits.
        this.router.events.pipe(takeUntilDestroyed()).subscribe(event => {
            if (event instanceof NavigationEnd) this.localOptions.set({});
        });
        void this.loadCatalog();
        effect(onCleanup => {
            const product = this.product();
            this.localOptions.set({});
            let cancelled = false;
            onCleanup(() => { cancelled = true; });
            this.legacyVariants.set([]);
            this.added.set(false);
            this.saved.set(false);
            this.addedCartId.set(null);
            this.addedFavoriteId.set(null);
            if (!product)
                return;
            this.pricingStatus.set('loading');
            if (product.variants) {
                this.pricingStatus.set(product.variants.length ? 'ready' : 'quote');
                return;
            }
            this.sales.variants(product.id).then(variants => { if (!cancelled) {
                this.legacyVariants.set(variants);
                this.pricingStatus.set(variants.length ? 'ready' : 'quote');
            } }).catch(() => { if (!cancelled)
                this.pricingStatus.set('error'); });
        });
    }
    async loadCatalog(): Promise<void> {
        this.catalogLoading.set(true);
        this.catalogError.set('');
        try {
            const aliases: Record<string, string> = { 'Wedding Rings - Woman': "Women's Rings", 'Wedding Rings - Man': "Men's Rings" };
            this.allProducts.set((await this.sales.products()).filter(product => product.category !== 'Engagement Rings').map(product => ({ ...product, category: aliases[product.category] || product.category })));
        }
        catch (error) { this.catalogError.set(error instanceof Error ? error.message : 'Could not load jewelry.'); }
        finally { this.catalogLoading.set(false); }
    }
    selectVariant(id: string): void {
        const variant = this.variants().find(v => v.id === id);
        if (!variant) return;
        this.updateQuery('material', variant.material);
        this.updateQuery('color', variant.color);
        this.updateQuery('size', variant.size || null);
        this.updateQuery('variant', id);
    }
    selectedOption(name: string): string {
        return this.configuredVariant()?.selectedOptions?.find(o => o.name === name)?.value ?? '';
    }
    selectOption(name: string, value: string): void {
        const current = this.configuredVariant()?.selectedOptions ?? [];
        const candidates = this.variants().filter(v => v.selectedOptions?.some(o => o.name === name && o.value === value));
        const score = (variant: JewelrySaleVariant) => current.filter(o => o.name !== name &&
            variant.selectedOptions?.some(next => next.name === o.name && next.value === o.value)).length;
        candidates.sort((a, b) => score(b) - score(a) || Number(b.available) - Number(a.available));
        if (candidates[0]?.id) this.selectVariant(candidates[0].id);
    }
    optionAvailable(name: string, value: string): boolean {
        const current = this.configuredVariant()?.selectedOptions ?? [];
        return this.variants().some(v => v.available && v.selectedOptions?.some(o => o.name === name && o.value === value) &&
            current.every(o => o.name === name || v.selectedOptions?.some(next => next.name === o.name && next.value === o.value)));
    }
    optionSwatch(name: string, value: string): string {
        if (!/colou?r|สี/i.test(name)) return '';
        if (/rose|pink/i.test(value)) return '#d9b4a2';
        if (/silver|white|platinum/i.test(value)) return '#d9d9d7';
        if (/gold|yellow/i.test(value)) return '#cfb47b';
        return '';
    }
    variantLabel(variant: JewelrySaleVariant): string {
        return variant.selectedOptions?.filter(o => o.value !== 'Default Title').map(o => `${o.name}: ${o.value}`).join(' / ')
            || `${variant.material} ${variant.color}`.trim() || this.product()?.name || '';
    }
    optionVariantId(): string { return this.option('variant') || this.saleVariant()?.id || ''; }
    label(th: string, en: string): string { return this.language.language() === 'th' ? th : en; }
    colorLabel(value: string): string { return this.language.translate(value === 'platinum' ? 'Platinum' : this.colors.find(c => c.value === value)?.label ?? 'Color'); }
    materialLabel(material = this.material()): string { return this.language.translate(this.materials.find(m => m.value === material)?.label ?? 'Material'); }
    toggleMaterial(material: string): void {
        const selected = new Set(this.selectedMaterials());
        if (selected.has(material)) selected.delete(material); else selected.add(material);
        this.updateQuery('material', Array.from(selected).join(','));
    }
    private option(key: string): string | null {
        const options = this.localOptions();
        return Object.prototype.hasOwnProperty.call(options,key) ? options[key] : this.query().get(key);
    }
    updateQuery(key: string, value: string | null): void {
        if (key !== 'variant') this.localOptions.update(options => ({...options,variant:null}));
        this.localOptions.update(options => ({...options,[key]:value}));
        const [path, search = ''] = this.location.path().split('?');
        const params = new URLSearchParams(search);
        if (key !== 'variant') params.delete('variant');
        if (value === null) params.delete(key); else params.set(key,value);
        this.location.replaceState(path,params.toString());
        this.added.set(false);
    }
    cardParams(p: JewelryProduct, material = this.material()) {
        if (p.variants) {
            const variants = p.variants.filter(v => this.withinPrice(v.amount) && (!this.selectedMaterials().length || this.selectedMaterials().includes(v.material)) && (!this.selectedColors().length || this.selectedColors().includes(v.color) || (v.color==='platinum' && this.selectedColors().includes('white'))));
            const variant = variants.find(v => v.material === material && v.color === this.colorFilter() && v.available)
                || variants.find(v => v.material === material && v.available) || variants.find(v => v.available) || variants[0];
            const retainVariant = p.category === 'Bracelets' || (!jewelryIsRing(p) && (this.minPrice() !== null || this.maxPrice() !== null));
            return { material: variant?.material || '', color: variant?.color || '', ...(retainVariant && variant?.id ? { variant: variant.id, size: variant.size } : {}) };
        }
        return { material, color: material === 'platinum' ? 'platinum' : this.selectedColors().find(c=>jewelryColors(p).includes(c)) || jewelryColors(p)[0] || this.colorFilter() };
    }
    cardRoute(p: JewelryProduct): string[] {
        return p.category === 'Bracelets' ? ['/jewelry/design', p.id, 'summary'] : ['/jewelry/design', p.id];
    }
    cardImage(p: JewelryProduct, hover = false, material = this.material()): string { const images = jewelryGallery(p, this.cardParams(p, material).color); return (hover ? images.find(i => i.key === 'top1') : images.find(i => i.key === 'front'))?.src ?? images[0]?.src ?? ''; }
    cardMeta(material = this.material(), product?: JewelryProduct): string {
        if (product?.shopifyHandle) return [material ? this.materialLabel(material) : '', this.cardParams(product, material).color ? this.colorLabel(this.cardParams(product, material).color) : ''].filter(Boolean).join(' · ');
        return `${this.materialLabel(material)} · ${this.label('สั่งทำ', 'Made to order')}`;
    }
    cardPrice(p: JewelryProduct, material?: string): string {
        const variants = p.variants?.filter(v => (material === undefined || v.material === material)
            && this.withinPrice(v.amount) && (!this.selectedColors().length || this.selectedColors().includes(v.color) || (v.color === 'platinum' && this.selectedColors().includes('white'))));
        const price = variants?.length ? Math.min(...variants.map(v => v.amount)) : p.price;
        return price !== null ? `${this.language.translate('THB')} ${price.toLocaleString('th-TH')}` : this.label('สอบถามราคา','Price on request');
    }
    cardSwatches(p: JewelryProduct, material = this.material()): string[] { return material === 'platinum' ? ['platinum'] : this.availableColors(p).map(c => c.swatch); }
    availableColors(p: JewelryProduct) { return this.colors.filter(c => jewelryColors(p).includes(c.value)); }
    toSummary(): void { if (this.validConfiguration())
        this.router.navigate(['/jewelry/design', this.product()!.id, 'summary'], { queryParams: this.selectionParams() }); }
    private savedItem(): Omit<SavedRingItem, 'id' | 'addedAt'> | null {
        if (!this.validConfiguration() || !this.product())
            return null;
        return { jewelrySnapshot: { ...this.configuration(), ...(this.saleVariant()?.id ? { variantId: this.saleVariant()!.id } : {}) }, requiresQuote: !this.readyForPayment(), settingName: this.product()!.name, settingImage: this.activeImage(), settingMaterialLabel: this.materials.find(m => m.value === this.material())?.label || this.material(), settingColorLabel: this.color() === 'platinum' ? 'Platinum' : this.colors.find(c => c.value === this.color())?.label ?? '', ringSize: this.isRing() ? this.size() : undefined, settingPrice: this.displayPrice() ?? 0, totalPrice: this.displayPrice() ?? 0, diamondTitle: '', diamondImage: '', diamondPrice: 0 };
    }
    addToCart(checkout = false): void {
        const item = this.savedItem();
        if (!item)
            return;
        const id = this.editId();
        if (id) {
            this.cart.update(id, item);
        }
        else {
            const newId = this.cart.add(item);
            this.addedCartId.set(newId);
            if (!checkout)
                this.updateQuery('cartItemId',newId);
        }
        this.added.set(true);
        const image = this.gallery()?.imageElement()?.nativeElement;
        if (image) this.fly.fly(image,this.activeImage(),'bag');
        setTimeout(() => this.added.set(false),2500);
        if (checkout)
            this.router.navigateByUrl('/cart');
    }
    saveFavorite(): void {
        const item = this.savedItem();
        if (!item)
            return;
        const id = this.favoriteId();
        if (id) {
            this.favorites.update(id, item);
        }
        else {
            const newId = this.favorites.add(item);
            this.addedFavoriteId.set(newId);
            this.updateQuery('favoriteItemId',newId);
        }
        this.saved.set(true);
        const image = this.gallery()?.imageElement()?.nativeElement;
        if (image) this.fly.fly(image,this.activeImage(),'favorites');
        setTimeout(() => this.saved.set(false),2500);
    }
}
