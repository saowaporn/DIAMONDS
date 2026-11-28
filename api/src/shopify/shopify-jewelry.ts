interface ProductClassification {
  title: string;
  productType?: string;
  tags?: string[];
  collections?: { nodes: Array<{ handle: string; title: string }> };
}

const CATEGORIES: Array<[string, RegExp]> = [
  ['Bracelets', /bracelets?|bangles?|กำไล|สร้อยข้อมือ/i],
  ['Earrings', /earrings?|studs?|ต่างหู/i],
  ['Necklace', /necklaces?|pendants?|สร้อยคอ|จี้/i],
  ['Couple Rings', /couple[- ]rings?|matching[- ]rings?|แหวนคู่/i],
  ["Women's Rings", /wedding[- ]rings?[- ]+wom[ae]n|women'?s?[- ]+(wedding[- ]+)?rings?|แหวน(แต่งงาน)?ผู้หญิง/i],
  ["Men's Rings", /wedding[- ]rings?[- ]+m[ae]n|\bmen'?s?[- ]+(wedding[- ]+)?rings?|แหวน(แต่งงาน)?ผู้ชาย/i],
  ['Engagement Rings', /engagement[- ]rings?|แหวนหมั้น/i],
];

export function shopifyJewelryCategory(product: ProductClassification): string {
  const sources = [
    ...(product.collections?.nodes || []).flatMap((collection) => [collection.handle, collection.title]),
    product.productType || '', ...(product.tags || []), product.title,
  ];
  for (const value of sources) {
    const source = value.replace(/[’‘]/g, "'");
    const exact = CATEGORIES.find(([name]) => name.toLowerCase() === source.trim().toLowerCase());
    if (exact) return exact[0];
    const match = CATEGORIES.find(([, pattern]) => pattern.test(source));
    if (match) return match[0];
  }
  // A broad label such as "Ring Setting" must not hide a clearly named bracelet.
  return product.productType?.toLowerCase() !== 'ring setting'
    && sources.some((source) => /\brings?\b|แหวน/i.test(source)) ? 'Rings' : 'Jewelry';
}

export function shopifyJewelryOptions(
  selectedOptions: Array<{ name: string; value: string }>, title = '',
): { material: string; color: string; size?: string } {
  const option = (names: string[]) => selectedOptions.find((item) => names.includes(item.name.trim().toLowerCase()))?.value || '';
  const normalize = (value: string) => value.toLowerCase().replace(/[\s_-]/g, '');
  const metalOption = option(['material', 'metal']);
  const metal = normalize(metalOption);
  const material = /platinum/.test(metal) ? 'platinum' : /silver|sterling|925/.test(metal) ? 'silver'
    : metal.match(/(?:9|14|18)k/)?.[0] || (!metalOption ? title.toLowerCase().match(/\b(?:9|14|18)k\b/)?.[0] || '' : metal);
  const rawColor = normalize(option(['color', 'colour']) || title);
  const color = material === 'platinum' ? 'platinum' : /white|silver/.test(rawColor) ? 'white'
    : /rose|pink/.test(rawColor) ? 'rose' : /yellow|gold/.test(rawColor) ? 'yellow' : '';
  const size = option(['size', 'ring size']).trim();
  return { material, color, ...(size ? { size } : {}) };
}
