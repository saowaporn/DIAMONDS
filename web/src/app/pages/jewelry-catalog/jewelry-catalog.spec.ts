import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { JewelryCatalog } from './jewelry-catalog';
import { JewelrySalesService } from '../../shared/jewelry-sales.service';
import { CartService } from '../../shared/cart.service';
import { FavoriteService } from '../../shared/favorite.service';
import { JewelrySaleVariant, jewelryVariant, jewelryImageColor } from '../../shared/jewelry-order';
import { JEWELRY_PRODUCTS } from '../../shared/content/jewelry-products';
describe('Jewelry ordering flow', () => {
    it('shows only the selected category across all six Shopify jewelry groups and honors material and color filters', async () => {
        const groups: Array<[string,string]> = [["Women's Rings",'womens-rings'],["Men's Rings",'mens-rings'],['Couple Rings','couple-rings'],['Necklace','necklaces'],['Earrings','earrings'],['Bracelets','bracelets']];
        sales.products.and.resolveTo(groups.map(([category,id])=>({id:'qa-'+id,shopifyHandle:'qa-'+id,name:category,category,price:9000,shape:'',source:'Shopify',images:[],variants:[
            {id:'white-'+id,material:'18k',color:'white',amount:9000,currency:'THB',available:true},
            {id:'yellow-'+id,material:'9k',color:'yellow',amount:5000,currency:'THB',available:true},
        ]})));
        const harness=await RouterTestingHarness.create();
        for(const [category,id] of groups){
            const page=await harness.navigateByUrl('/jewelry?category='+id+'&material=18k&color=white',JewelryCatalog);
            await harness.fixture.whenStable();harness.detectChanges();
            expect(page.cards().length).withContext(category).toBe(1);
            expect(page.cards()[0].product.category).withContext(category).toBe(category);
            expect(page.cardParams(page.cards()[0].product,'18k')).withContext(category).toEqual(jasmine.objectContaining({material:'18k',color:'white'}));
            page.toggleColor('white');page.toggleColor('yellow');expect(page.cards().length).withContext(category+' mismatched variant').toBe(0);
            page.toggleMaterial('9k');expect(page.cards().length).withContext(category+' multiselect').toBe(1);
            page.clearFilters();expect(page.cards().length).withContext(category+' reset').toBe(6);
        }
    });
    it('shows bracelet material and color filters and carries the matching variant to direct ordering', async () => {
        const product={id:'bracelet-options',shopifyHandle:'bracelet-options',name:'Bracelet',category:'Bracelets',price:5000,shape:'',source:'Shopify',images:[],variants:[
            {id:'yellow-9k',material:'9k',color:'yellow',amount:5000,currency:'THB',available:true},
            {id:'white-18k',material:'18k',color:'white',amount:9000,currency:'THB',available:true},
        ]};
        sales.products.and.resolveTo([product]);
        const harness=await RouterTestingHarness.create();
        const page=await harness.navigateByUrl('/jewelry?category=bracelets&material=18k&color=white',JewelryCatalog);
        harness.detectChanges();
        expect(harness.routeNativeElement!.querySelectorAll('.tr-tiles-material button').length).toBe(5);
        expect(harness.routeNativeElement!.querySelectorAll('.tr-tiles-color button').length).toBe(3);
        expect(page.cards().length).toBe(1);
        expect(page.cardParams(product,'18k')).toEqual(jasmine.objectContaining({variant:'white-18k',material:'18k',color:'white'}));
        expect(page.cardPrice(product,'18k')).toContain('9,000');
        expect(page.cardRoute(product)).toEqual(['/jewelry/design',product.id,'summary']);
        page.toggleColor('white');page.toggleColor('rose');expect(page.cards().length).toBe(0);
        page.toggleColor('yellow');page.toggleMaterial('9k');expect(page.cards().length).toBe(1);
        expect(page.cardParams(product,'9k').variant).toBe('yellow-9k');
        page.clearFilters();expect(page.cards().length).toBe(1);
        expect(page.selectedMaterials()).toEqual([]);expect(page.selectedColors()).toEqual([]);
    });
    it('applies combined material/color filters to bracelets in the full collection',async()=>{
        sales.products.and.resolveTo([{id:'bracelet',shopifyHandle:'bracelet',name:'Bracelet',category:'Bracelets',price:9000,shape:'',source:'Shopify',images:[],variants:[{id:'bracelet-9k',material:'9k',color:'yellow',amount:9000,currency:'THB',available:true}]}]);
        const harness=await RouterTestingHarness.create();
        const page=await harness.navigateByUrl('/jewelry?material=18k&color=yellow,white',JewelryCatalog);
        expect(page.cards().length).toBe(0);
        page.toggleMaterial('9k');expect(page.cards().length).toBe(1);
        expect(page.cardParams(page.cards()[0].product,'9k').variant).toBe('bracelet-9k');
    });
    it('matches either selected color together with material and price and opens a matching variant',async()=>{
        const product={id:'colors',shopifyHandle:'colors',name:'Color variants',category:'Necklace',price:5000,shape:'',source:'Shopify',images:[],variants:[
            {id:'yellow',material:'18k',color:'yellow',amount:5000,currency:'THB',available:true},
            {id:'white',material:'18k',color:'white',amount:9000,currency:'THB',available:true},
            {id:'rose',material:'18k',color:'rose',amount:11000,currency:'THB',available:true},
        ]};
        sales.products.and.resolveTo([product]);
        const harness=await RouterTestingHarness.create();
        const page=await harness.navigateByUrl('/jewelry?material=18k&minPrice=8000&maxPrice=10000',JewelryCatalog);
        page.toggleColor('white');page.toggleColor('rose');harness.detectChanges();
        expect(page.selectedColors()).toEqual(['rose','white']);
        expect(page.cards().length).toBe(1);expect(page.cardParams(product,'18k').variant).toBe('white');
        expect(harness.routeNativeElement!.querySelectorAll('.tr-tiles-color .active').length).toBe(2);
        page.toggleColor('white');expect(page.cards().length).toBe(0);
        page.clearFilters();expect(page.cards().length).toBe(1);expect(page.selectedColors()).toEqual([]);
    });
    it('clears category, color, material and budget so every Shopify product is visible',async()=>{
        const make=(id:string,category:string,color:string)=>({id,shopifyHandle:id,name:id,category,price:9000,shape:'',source:'Shopify',images:[],variants:[{id,material:'18k',color,amount:9000,currency:'THB',available:true}]});
        sales.products.and.resolveTo([make('white-ring','Women\'s Rings','white'),make('rose-necklace','Necklace','rose')]);
        const harness=await RouterTestingHarness.create();
        const page=await harness.navigateByUrl('/jewelry?category=bracelets&material=silver&color=yellow&maxPrice=100',JewelryCatalog);
        expect(page.cards().length).toBe(0);page.clearFilters();harness.detectChanges();
        expect(page.category()).toBeUndefined();expect(page.selectedMaterials()).toEqual([]);
        expect(page.hasColorFilter()).toBeFalse();expect(page.maxPrice()).toBeNull();
        expect(page.cards().length).toBe(2);
    });
    it('filters Shopify variant prices and opens the variant inside the selected budget',async()=>{
        const product={id:'budget-necklace',shopifyHandle:'budget-necklace',name:'Necklace',category:'Necklace',price:5000,shape:'',source:'Shopify',images:[],variants:[
            {id:'short',material:'18k',color:'yellow',amount:5000,currency:'THB',available:true},
            {id:'long',material:'18k',color:'yellow',amount:9000,currency:'THB',available:true},
        ]};
        sales.products.and.resolveTo([product]);
        const harness=await RouterTestingHarness.create();
        const page=await harness.navigateByUrl('/jewelry?minPrice=8000&maxPrice=10000',JewelryCatalog);
        expect(page.cards().length).toBe(1);
        expect(page.cardParams(product,'18k').variant).toBe('long');
        expect(page.cardPrice(product,'18k')).toContain('9,000');
        page.setPriceBound('maxPrice','8500');
        expect(page.cards().length).toBe(0);
        page.setPriceBound('minPrice','');page.setPriceBound('maxPrice','');
        expect(page.cards().length).toBe(1);
    });
    it('changes color, material and size in place without navigating or losing the selected size', async () => {
        const harness=await RouterTestingHarness.create();
        const page=await harness.navigateByUrl('/jewelry/design/wedding-rings-man-flush-set-square-diamond-band-28-900-round?material=18k&color=white&size=54',JewelryCatalog);
        const navigate=spyOn(TestBed.inject(Router),'navigate');
        page.updateQuery('color','rose');page.updateQuery('material','14k');
        await harness.fixture.whenStable();
        expect(navigate).not.toHaveBeenCalled();
        expect(page.configuration()).toEqual({productId:'wedding-rings-man-flush-set-square-diamond-band-28-900-round',material:'14k',color:'rose',size:'54'});
        page.updateQuery('material','platinum');await harness.fixture.whenStable();
        expect(page.color()).toBe('platinum');expect(page.size()).toBe('54');
        expect(harness.routeNativeElement?.querySelectorAll('app-ring-size-selector .tr-chip').length).toBe(16);
    });
    let cart: jasmine.SpyObj<CartService>;
    let sales: jasmine.SpyObj<JewelrySalesService>;
    const variants: JewelrySaleVariant[] = [{ color: 'white', material: '18k', amount: 25000, currency: 'THB', available: true }];
    beforeEach(() => {
        cart = jasmine.createSpyObj('CartService', ['add', 'update']);
        cart.add.and.returnValue('saved-item');
        sales = jasmine.createSpyObj('JewelrySalesService', ['variants', 'products']);
        sales.products.and.resolveTo(JEWELRY_PRODUCTS);
        sales.variants.and.resolveTo(variants);
        TestBed.configureTestingModule({ providers: [
                provideRouter([
                    { path: 'jewelry', component: JewelryCatalog },
                    { path: 'jewelry/design/:id/summary', component: JewelryCatalog, data: { summary: true } },
                    { path: 'jewelry/design/:id', component: JewelryCatalog },
                ]),
                { provide: CartService, useValue: cart }, { provide: JewelrySalesService, useValue: sales },
                { provide: FavoriteService, useValue: jasmine.createSpyObj('FavoriteService', ['add', 'update']) },
            ] });
    });
    it('preserves material and color from filtered cards into the configuration', async () => {
        const harness = await RouterTestingHarness.create();
        const page = await harness.navigateByUrl('/jewelry?category=earrings&material=14k&color=rose', JewelryCatalog);
        expect(page.products().length).toBe(8);
        expect(page.products().every(p => page.cardParams(p).material === '14k' && page.cardParams(p).color === 'rose')).toBeTrue();
        const detail = await harness.navigateByUrl('/jewelry/design/earrings-emerald-bezel-studs?material=14k&color=rose', JewelryCatalog);
        expect(detail.configuration()).toEqual({ productId: 'earrings-emerald-bezel-studs', material: '14k', color: 'rose' });
        expect(detail.images().every(i => !i.color || i.color === 'rose')).toBeTrue();
        expect(detail.validConfiguration()).toBeTrue();
    });
    it('requires ring size without imposing ring sizing on earrings', async () => {
        const harness = await RouterTestingHarness.create();
        const ring = await harness.navigateByUrl('/jewelry/design/wedding-rings-man-flush-set-square-diamond-band-28-900-round/summary?color=white&material=18k', JewelryCatalog);
        expect(ring.product()).toBeDefined();
        expect(ring.validConfiguration()).toBeFalse();
        ring.addToCart();
        expect(cart.add).not.toHaveBeenCalled();
    });
    it('shows the renamed ring categories while preserving old category links', async () => {
        const harness = await RouterTestingHarness.create();
        const page = await harness.navigateByUrl('/jewelry?category=wedding-rings-woman', JewelryCatalog);
        expect(page.category()?.id).toBe('womens-rings');
        expect(page.category()?.en).toBe("Women's Rings");
        expect(page.products().length).toBeGreaterThan(0);
        expect(page.products().every(product => product.category === "Women's Rings")).toBeTrue();
        const men = await harness.navigateByUrl('/jewelry?category=mens-rings', JewelryCatalog);
        expect(men.category()?.en).toBe("Men's Rings");
        expect(men.products().length).toBeGreaterThan(0);
        expect(men.categories.map(category => category.en)).not.toContain("Women's Wedding Rings");
    });
    it('filters Couple Rings and retains the setting and ring-size selection flow', async () => {
        const product = { ...JEWELRY_PRODUCTS.find(product => product.category === 'Wedding Rings - Man')!, id: 'couple-rings-test', category: 'Couple Rings' };
        sales.products.and.resolveTo([product]);
        const harness = await RouterTestingHarness.create();
        const catalog = await harness.navigateByUrl('/jewelry?category=couple-rings', JewelryCatalog);
        expect(catalog.category()?.en).toBe('Couple Rings');
        expect(catalog.products().length).toBe(1);
        expect(catalog.cardRoute(product)).toEqual(['/jewelry/design', product.id]);
        const detail = await harness.navigateByUrl(`/jewelry/design/${product.id}?material=18k&color=white`, JewelryCatalog);
        expect(detail.isSummary()).toBeFalse();
        expect(detail.isRing()).toBeTrue();
        expect(detail.validConfiguration()).toBeFalse();
        detail.updateQuery('size', '54');
        expect(detail.validConfiguration()).toBeTrue();
    });
    it('opens bracelets directly in the order summary and orders the filtered selection', async () => {
        sales.variants.and.resolveTo([{ material: 'silver', color: 'yellow', amount: 12000, currency: 'THB', available: true }]);
        const harness = await RouterTestingHarness.create();
        const catalog = await harness.navigateByUrl('/jewelry?category=bracelets&material=silver&color=yellow', JewelryCatalog);
        const product = catalog.cards()[0].product;
        expect(catalog.cardRoute(product)).toEqual(['/jewelry/design', product.id, 'summary']);
        expect(harness.routeNativeElement?.querySelector('app-jewelry-flow-header')).toBeNull();
        const page = await harness.navigateByUrl(`/jewelry/design/${product.id}/summary?material=silver&color=yellow`, JewelryCatalog);
        await harness.fixture.whenStable();
        harness.detectChanges();
        expect(page.isSummary()).toBeTrue();
        expect(page.readyForPayment()).toBeTrue();
        expect(harness.routeNativeElement?.querySelector('app-ring-size-selector')).toBeNull();
        expect(harness.routeNativeElement?.querySelector('.tr-chip')).toBeNull();
        const navigate = spyOn(TestBed.inject(Router), 'navigateByUrl').and.resolveTo(true);
        (harness.routeNativeElement?.querySelector('.tr-btn-primary') as HTMLButtonElement).click();
        expect(cart.add).toHaveBeenCalledWith(jasmine.objectContaining({
            jewelrySnapshot: { productId: product.id, material: 'silver', color: 'yellow' },
            requiresQuote: false,
        }));
        expect(navigate).toHaveBeenCalledWith('/cart');
    });
    it('skips setting selection for old bracelet links while keeping other categories configurable', async () => {
        const harness = await RouterTestingHarness.create();
        const bracelet = await harness.navigateByUrl('/jewelry/design/bracelets-dancing-dots-bracelet?material=silver&color=yellow', JewelryCatalog);
        expect(bracelet.isSummary()).toBeTrue();
        expect(harness.routeNativeElement?.querySelector('app-jewelry-flow-header')).toBeNull();
        const earrings = await harness.navigateByUrl('/jewelry/design/earrings-emerald-bezel-studs?material=18k&color=white', JewelryCatalog);
        expect(earrings.isSummary()).toBeFalse();
        expect(earrings.cardRoute(earrings.product()!)).toEqual(['/jewelry/design', earrings.product()!.id]);
        expect(harness.routeNativeElement?.querySelector('app-jewelry-flow-header')).not.toBeNull();
        expect(harness.routeNativeElement?.querySelector('.tr-chip')).not.toBeNull();
    });
    it('saves a complete jewelry-only configuration without a loose diamond or setting ID', async () => {
        const harness = await RouterTestingHarness.create();
        const page = await harness.navigateByUrl('/jewelry/design/earrings-emerald-bezel-studs/summary?material=18k&color=white', JewelryCatalog);
        await harness.fixture.whenStable();
        expect(page.readyForPayment()).toBeTrue();
        page.addToCart();
        const saved = cart.add.calls.mostRecent().args[0];
        expect(saved.jewelrySnapshot?.color).toBe('white');
        expect(saved.totalPrice).toBe(25000);
        expect(saved.requiresQuote).toBeFalse();
        expect(saved.diamondId).toBeUndefined();
        expect(saved.settingId).toBeUndefined();
        expect(saved.diamondTitle).toBe('');
    });
    it('requires a quote when the selected material has no matching sale variant', async () => {
        const harness = await RouterTestingHarness.create();
        const page = await harness.navigateByUrl('/jewelry/design/earrings-emerald-bezel-studs/summary?material=9k&color=white', JewelryCatalog);
        await harness.fixture.whenStable();
        expect(page.readyForPayment()).toBeFalse();
        page.addToCart();
        expect(cart.add.calls.mostRecent().args[0].requiresQuote).toBeTrue();
        expect(page.quoteParams().message).toContain('9K');
    });
    it('updates an existing cart selection instead of creating a duplicate', async () => {
        const harness = await RouterTestingHarness.create();
        const page = await harness.navigateByUrl('/jewelry/design/earrings-emerald-bezel-studs/summary?material=18k&color=white&cartItemId=existing', JewelryCatalog);
        await harness.fixture.whenStable();
        page.addToCart();
        expect(cart.update).toHaveBeenCalledWith('existing', jasmine.objectContaining({ requiresQuote: false }));
        expect(cart.add).not.toHaveBeenCalled();
    });
    it('does not create duplicate cart entries on repeated clicks before navigation completes', async () => {
        const harness = await RouterTestingHarness.create();
        const page = await harness.navigateByUrl('/jewelry/design/earrings-emerald-bezel-studs/summary?material=18k&color=white', JewelryCatalog);
        await harness.fixture.whenStable();
        page.addToCart();
        page.addToCart();
        expect(cart.add).toHaveBeenCalledTimes(1);
        expect(cart.update).toHaveBeenCalledWith('saved-item', jasmine.any(Object));
    });
    it('does not use pricing from a different ring-size variant', () => {
        const sizedVariant = { ...variants[0], size: '54' };
        expect(jewelryVariant([sizedVariant], { productId: 'ring', color: 'white', material: '18k', size: '56' })).toBeUndefined();
        expect(jewelryVariant([sizedVariant], { productId: 'ring', color: 'white', material: '18k', size: '54' })?.amount).toBe(25000);
    });
    it('orders a newly added Shopify bracelet using its real price and variant without static product data', async () => {
        const id = 'new-shopify-bracelet';
        const variant = { id: 'gid://shopify/ProductVariant/12345', material: '9k', color: 'yellow', amount: 13500, currency: 'THB', available: true, selectedOptions: [{ name: 'Title', value: 'Default Title' }] };
        const product = { id, shopifyHandle: id, name: 'New 9K Yellow Gold Bracelet', price: 13500, category: 'Bracelets', shape: '', source: 'Shopify', images: [], available: true, variants: [variant] };
        sales.products.and.resolveTo([product]);
        const harness = await RouterTestingHarness.create();
        const catalog = await harness.navigateByUrl('/jewelry?category=bracelets&material=9k&color=yellow', JewelryCatalog);
        expect(catalog.cards().length).toBe(1);
        expect(catalog.cardParams(product, '9k').material).toBe('9k');
        const page = await harness.navigateByUrl(`/jewelry/design/${id}/summary?material=silver&color=yellow`, JewelryCatalog);
        await harness.fixture.whenStable();
        expect(page.material()).toBe('9k');
        expect(page.displayPrice()).toBe(13500);
        expect(page.readyForPayment()).toBeTrue();
        expect(sales.variants).not.toHaveBeenCalled();
        page.addToCart();
        expect(cart.add).toHaveBeenCalledWith(jasmine.objectContaining({ totalPrice: 13500,
            jewelrySnapshot: { productId: id, material: '9k', color: 'yellow', variantId: variant.id },
        }));
        sales.products.and.resolveTo([{ ...product, price: 14000, variants: [{ ...variant, amount: 14000 }] }]);
        await page.loadCatalog();
        await harness.fixture.whenStable();
        expect(page.displayPrice()).toBe(14000);
    });
    it('does not offer payment for a sold-out Shopify variant or substitute a static catalog on failure', async () => {
        sales.products.and.resolveTo([{ id: 'sold-out-bracelet', shopifyHandle: 'sold-out-bracelet', name: 'Bracelet', price: 100,
            category: 'Bracelets', shape: '', source: 'Shopify', images: [], available: false,
            variants: [{ id: 'gid://shopify/ProductVariant/12', material: '', color: '', amount: 100, currency: 'THB', available: false }],
        }]);
        const harness = await RouterTestingHarness.create();
        const page = await harness.navigateByUrl('/jewelry/design/sold-out-bracelet/summary', JewelryCatalog);
        await harness.fixture.whenStable();
        expect(page.readyForPayment()).toBeFalse();
        page.addToCart();
        expect(cart.add).not.toHaveBeenCalled();
        sales.products.and.rejectWith(new Error('Shopify unavailable'));
        await page.loadCatalog();
        expect(page.catalogError()).toContain('Shopify unavailable');
    });
    it('uses one set of real Shopify options and keeps unavailable combinations and prices accurate', async () => {
        const product = { id:'option-test', shopifyHandle:'option-test', name:'Diamond jewelry', category:'Earrings',
            price:1000, shape:'', source:'Shopify', images:[], variants:[
                {id:'silver',material:'silver',color:'white',amount:1000,currency:'THB',available:true,selectedOptions:[{name:'Color',value:'Silver'},{name:'Material',value:'Silver'}]},
                {id:'gold-silver',material:'silver',color:'yellow',amount:1200,currency:'THB',available:true,selectedOptions:[{name:'Color',value:'Gold'},{name:'Material',value:'Silver'}]},
                {id:'gold-9k',material:'9k',color:'yellow',amount:2400,currency:'THB',available:false,selectedOptions:[{name:'Color',value:'Gold'},{name:'Material',value:'9K'}]},
                {id:'white-9k',material:'9k',color:'white',amount:2200,currency:'THB',available:true,selectedOptions:[{name:'Color',value:'Silver'},{name:'Material',value:'9K'}]},
            ] };
        sales.products.and.resolveTo([product]);
        const harness=await RouterTestingHarness.create();
        const page=await harness.navigateByUrl('/jewelry/design/option-test',JewelryCatalog);
        await harness.fixture.whenStable();harness.detectChanges();
        expect(page.selectedOption('Color')).toBe('Silver');
        expect(harness.routeNativeElement?.querySelectorAll('.jewel-option-group').length).toBe(2);
        expect(harness.routeNativeElement?.querySelector('select')).toBeNull();
        page.selectOption('Color','Gold');page.selectOption('Material','9K');
        expect(page.selectedOption('Color')).toBe('Gold');
        expect(page.displayPrice()).toBe(2400);
        expect(page.validConfiguration()).toBeFalse();
        page.addToCart();expect(cart.add).not.toHaveBeenCalled();
        page.selectOption('Color','Silver');
        expect(page.material()).toBe('9k');expect(page.displayPrice()).toBe(2200);
        expect(page.validConfiguration()).toBeTrue();
        page.addToCart();
        expect(cart.add.calls.mostRecent().args[0].jewelrySnapshot?.variantId).toBe('white-9k');
    });
    it('preserves Shopify-specific size and length options that share the same material and color', async () => {
        const product={ id:'length-test',shopifyHandle:'length-test',name:'Diamond necklace',category:'Necklace',price:5000,shape:'',source:'Shopify',images:[],variants:[
            {id:'short',material:'18k',color:'yellow',amount:5000,currency:'THB',available:true,selectedOptions:[{name:'Length',value:'16 inches'}]},
            {id:'long',material:'18k',color:'yellow',amount:6000,currency:'THB',available:true,selectedOptions:[{name:'Length',value:'18 inches'}]},
        ]};
        sales.products.and.resolveTo([product]);
        const harness=await RouterTestingHarness.create();
        const page=await harness.navigateByUrl('/jewelry/design/length-test',JewelryCatalog);
        await harness.fixture.whenStable();
        page.selectOption('Length','18 inches');
        expect(page.displayPrice()).toBe(6000);
        page.toSummary();await harness.fixture.whenStable();
        const summary=harness.routeDebugElement!.componentInstance as JewelryCatalog;
        expect(summary.selectedOption('Length')).toBe('18 inches');
        expect(summary.displayPrice()).toBe(6000);
    });
    it('renders the same detail and summary structure across every jewelry category', async () => {
        const harness=await RouterTestingHarness.create();
        for (const category of ["Women's Rings","Men's Rings",'Couple Rings','Necklace','Earrings','Bracelets']) {
            const id='category-'+category.replace(/[^a-z]/gi,'');
            sales.products.and.resolveTo([{id,shopifyHandle:id,name:category,category,price:5000,shape:'',source:'Shopify',images:[],variants:[
                {id:'variant-'+id,material:'18k',color:'white',amount:5000,currency:'THB',available:true,selectedOptions:[{name:'Material',value:'18K'}]},
            ]}]);
            await harness.navigateByUrl('/jewelry');
            await harness.navigateByUrl('/jewelry/design/'+id+'?size=54',JewelryCatalog);
            await harness.fixture.whenStable();harness.detectChanges();
            expect(harness.routeNativeElement?.querySelector('.jewel-layout')).withContext(category).not.toBeNull();
            if (category !== 'Bracelets') expect(harness.routeNativeElement?.querySelector('.jewel-details')).withContext(category).not.toBeNull();
            if (category !== 'Bracelets') {
                const headings=Array.from(harness.routeNativeElement!.querySelectorAll('.jewel-option-group legend')).map(el=>el.textContent?.trim());
                expect(headings.length).withContext(category).toBe(2);
                expect(harness.routeNativeElement?.querySelectorAll('.jewel-options app-hint-button').length).withContext(category).toBe(2);
                expect(!!harness.routeNativeElement?.querySelector('app-ring-size-selector')).withContext(category).toBe(category.includes('Rings'));
            }
            await harness.navigateByUrl('/jewelry/design/'+id+'/summary?size=54',JewelryCatalog);
            await harness.fixture.whenStable();harness.detectChanges();
            expect(harness.routeNativeElement?.querySelector('.jewel-selection')).withContext(category).not.toBeNull();
            expect(harness.routeNativeElement?.querySelector('.jewel-primary')).withContext(category).not.toBeNull();
        }
    });
    it('uses Shopify image filenames when generic image titles contain no color', () => {
        const image={name:'1.5 CT. Round Cut',src:'https://cdn.shopify.com/files/1_pink_gold_round.png?v=1',color:''};
        expect(jewelryImageColor(image)).toBe('rose');
        expect(jewelryImageColor({...image,src:'https://cdn.shopify.com/files/1_white_gold_round.png'})).toBe('white');
        expect(jewelryImageColor({...image,src:'https://cdn.shopify.com/files/1_gold_round.png'})).toBe('yellow');
    });
});
