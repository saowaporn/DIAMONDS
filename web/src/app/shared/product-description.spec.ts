import { productDescription } from './product-description';
describe('Shopify specifications',()=>{
  it('turns rich bullet specifications into label and value rows without losing text',()=>{
    const result=productDescription('<p>• Carat Weight: <strong>1.50 CT.</strong><br>• Shape: <b>Round</b><br>• Certificate: IGI</p><p>Made for you. <a href="/contact">Ask us</a></p>',document);
    expect(result.rows).toEqual([{label:'Carat Weight',value:'1.50 CT.'},{label:'Shape',value:'Round'},{label:'Certificate',value:'IGI'}]);
    expect(result.html).toContain('Made for you.');expect(result.html).toContain('href="/contact"');
  });
  it('preserves descriptions and imagery without specifications',()=>{
    const result=productDescription('<p>A personal piece.</p><img src="/product.jpg" alt="Jewelry">',document);
    expect(result.rows).toEqual([]);expect(result.html).toContain('A personal piece.');expect(result.html).toContain('/product.jpg');
  });
});
