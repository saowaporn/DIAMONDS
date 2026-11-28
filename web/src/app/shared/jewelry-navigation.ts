// The header dropdown keeps its still-life covers. Home uses separate worn-jewelry photos.
export const JEWELRY_NAVIGATION = [
  { id: 'womens-rings', title: "Women's Rings", image: '/assets/editorial/category-womens-rings-v2.jpg' },
  { id: 'mens-rings', title: "Men's Rings", image: '/assets/editorial/category-mens-rings-v2.jpg' },
  { id: 'couple-rings', title: 'Couple Rings', image: '/assets/editorial/category-couple-rings-v2.jpg' },
  { id: 'necklaces', title: 'Necklace', image: '/assets/editorial/category-necklaces-v2.jpg' },
  { id: 'earrings', title: 'Earrings', image: '/assets/editorial/category-earrings-v2.jpg' },
  { id: 'bracelets', title: 'Bracelet', image: '/assets/editorial/category-bracelets-v2.jpg' },
];

// Original generated photos with wine silk clothing and neutral skin tones; separate from the dropdown's still-life images.
export const JEWELRY_CATEGORY_PHOTOS: Record<string, { src: string; position: string }> = {
  'womens-rings': { src: '/assets/editorial/silk-worn-womens-rings-v6.jpg', position: '50% 50%' },
  'mens-rings': { src: '/assets/editorial/mens-ring-finger-v7.jpg', position: '50% 50%' },
  'couple-rings': { src: '/assets/editorial/silk-worn-couple-rings-v6.jpg', position: '50% 50%' },
  necklaces: { src: '/assets/editorial/silk-worn-necklaces-v6.jpg', position: '50% 50%' },
  earrings: { src: '/assets/editorial/silk-worn-earrings-v6.jpg', position: '50% 50%' },
  bracelets: { src: '/assets/editorial/silk-worn-bracelets-v6.jpg', position: '50% 50%' },
};
