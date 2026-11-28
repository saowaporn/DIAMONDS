import { ShopifyCatalogService } from './shopify-catalog.service';
import { ShopifyCheckoutService } from './shopify-checkout.service';
import { shopifyJewelryCategory, shopifyJewelryOptions } from './shopify-jewelry';

describe('Shopify jewelry catalog and checkout', () => {
  const token = process.env.SHOPIFY_STOREFRONT_PRIVATE_TOKEN;
  const enabled = process.env.SHOPIFY_CATALOG_ENABLED;
  const product = {
    handle: '9k-new-bracelet-yellow-gold', title: '9K New Bracelet Yellow Gold',
    productType: 'Lab grown diamond', descriptionHtml: '<p>Shopify description</p>', tags: [],
    collections: { nodes: [] }, images: { nodes: [{ url: 'https://cdn.example/bracelet.jpg', altText: null }] },
    variants: { nodes: [{ id: 'gid://shopify/ProductVariant/123', sku: null, availableForSale: true,
      price: { amount: '13500', currencyCode: 'THB' }, selectedOptions: [{ name: 'Title', value: 'Default Title' }] }] },
  };
  beforeEach(() => {
    process.env.SHOPIFY_STOREFRONT_PRIVATE_TOKEN = 'test-token';
    process.env.SHOPIFY_CATALOG_ENABLED = 'true';
  });
  afterEach(() => {
    jest.restoreAllMocks();
    if (token === undefined) delete process.env.SHOPIFY_STOREFRONT_PRIVATE_TOKEN;
    else process.env.SHOPIFY_STOREFRONT_PRIVATE_TOKEN = token;
    if (enabled === undefined) delete process.env.SHOPIFY_CATALOG_ENABLED;
    else process.env.SHOPIFY_CATALOG_ENABLED = enabled;
  });
  it('includes new products without SKU, preserves sold-out pieces, and follows Shopify price changes after cache expiry', async () => {
    const fetchMock = jest.spyOn(global, 'fetch').mockImplementation(async () => new Response(JSON.stringify({ data: {
      products: { nodes: [product, { ...product, handle: 'sold-out-bracelet', variants: { nodes: [{ ...product.variants.nodes[0], availableForSale: false }] } },
        { ...product, handle: 'diamond', variants: { nodes: [{ ...product.variants.nodes[0], sku: 'YAN-D-D1' }] } },
        { ...product, handle: 'engagement-ring', title: 'Solitaire Engagement Ring', productType: 'Engagement Rings' }],
      pageInfo: { hasNextPage: false, endCursor: null } },
    } }), { status: 200 }));
    const catalog = new ShopifyCatalogService();
    const products = await catalog.loadJewelryProducts();
    expect(products).toHaveLength(2);
    expect(products[0]).toMatchObject({ id: product.handle, name: product.title, category: 'Bracelets', price: 13500,
      variants: [{ id: 'gid://shopify/ProductVariant/123', material: '9k', color: 'yellow', amount: 13500 }] });
    expect(products[1].available).toBe(false);
    expect(products[0].images[0].src).toBe('https://cdn.example/bracelet.jpg');
    await catalog.loadJewelryProducts();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    catalog.clearCache();
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ data: { products: {
      nodes: [{ ...product, variants: { nodes: [{ ...product.variants.nodes[0], price: { amount: '14000', currencyCode: 'THB' } }] } }],
      pageInfo: { hasNextPage: false, endCursor: null },
    } } }), { status: 200 }));
    expect((await catalog.loadJewelryProducts())[0].price).toBe(14000);
  });
  it('excludes only the owner-designated sample while keeping real and newly published jewelry', async () => {
    const nodes = [
      {...product,handle:'1-5-ct-round-cut',title:'1.5 CT. Round Cut',productType:'Jewelry'},
      product,
      {...product,handle:'new-real-ring',title:'New Ring',productType:"Women's Rings"},
    ];
    jest.spyOn(global,'fetch').mockResolvedValue(new Response(JSON.stringify({data:{products:{nodes,pageInfo:{hasNextPage:false,endCursor:null}}}}),{status:200}));
    const products = await new ShopifyCatalogService().loadJewelryProducts();
    expect(products.map(product=>product.id)).toEqual([product.handle,'new-real-ring']);
  });
  it('prefers explicit collections over a misleading product type or title', () => {
    expect(shopifyJewelryCategory({ ...product, title: 'Diamond', collections: { nodes: [{ handle: 'bracelets', title: 'Bracelets' }] } })).toBe('Bracelets');
    expect(shopifyJewelryCategory({ ...product, productType: 'Ring Setting' })).toBe('Bracelets');
    expect(shopifyJewelryCategory({ title: 'Wedding band', productType: 'Wedding Rings - Woman' })).toBe("Women's Rings");
    expect(shopifyJewelryCategory({ title: 'Wedding band', productType: 'Wedding Rings - Man' })).toBe("Men's Rings");
    expect(shopifyJewelryCategory({ title: 'Band', collections: { nodes: [{ handle: 'womens-rings', title: 'Women’s Rings' }] } })).toBe("Women's Rings");
    expect(shopifyJewelryCategory({ title: 'Band', collections: { nodes: [{ handle: 'mens-rings', title: "Men's Rings" }] } })).toBe("Men's Rings");
    expect(shopifyJewelryCategory({ title: 'Band', collections: { nodes: [{ handle: 'couple-rings', title: 'Couple Rings' }] } })).toBe('Couple Rings');
    expect(shopifyJewelryCategory({ title: 'แหวนคู่', productType: '' })).toBe('Couple Rings');
    expect(shopifyJewelryOptions([{ name: 'Color', value: 'Silver' }, { name: 'Material', value: '14K' }])).toEqual({ material: '14k', color: 'white' });
  });
  it('automatically discovers an added Shopify product after the 60-second catalog cache expires', async () => {
    let now = 1000;
    jest.spyOn(Date, 'now').mockImplementation(() => now);
    const response = (nodes: typeof product[]) => new Response(JSON.stringify({data:{products:{nodes,pageInfo:{hasNextPage:false,endCursor:null}}}}), {status:200});
    const fetchMock = jest.spyOn(global, 'fetch').mockResolvedValueOnce(response([product]))
      .mockResolvedValueOnce(response([product, {...product,handle:'newly-published-bracelet',title:'Newly Published Bracelet'}]));
    const catalog = new ShopifyCatalogService();
    expect(await catalog.loadJewelryProducts()).toHaveLength(1);
    now += 59_000;
    expect(await catalog.loadJewelryProducts()).toHaveLength(1);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    now += 1_001;
    const refreshed = await catalog.loadJewelryProducts();
    expect(refreshed).toHaveLength(2);
    expect(refreshed[1]).toMatchObject({id:'newly-published-bracelet',category:'Bracelets',price:13500});
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
  it('refreshes changed prices, sold-out variants and removed products after cache expiry', async () => {
    let now = 1000;
    jest.spyOn(Date, 'now').mockImplementation(() => now);
    const response = (nodes: typeof product[]) => new Response(JSON.stringify({data:{products:{nodes,pageInfo:{hasNextPage:false,endCursor:null}}}}), {status:200});
    const fetchMock = jest.spyOn(global, 'fetch').mockResolvedValueOnce(response([product]))
      .mockResolvedValueOnce(response([{...product,variants:{nodes:[{...product.variants.nodes[0],availableForSale:false,price:{amount:'15000',currencyCode:'THB'}}]}}]))
      .mockResolvedValueOnce(response([]));
    const catalog = new ShopifyCatalogService();
    expect((await catalog.loadJewelryProducts())[0]).toMatchObject({price:13500,available:true});
    now += 60_001;
    expect((await catalog.loadJewelryProducts())[0]).toMatchObject({price:15000,available:false});
    now += 60_001;
    expect(await catalog.loadJewelryProducts()).toEqual([]);
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });
  it('rejects deleted or unpublished products already saved in the bag before creating checkout', async () => {
    const fetchMock = jest.spyOn(global, 'fetch').mockResolvedValue(new Response(JSON.stringify({data:{product:null}}),{status:200}));
    await expect(new ShopifyCheckoutService().createCheckout([{jewelry:{productId:product.handle,variantId:product.variants.nodes[0].id},quantity:2}])).rejects.toThrow('not published');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
  it('creates checkout with the Shopify variant from the actual handle and ignores client prices', async () => {
    const requests: any[] = [];
    jest.spyOn(global, 'fetch').mockImplementation(async (_url, options) => {
      const request = JSON.parse(String(options?.body));
      requests.push(request);
      return new Response(JSON.stringify({ data: request.query.includes('ProductForCheckout') ? { product } : {
        cartCreate: { cart: { checkoutUrl: 'https://checkout.shopify.com/example', lines: { nodes: [{ id: '1' }] } }, userErrors: [] },
      } }), { status: 200 });
    });
    await new ShopifyCheckoutService().createCheckout([{ jewelry: {
      productId: product.handle, variantId: product.variants.nodes[0].id,
      material: 'silver', color: 'white',
    }, totalPrice: 1 }]);
    expect(requests[0].variables.handle).toBe(product.handle);
    expect(requests[1].variables.input.lines[0].merchandiseId).toBe(product.variants.nodes[0].id);
    expect(requests[1].variables.input.lines[0]).not.toHaveProperty('price');
  });
  it.each(['gid://shopify/ProductVariant/999', 'gid://shopify/ProductVariant/123'])('rejects foreign or sold-out variant %s before creating a cart', async (variantId) => {
    const fetchMock = jest.spyOn(global, 'fetch').mockResolvedValue(new Response(JSON.stringify({ data: {
      product: { ...product, variants: { nodes: [{ ...product.variants.nodes[0], availableForSale: false }] } },
    } }), { status: 200 }));
    await expect(new ShopifyCheckoutService().createCheckout([{ jewelry: { productId: product.handle, variantId } }])).rejects.toThrow('unavailable');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
