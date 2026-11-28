export type Localized<T> = { th: T; en: T };
export type ContentBlock =
  | { kind: 'heading'; text: string }
  | { kind: 'text'; text: string }
  | { kind: 'image'; src: string }
  | { kind: 'table'; rows: string[][] };
export interface ContentSection { title: string; blocks: ContentBlock[] }
export interface JewelryProduct {
  shopifyHandle?: string;
  descriptionHtml?: string;
  available?: boolean;
  variants?: import('../jewelry-order').JewelrySaleVariant[];
  id: string;
  category: string;
  name: string;
  price: number | null;
  shape: string;
  source: string;
  images: { src: string; color: string; name: string }[];
}
