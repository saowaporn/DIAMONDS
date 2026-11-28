import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { parseShopifySpecs, shopifyDiamondOrigin } from './shopify-description';
import { shopifyJewelryOptions, shopifyJewelryCategory } from './shopify-jewelry';

interface CheckoutItem {
  quantity?: number;
  jewelry?: {productId?: string; variantId?: string; material?: string; color?: string; size?: string};
  settingId?: string;
  diamondId?: string;
  ringSize?: string;
  settingSnapshot?: { color?: string };
}

interface ShopifyVariant {
  id: string;
  availableForSale: boolean;
  price?: {amount: string; currencyCode: string};
  selectedOptions: Array<{ name: string; value: string }>;
}

interface ShopifyProduct {
  handle: string;
  title: string;
  productType?: string;
  tags?: string[];
  collections?: { nodes: Array<{ handle: string; title: string }> };
  descriptionHtml: string;
  variants: { nodes: ShopifyVariant[] };
}

interface GraphqlResult<T> {
  data?: T;
  errors?: Array<{ message: string }>;
}

interface CartLine {
  merchandiseId: string;
  quantity: number;
  attributes: Array<{ key: string; value: string }>;
}

const PRODUCT_QUERY = [
  'query ProductForCheckout($handle: String!) {',
  '  product(handle: $handle) {',
  '    handle title descriptionHtml productType tags',
  '    collections(first: 100) { nodes { handle title } }',
  '    variants(first: 250) { nodes { id availableForSale price { amount currencyCode } selectedOptions { name value } } }',
  '  }',
  '}',
].join('\n');

const CREATE_CART_MUTATION = [
  'mutation CreateYanigaCart($input: CartInput!) {',
  '  cartCreate(input: $input) {',
  '    cart { id checkoutUrl lines(first: 50) { nodes { id } } }',
  '    userErrors { field message }',
  '    warnings { message }',
  '  }',
  '}',
].join('\n');

const SHOPIFY_REQUEST_TIMEOUT_MS = 8_000;

function validatedId(value: unknown, label: string): string {
  if (typeof value !== 'string' || !/^[A-Za-z0-9_-]{1,80}$/.test(value)) {
    throw new HttpException(label + ' is invalid', HttpStatus.BAD_REQUEST);
  }
  return value;
}

function productHandle(kind: 'diamond' | 'setting', id: string): string {
  return 'yaniga-' + kind + '-' + id.toLowerCase().replace(/[^a-z0-9-]/g, '-');
}

function lineAttribute(key: string, value: unknown): { key: string; value: string } | null {
  if (value === null || value === undefined || String(value).trim() === '') return null;
  return { key, value: String(value).trim().slice(0, 240) };
}

function attributes(entries: Array<[string, unknown]>): Array<{ key: string; value: string }> {
  return entries.map(([key, value]) => lineAttribute(key, value))
    .filter((entry): entry is { key: string; value: string } => entry !== null);
}

@Injectable()
export class ShopifyCheckoutService {
  private readonly domain = process.env.SHOPIFY_STORE_DOMAIN || 'pyesre-rc.myshopify.com';
  private readonly token = process.env.SHOPIFY_STOREFRONT_PRIVATE_TOKEN || '';

  private jewelryId(value: unknown): string {
    if (typeof value !== 'string' || !/^(bracelets|earrings|necklace|wedding-rings-man|wedding-rings-woman|engagement-rings)-[a-z0-9-]{1,160}$/.test(value)) {
      throw new HttpException('Jewelry ID is invalid', HttpStatus.BAD_REQUEST);
    }
    return value;
  }

  private jewelryOptions(variant: ShopifyVariant): {material: string; color: string; size?: string} {
    return shopifyJewelryOptions(variant.selectedOptions);
  }

  async jewelryAvailability(rawId: string) {
    const id=this.jewelryId(rawId);
    const product=await this.product('yaniga-jewelry-'+id);
    return {variants: product.variants.nodes.map(v=>({
      ...this.jewelryOptions(v), amount:Number(v.price?.amount ?? 0), currency:v.price?.currencyCode ?? '', available:v.availableForSale,
    }))};
  }

