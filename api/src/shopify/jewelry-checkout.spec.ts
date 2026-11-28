import { ShopifyCheckoutService } from './shopify-checkout.service';
describe('Jewelry checkout', () => {
    it('sends the selected quantity to the matching Shopify jewelry variant',async()=>{
        const fetchMock=mockShopify();
        await new ShopifyCheckoutService().createCheckout([{jewelry:selection,quantity:4}]);
        const payload=JSON.parse(String(fetchMock.mock.calls[1][1]?.body));
        expect(payload.variables.input.lines[0].quantity).toBe(4);
    });
    it.each([0,-1,1.5,100,'2',null])('rejects invalid quantity %s before calling Shopify',async quantity=>{
        const fetchMock=mockShopify();
        await expect(new ShopifyCheckoutService().createCheckout([{jewelry:selection,quantity}])).rejects.toThrow('Quantity must');
        expect(fetchMock).not.toHaveBeenCalled();
    });
    it('reports a Shopify quantity warning instead of silently proceeding with a changed bag',async()=>{
        const fetchMock=mockShopify();
        fetchMock.mockResolvedValueOnce(new Response(JSON.stringify({data:{product:{handle:'test',title:'Test',descriptionHtml:'',variants:{nodes:[{id:'gid://shopify/ProductVariant/white18k',availableForSale:true,price:{amount:'25000',currencyCode:'THB'},selectedOptions:[{name:'Material',value:'Gold 18K'},{name:'Color',value:'White Gold'}]}]}}}})));
        fetchMock.mockResolvedValueOnce(new Response(JSON.stringify({data:{cartCreate:{cart:{checkoutUrl:'https://checkout.shopify.com/test',lines:{nodes:[{id:'1'}]}},userErrors:[],warnings:[{message:'Not enough inventory'}]}}})));
        await expect(new ShopifyCheckoutService().createCheckout([{jewelry:selection,quantity:4}])).rejects.toThrow('Not enough inventory');
    });
    const originalToken = process.env.SHOPIFY_STOREFRONT_PRIVATE_TOKEN;
    beforeEach(() => { process.env.SHOPIFY_STOREFRONT_PRIVATE_TOKEN = 'test-token'; });
    afterEach(() => { jest.restoreAllMocks(); if (originalToken === undefined)
        delete process.env.SHOPIFY_STOREFRONT_PRIVATE_TOKEN;
    else
        process.env.SHOPIFY_STOREFRONT_PRIVATE_TOKEN = originalToken; });
    const productId = 'earrings-emerald-bezel-studs';
    const selection = { productId, material: '18k', color: 'white' };
    function mockShopify(available = true, size?: string) {
        return jest.spyOn(global, 'fetch').mockImplementation(async (_url, options) => {
            const request = JSON.parse(String(options?.body));
            if (request.query.includes('ProductForCheckout'))
                return new Response(JSON.stringify({ data: { product: { handle: request.variables.handle, title: 'Emerald Bezel Studs', descriptionHtml: '', variants: { nodes: [
                                    { id: 'gid://shopify/ProductVariant/yellow14k', availableForSale: true, price: { amount: '15000', currencyCode: 'THB' }, selectedOptions: [{ name: 'Material', value: '14K' }, { name: 'Color', value: 'Yellow Gold' }] },
                                    { id: 'gid://shopify/ProductVariant/white18k', availableForSale: available, price: { amount: '25000', currencyCode: 'THB' }, selectedOptions: [{ name: 'Material', value: 'Gold 18K' }, { name: 'Color', value: 'White Gold' }, ...(size ? [{ name: 'Size', value: size }] : [])] },
                                ] } } } }), { status: 200 });
            return new Response(JSON.stringify({ data: { cartCreate: { cart: { checkoutUrl: 'https://checkout.shopify.com/example', lines: { nodes: [{ id: '1' }] } }, userErrors: [] } } }), { status: 200 });
        });
    }
    it('uses the exact material/color variant and server price, with no separate diamond line', async () => {
        const fetchMock = mockShopify();
        await new ShopifyCheckoutService().createCheckout([{ jewelry: selection, totalPrice: 1 }]);
        const payload = JSON.parse(String(fetchMock.mock.calls[1][1]?.body));
        expect(payload.variables.input.lines).toHaveLength(1);
        const line = payload.variables.input.lines[0];
        expect(line.merchandiseId).toBe('gid://shopify/ProductVariant/white18k');
        expect(line).not.toHaveProperty('price');
        expect(Object.fromEntries(line.attributes.map(a => [a.key, a.value]))).toMatchObject({ Material: '18k', Color: 'white', '_Jewelry ID': productId });
        expect(line.attributes.some(a => /Diamond/.test(a.key))).toBe(false);
    });
    it('does not silently substitute another material when an exact variant is missing', async () => {
        const fetchMock = mockShopify();
        await expect(new ShopifyCheckoutService().createCheckout([{ jewelry: { ...selection, material: '9k' } }])).rejects.toThrow('confirmed quotation');
        expect(fetchMock).toHaveBeenCalledTimes(1);
    });
    it('rejects a sold-out configuration before creating checkout', async () => {
        const fetchMock = mockShopify(false);
        await expect(new ShopifyCheckoutService().createCheckout([{ jewelry: selection }])).rejects.toThrow('confirmed quotation');
        expect(fetchMock).toHaveBeenCalledTimes(1);
    });
    it('requires ring size for wedding bands and does not sell incomplete engagement settings', async () => {
        const fetchMock = mockShopify();
        await expect(new ShopifyCheckoutService().createCheckout([{ jewelry: { ...selection, productId: 'wedding-rings-man-band' } }])).rejects.toThrow('ring size');
        await expect(new ShopifyCheckoutService().createCheckout([{ jewelry: { ...selection, productId: 'engagement-rings-solitaire' } }])).rejects.toThrow('complete quotation');
        expect(fetchMock).not.toHaveBeenCalled();
    });
    it('returns normalized material/color options with authoritative prices', async () => {
        mockShopify();
        const result = await new ShopifyCheckoutService().jewelryAvailability(productId);
        expect(result.variants).toEqual([
            { material: '14k', color: 'yellow', amount: 15000, currency: 'THB', available: true },
            { material: '18k', color: 'white', amount: 25000, currency: 'THB', available: true },
        ]);
    });
    it('rejects mixed jewelry/loose diamond payloads', async () => {
        const fetchMock = mockShopify();
        await expect(new ShopifyCheckoutService().createCheckout([{ jewelry: selection, diamondId: 'S1' }])).rejects.toThrow('cannot be combined');
        expect(fetchMock).not.toHaveBeenCalled();
    });
    it('does not charge for a different size when size is a Shopify variant option', async () => {
        const fetchMock = mockShopify(true, '54');
        await expect(new ShopifyCheckoutService().createCheckout([{ jewelry: { ...selection, productId: 'wedding-rings-man-band', size: '56' } }])).rejects.toThrow('confirmed quotation');
        expect(fetchMock).toHaveBeenCalledTimes(1);
    });
});
