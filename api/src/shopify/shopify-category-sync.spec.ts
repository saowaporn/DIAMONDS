import { ShopifyCatalogService } from './shopify-catalog.service';
import { shopifyJewelryCategory } from './shopify-jewelry';
import { DiamondDataService } from '../diamonds/diamond-data.service';
import { RingSettingDataService } from '../ring-settings/ring-setting-data.service';
import { ShopifyCheckoutService } from './shopify-checkout.service';

const categories = [
  ["Women's Rings", 'womens-rings'], ["Men's Rings", 'mens-rings'],
  ['Couple Rings', 'couple-rings'], ['Necklace', 'necklaces'],
  ['Earrings', 'earrings'], ['Bracelets', 'bracelets'],
];
const product = (handle: string, type: string, sku = '', price = '10000') => ({
  handle, title: 'QA ' + handle, productType: type, tags: [],
  collections: {nodes: [] as Array<{handle:string;title:string}>},
  descriptionHtml: '<ul><li><strong>shape:</strong> ROUND</li><li><strong>carat:</strong> 1</li><li><strong>settingType:</strong> Solitaire</li><li><strong>material:</strong> 18k</li></ul>',
  images:{nodes:[{url:'https://cdn.example/qa-white-front.jpg',altText:'QA gold front'}]},
  variants:{nodes:[{id:'gid://shopify/ProductVariant/'+handle,sku,availableForSale:true,price:{amount:price,currencyCode:'THB'},selectedOptions:[{name:'Material',value:'18K'},{name:'Color',value:sku.startsWith('YAN-S-')?'gold':'White Gold'}]}]},
});
const response = (nodes: ReturnType<typeof product>[]) => new Response(JSON.stringify({data:{products:{nodes,pageInfo:{hasNextPage:false,endCursor:null}}}}),{status:200});