  private async graphql<T>(query: string, variables: Record<string, unknown>): Promise<T> {
    if (!this.token) {
      throw new HttpException('Shopify checkout is not configured', HttpStatus.SERVICE_UNAVAILABLE);
    }
    if (!/^[a-z0-9][a-z0-9.-]*\.myshopify\.com$/.test(this.domain)) {
      throw new HttpException('Invalid Shopify store domain', HttpStatus.SERVICE_UNAVAILABLE);
    }
    let response: Response;
    try {
      response = await fetch('https://' + this.domain + '/api/2026-10/graphql.json', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Shopify-Storefront-Private-Token': this.token,
        },
        body: JSON.stringify({ query, variables }),
        signal: AbortSignal.timeout(SHOPIFY_REQUEST_TIMEOUT_MS),
      });
    } catch {
      throw new HttpException('Shopify is temporarily unavailable', HttpStatus.BAD_GATEWAY);
    }
    if (!response.ok) {
      throw new HttpException('Shopify returned HTTP ' + response.status, HttpStatus.BAD_GATEWAY);
    }
    let payload: GraphqlResult<T>;
    try {
      payload = await response.json() as GraphqlResult<T>;
    } catch {
      throw new HttpException('Shopify returned an invalid response', HttpStatus.BAD_GATEWAY);
    }
    if (payload.errors?.length || !payload.data) {
      throw new HttpException(
        'Shopify could not complete the request',
        HttpStatus.BAD_GATEWAY,
      );
    }
    return payload.data;
  }

  private async product(handle: string): Promise<ShopifyProduct> {
    const result = await this.graphql<{ product: ShopifyProduct | null }>(
      PRODUCT_QUERY, { handle },
    );
    if (!result.product) {
      throw new HttpException('Product is not published to the YANIGA storefront: ' + handle, HttpStatus.CONFLICT);
    }
    return result.product;
  }

  private availableVariant(product: ShopifyProduct, color?: string): ShopifyVariant {
    const variants = product.variants.nodes;
    const variant = color
      ? variants.find((item) => item.selectedOptions.some((option) =>
          option.name.toLowerCase() === 'color' && option.value.toLowerCase() === color.toLowerCase()))
      : variants[0];
    if (!variant || !variant.availableForSale) {
      throw new HttpException('A selected item is unavailable: ' + product.title, HttpStatus.CONFLICT);
    }
    return variant;
  }

  async createCheckout(rawItems: unknown): Promise<{ checkoutUrl: string }> {
    if (!Array.isArray(rawItems) || rawItems.length === 0 || rawItems.length > 20) {
      throw new HttpException('Cart must have 1 to 20 items', HttpStatus.BAD_REQUEST);
    }
    const cache = new Map<string, ShopifyProduct>();
    const getProduct = async (handle: string) => {
      if (!cache.has(handle)) cache.set(handle, await this.product(handle));
      return cache.get(handle)!;
    };
    const lines: CartLine[] = [];
    for (const rawItem of rawItems) {
      if (!rawItem || typeof rawItem !== 'object') {
        throw new HttpException('Invalid cart item', HttpStatus.BAD_REQUEST);
      }
      const item = rawItem as CheckoutItem;
      const quantity=item.quantity === undefined ? 1 : item.quantity;
      if(!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
        throw new HttpException('Quantity must be an integer between 1 and 99',HttpStatus.BAD_REQUEST);
      }
      if (item.jewelry) {
        if (item.settingId || item.diamondId) throw new HttpException('Jewelry cannot be combined with a separate setting or diamond in one item', HttpStatus.BAD_REQUEST);
        if (item.jewelry.variantId !== undefined) {
          const { productId, variantId } = item.jewelry;
          if (typeof productId !== 'string' || !/^[a-z0-9][a-z0-9-]{0,254}$/.test(productId)
            || typeof variantId !== 'string' || !/^gid:\/\/shopify\/ProductVariant\/\d+$/.test(variantId)) {
            throw new HttpException('Invalid Shopify jewelry selection', HttpStatus.BAD_REQUEST);
          }
          const product = await getProduct(productId);
          const variant = product.variants.nodes.find((candidate) => candidate.id === variantId);
          if (!variant?.availableForSale || variant.price?.currencyCode !== 'THB'
            || !Number.isFinite(Number(variant.price.amount)) || Number(variant.price.amount) <= 0) {
            throw new HttpException('The selected jewelry is unavailable', HttpStatus.CONFLICT);
          }
          if (shopifyJewelryCategory(product) === 'Engagement Rings') {
            throw new HttpException('This setting requires a complete quotation before payment', HttpStatus.CONFLICT);
          }
          const options = shopifyJewelryOptions(variant.selectedOptions, product.title);
          const ringSize = options.size || item.jewelry.size;
          if (!options.size && /Rings/.test(shopifyJewelryCategory(product))
            && (typeof ringSize !== 'string' || !/^(4[4-9]|5[0-9])$/.test(ringSize))) {
            throw new HttpException('Valid ring size is required', HttpStatus.BAD_REQUEST);
          }
          lines.push({ merchandiseId: variant.id, quantity, attributes: attributes([
            ['_Configuration ID', randomUUID()], ['_Jewelry ID', productId], ['_Jewelry', product.title],
            ...variant.selectedOptions.filter((option) => option.value !== 'Default Title')
              .map((option): [string, unknown] => [option.name, option.value]),
            ...(!options.size && ringSize ? [['Ring Size', ringSize] as [string, unknown]] : []),
          ]) });
          continue;
        }
        const id=this.jewelryId(item.jewelry.productId);
        const {material,color}=item.jewelry;
        if (!['silver','9k','14k','18k','platinum'].includes(material ?? '') || !(material === 'platinum' ? color === 'platinum' : ['white','yellow','rose'].includes(color ?? ''))) throw new HttpException('Jewelry material and color are required',HttpStatus.BAD_REQUEST);
        if (id.startsWith('engagement-rings-')) throw new HttpException('This setting requires a complete quotation before payment',HttpStatus.CONFLICT);
        const size=item.jewelry.size;
        if (id.startsWith('wedding-rings-') && (typeof size!=='string' || !/^(4[4-9]|5[0-9])$/.test(size))) throw new HttpException('Valid ring size is required',HttpStatus.BAD_REQUEST);
        const product=await getProduct('yaniga-jewelry-'+id);
        const variant=product.variants.nodes.find(v=>{const options=this.jewelryOptions(v);return options.material===material && options.color===color && (!options.size || options.size===size);});
        if (!variant?.availableForSale || variant.price?.currencyCode!=='THB' || !(Number(variant.price.amount)>0)) throw new HttpException('The selected jewelry configuration needs a confirmed quotation',HttpStatus.CONFLICT);
        lines.push({merchandiseId:variant.id,quantity,attributes:attributes([
          ['_Configuration ID',randomUUID()],['_Jewelry ID',id],['_Jewelry',product.title],['Material',material],['Color',color],['Ring Size',id.startsWith('wedding-rings-')?size:undefined],
        ])});
        continue;
      }
      if (!item.settingId && !item.diamondId) {
        throw new HttpException('Cart item requires a setting or diamond', HttpStatus.BAD_REQUEST);
      }
      const configurationId = randomUUID();
      let setting: ShopifyProduct | undefined;
      let diamond: ShopifyProduct | undefined;
      let settingVariant: ShopifyVariant | undefined;
      if (item.settingId) {
        const id = validatedId(item.settingId, 'Setting ID');
        const color = item.settingSnapshot?.color;
        if (typeof color !== 'string' || !/^[A-Za-z0-9_-]{1,80}$/.test(color)) {
          throw new HttpException('Setting color is required', HttpStatus.BAD_REQUEST);
        }
        setting = await getProduct(productHandle('setting', id));
        settingVariant = this.availableVariant(setting, color);
      }
      if (item.diamondId) {
        const id = validatedId(item.diamondId, 'Diamond ID');
        diamond = await getProduct(productHandle('diamond', id));
      }
      if (setting && settingVariant) {
        const specs = parseShopifySpecs(setting.descriptionHtml);
        const color = settingVariant.selectedOptions.find((option) =>
          option.name.toLowerCase() === 'color')?.value || '';
        const size = typeof item.ringSize === 'string' ? item.ringSize.trim() : '';
        if (!size || size.length > 20 || !/^[A-Za-z0-9 .-]+$/.test(size)) {
          throw new HttpException('Ring size is required', HttpStatus.BAD_REQUEST);
        }
        lines.push({
          merchandiseId: settingVariant.id,
          quantity,
          attributes: attributes([
            ['_Configuration ID', configurationId],
            ['_Setting ID', item.settingId],
            ['_Setting', setting.title],
            ['_Setting type', specs.settingType],
            ['_Shape', specs.shape],
            ['Material', specs.material],
            ['Color', color],
            ['Ring Size', size],
            ['_Diamond ID', item.diamondId],
            ['_Diamond', diamond?.title],
          ]),
        });
      }
      if (diamond) {
        const specs = parseShopifySpecs(diamond.descriptionHtml);
        const variant = this.availableVariant(diamond);
        lines.push({
          merchandiseId: variant.id,
          quantity,
          attributes: attributes([
            ['_Configuration ID', configurationId],
            ['_Diamond ID', item.diamondId],
            ['_Diamond', diamond.title],
            ['_Setting ID', item.settingId],
            ['_Setting', setting?.title],
            ['_Carat', specs.carat],
            ['_Shape', specs.shape],
            ['_Color', specs.color],
            ['_Clarity', specs.clarity],
            ['Cut', specs.cut],
            ['Origin', shopifyDiamondOrigin(diamond.productType, specs)],
            ['_Polish', specs.polish],
            ['_Symmetry', specs.symmetry],
            ['_Fluorescence', specs.fluorescence],
            ['_Table', specs.table],
            ['_Depth', specs.depth],
            ['_Measurements', specs.measurement],
            ['_L/W Ratio', specs.lengthWidthRatio],
            ['_Bit', specs.bit],
            ['_BC', specs.bc],
            ['_WT', specs.wt],
            ['_WC', specs.wc],
            ['_Milky', specs.milky],
            ['_Comment', specs.comment],
            ['_Stock No', specs.stockNo],
          ]),
        });
      }
    }
    const result = await this.graphql<{
      cartCreate: {
        cart: { checkoutUrl: string; lines: { nodes: Array<{ id: string }> } } | null;
        userErrors: Array<{ message: string }>;
        warnings?: Array<{message:string}>;
      };
    }>(CREATE_CART_MUTATION, {
      input: {
        buyerIdentity: { countryCode: 'TH' },
        lines,
      },
    });
    const payload = result.cartCreate;
    if(payload.warnings?.length) {
      throw new HttpException(payload.warnings.map(w=>w.message).join('; '),HttpStatus.CONFLICT);
    }
    if (payload.userErrors.length || !payload.cart?.checkoutUrl) {
      throw new HttpException(
        payload.userErrors.map((error) => error.message).join('; ') || 'Shopify could not create checkout',
        HttpStatus.CONFLICT,
      );
    }
    if (payload.cart.lines.nodes.length !== lines.length) {
      throw new HttpException('Shopify cart did not include every selected item', HttpStatus.CONFLICT);
    }
    const checkout = new URL(payload.cart.checkoutUrl);
    if (checkout.protocol !== 'https:' || !checkout.hostname) {
      throw new HttpException('Shopify returned an invalid checkout URL', HttpStatus.BAD_GATEWAY);
    }
    return { checkoutUrl: checkout.href };
  }
}