describe('Shopify category mapping and catalog lifecycle',()=>{
  const token=process.env.SHOPIFY_STOREFRONT_PRIVATE_TOKEN;
  const enabled=process.env.SHOPIFY_CATALOG_ENABLED;
  beforeEach(()=>{process.env.SHOPIFY_STOREFRONT_PRIVATE_TOKEN='test-token';process.env.SHOPIFY_CATALOG_ENABLED='true';});
  afterEach(()=>{jest.restoreAllMocks();
    if(token===undefined)delete process.env.SHOPIFY_STOREFRONT_PRIVATE_TOKEN;else process.env.SHOPIFY_STOREFRONT_PRIVATE_TOKEN=token;
    if(enabled===undefined)delete process.env.SHOPIFY_CATALOG_ENABLED;else process.env.SHOPIFY_CATALOG_ENABLED=enabled;
  });
  it.each(categories)('maps %s from its collection before conflicting labels', (category,handle)=>{
    const item={...product('qa-'+handle,'Bracelets'),collections:{nodes:[{handle,title:category}]}};
    expect(shopifyJewelryCategory(item)).toBe(category);
    expect(shopifyJewelryCategory({...item,collections:{nodes:[]},productType:category})).toBe(category);
    expect(shopifyJewelryCategory({...item,collections:{nodes:[]},productType:'',tags:[category]})).toBe(category);
    expect(shopifyJewelryCategory({...item,collections:{nodes:[]},productType:'',title:category})).toBe(category);
  });
  it('adds, recategorizes, reprices, sells out, restocks and removes products in all six jewelry categories',async()=>{
    let now=1000;
    jest.spyOn(Date,'now').mockImplementation(()=>now);
    let items=categories.map(([category,handle])=>product('qa-'+handle,category));
    const fetchMock=jest.spyOn(global,'fetch').mockImplementation(async()=>response(items));
    const catalog=new ShopifyCatalogService();
    expect((await catalog.loadJewelryProducts()).map(p=>p.category)).toEqual(categories.map(([category])=>category));
    for(let i=0;i<items.length;i++){
      items[i].variants.nodes[0].price.amount=String(20000+i);
      items[i].variants.nodes[0].availableForSale=false;
    }
    now+=60001;
    const soldOut=await catalog.loadJewelryProducts();
    expect(soldOut.every((p,i)=>!p.available&&p.price===20000+i)).toBe(true);
    items=items.map(p=>({...p,variants:{nodes:p.variants.nodes.map(v=>({...v,availableForSale:true}))}}));
    items[0].collections.nodes=[{handle:'bracelets',title:'Bracelets'}];
    now+=60001;
    const restocked=await catalog.loadJewelryProducts();
    expect(restocked.every(p=>p.available)).toBe(true);
    expect(restocked[0].category).toBe('Bracelets');
    items=[];now+=60001;
    expect(await catalog.loadJewelryProducts()).toEqual([]);
    expect(fetchMock).toHaveBeenCalledTimes(4);
  });
  it('routes reserved diamond and setting SKUs separately from finished jewelry',async()=>{
    const items=[...categories.map(([category,handle])=>product('qa-'+handle,category)),
      product('yaniga-diamond-qatest','Natural Diamond','YAN-D-QATEST'),
      product('yaniga-setting-qaset','Ring Setting','YAN-S-QASET-gold')];
    jest.spyOn(global,'fetch').mockResolvedValue(response(items));
    const catalog=new ShopifyCatalogService();
    expect(await catalog.loadJewelryProducts()).toHaveLength(6);
    expect((await catalog.loadDiamondRows()).map(p=>p.id)).toEqual(['QATEST']);
    expect((await catalog.loadRingSettingRows()).map(p=>p.settingId)).toEqual(['QASET']);
  });
  it('refreshes diamonds and settings within one shared catalog TTL even when their pages were opened later',async()=>{
    let now=1000;
    jest.spyOn(Date,'now').mockImplementation(()=>now);
    let items=[product('yaniga-diamond-qatest','Natural Diamond','YAN-D-QATEST'),product('yaniga-setting-qaset','Ring Setting','YAN-S-QASET-gold')];
    const fetchMock=jest.spyOn(global,'fetch').mockImplementation(async()=>response(items));
    const catalog=new ShopifyCatalogService();
    await catalog.loadJewelryProducts();
    now+=30000;
    const diamonds=new DiamondDataService({} as any,catalog);
    const settings=new RingSettingDataService({} as any,catalog);
    expect((await diamonds.loadDiamondRows())[0].price).toBe('10000');
    expect((await settings.loadRingSettingRows())[0].price).toBe('10000');
    items.forEach(p=>p.variants.nodes[0].price.amount='15000');now+=30001;
    expect((await diamonds.loadDiamondRows())[0].price).toBe('15000');
    expect((await settings.loadRingSettingRows())[0].price).toBe('15000');
    items=[];now+=60001;
    expect(await diamonds.loadDiamondRows()).toEqual([]);
    expect(await settings.loadRingSettingRows()).toEqual([]);
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });
  it('keeps lab-grown diamond origin consistent in the catalog and checkout',async()=>{
    const diamond=product('yaniga-diamond-qalab','Lab grown diamond','YAN-D-QALAB');
    const calls:any[]=[];
    jest.spyOn(global,'fetch').mockImplementation(async(_url,options)=>{
      const request=JSON.parse(String(options?.body));calls.push(request);
      if(request.query.includes('YanigaCatalog'))return response([diamond]);
      if(request.query.includes('ProductForCheckout'))return new Response(JSON.stringify({data:{product:diamond}}));
      return new Response(JSON.stringify({data:{cartCreate:{cart:{checkoutUrl:'https://checkout.shopify.com/qa',lines:{nodes:[{id:'1'}]}},userErrors:[],warnings:[]}}}));
    });
    expect((await new ShopifyCatalogService().loadDiamondRows())[0].origin).toBe('Lab-Grown Diamond');
    await new ShopifyCheckoutService().createCheckout([{diamondId:'QALAB',quantity:1}]);
    const line=calls.find(call=>call.query.includes('CreateYanigaCart')).variables.input.lines[0];
    expect(line.attributes).toContainEqual({key:'Origin',value:'Lab-Grown Diamond'});
  });
});
