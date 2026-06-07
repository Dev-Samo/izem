export interface IzemProduct {
  name: string;
  category: string;
  spec: string;
  description: string;
  giantText: string;
  image: string;
  bg: string;
  panel: string;
  stats: {
    energy: number;
    focus: number;
    hydrate: number;
  };
}

export const IZEM_CLASSIC_PRODUCTS: IzemProduct[] = [
  {
    name: 'IZEM CLASSIC',
    category: 'IZEM CLASSIC',
    spec: '25 cl | 42 Kcal | Vitamines B',
    description: "Le goût original qui a tout lancé. Un goût audacieux, un effet immédiat et l'élan pour vivre intensément.",
    giantText: 'CLASSIC',
    image: 'https://www.izemenergybyifri.dz/wp-content/uploads/2025/09/2.png',
    bg: '#121214',
    panel: '#1A73E8',
    stats: { energy: 95, focus: 90, hydrate: 80 }
  },
  {
    name: 'IZEM CERISE',
    category: 'IZEM CLASSIC',
    spec: '25 cl | 42 Kcal | Vitamines B',
    description: "L'intensité de la cerise noire rencontre l'énergie IZEM. Un mélange fruité et puissant.",
    giantText: 'CERISE',
    image: 'https://www.izemenergybyifri.dz/wp-content/uploads/2025/09/1.png',
    bg: '#561010',
    panel: '#D32F2F',
    stats: { energy: 92, focus: 88, hydrate: 85 }
  },
  {
    name: 'IZEM COCO MYRTILLE',
    category: 'IZEM CLASSIC',
    spec: '25 cl | 42 Kcal | Vitamines B',
    description: "L'alliance surprenante de la noix de coco et de la myrtille sauvage. Un voyage exotique.",
    giantText: 'MYRTILLE',
    image: 'https://www.izemenergybyifri.dz/wp-content/uploads/2025/09/3.png',
    bg: '#2E1E3F',
    panel: '#8E24AA',
    stats: { energy: 88, focus: 85, hydrate: 90 }
  },
  {
    name: 'IZEM POMME FIGUE',
    category: 'IZEM CLASSIC',
    spec: '25 cl | 42 Kcal | Vitamines B',
    description: "La fraîcheur de la pomme verte et la douceur de la figue. Un duo méditerranéen authentique.",
    giantText: 'POMME',
    image: 'https://www.izemenergybyifri.dz/wp-content/uploads/2025/09/4.png',
    bg: '#1B3A1C',
    panel: '#4CAF50',
    stats: { energy: 85, focus: 80, hydrate: 95 }
  },
  {
    name: 'IZEM PASTÈQUE FRAISE',
    category: 'IZEM CLASSIC',
    spec: '25 cl | 42 Kcal | Vitamines B',
    description: "La fusion de la pastèque juteuse et de la fraise sucrée. Un cocktail estival désaltérant.",
    giantText: 'PASTÈQUE',
    image: 'https://www.izemenergybyifri.dz/wp-content/uploads/2025/09/5.png',
    bg: '#4A1423',
    panel: '#E91E63',
    stats: { energy: 87, focus: 82, hydrate: 96 }
  },
  {
    name: 'IZEM TROPICAL',
    category: 'IZEM CLASSIC',
    spec: '25 cl | 42 Kcal | Vitamines B',
    description: "Une explosion de fruits tropicaux. Mangue, ananas et passion pour un boost exotique.",
    giantText: 'TROPICAL',
    image: 'https://www.izemenergybyifri.dz/wp-content/uploads/2025/09/design-sans-titre-46.png',
    bg: '#5C440A',
    panel: '#FFB300',
    stats: { energy: 90, focus: 85, hydrate: 92 }
  },
  {
    name: 'IZEM GRENADE',
    category: 'IZEM CLASSIC',
    spec: '25 cl | 42 Kcal | Vitamines B',
    description: "L'énergie antioxydante de la grenade. Un goût riche et acidulé, boosté au guarana.",
    giantText: 'GRENADE',
    image: 'https://www.izemenergybyifri.dz/wp-content/uploads/2026/01/design-sans-titre-42.png',
    bg: '#4A0000',
    panel: '#C62828',
    stats: { energy: 94, focus: 90, hydrate: 88 }
  },
  {
    name: 'IZEM FRAISE ABRICOT',
    category: 'IZEM CLASSIC',
    spec: '25 cl | 42 Kcal | Vitamines B',
    description: "La douceur de l'abricot et l'intensité de la fraise. Un duo ensoleillé pour un boost naturel.",
    giantText: 'FRAISE',
    image: 'https://www.izemenergybyifri.dz/wp-content/uploads/2026/01/design-sans-titre-40.png',
    bg: '#4E2111',
    panel: '#FF7043',
    stats: { energy: 86, focus: 82, hydrate: 94 }
  },
  {
    name: 'IZEM VANILLE MÛRE',
    category: 'IZEM CLASSIC',
    spec: '25 cl | 42 Kcal | Vitamines B',
    description: "La vanille crémeuse rencontre la mûre sauvage. L'énergie IZEM dans sa version la plus originale.",
    giantText: 'VANILLE',
    image: 'https://www.izemenergybyifri.dz/wp-content/uploads/2026/02/design-sans-titre-48.png',
    bg: '#1A1025',
    panel: '#7B1FA2',
    stats: { energy: 88, focus: 85, hydrate: 88 }
  }
];

export const IZEM_JUICY_PRODUCTS: IzemProduct[] = [
  {
    name: 'IZEM JUICY POIRE',
    category: 'IZEM JUICY',
    spec: '33 cl | 42 Kcal | Jus de fruits',
    description: "La poire juteuse dans un energy drink fruité et naturel. Avec du vrai jus de fruits.",
    giantText: 'POIRE',
    image: 'https://www.izemenergybyifri.dz/wp-content/uploads/2025/09/2000x2000-pet-juicy-poire.png',
    bg: '#2E3B1F',
    panel: '#8BC34A',
    stats: { energy: 85, focus: 80, hydrate: 95 }
  },
  {
    name: 'IZEM JUICY MANGUE',
    category: 'IZEM JUICY',
    spec: '33 cl | 42 Kcal | Jus de fruits',
    description: "La saveur exotique de la mangue mûre dans un energy drink fruité et vitaminé.",
    giantText: 'MANGUE',
    image: 'https://www.izemenergybyifri.dz/wp-content/uploads/2025/09/2000x2000-pet-juicy-mangue.png',
    bg: '#4E340A',
    panel: '#FF9800',
    stats: { energy: 88, focus: 82, hydrate: 92 }
  },
  {
    name: 'IZEM JUICY FRUITS ROUGES',
    category: 'IZEM JUICY',
    spec: '33 cl | 42 Kcal | Jus de fruits',
    description: "Un mélange intense de framboise, cassis et myrtille. La puissance des fruits rouges.",
    giantText: 'ROUGE',
    image: 'https://www.izemenergybyifri.dz/wp-content/uploads/2025/09/2000x2000-pet-juicy-fruits-rouges-1.png',
    bg: '#3A0C16',
    panel: '#E53935',
    stats: { energy: 86, focus: 80, hydrate: 90 }
  },
  {
    name: 'IZEM JUICY MOJITO',
    category: 'IZEM JUICY',
    spec: '33 cl | 42 Kcal | Jus de fruits',
    description: "Menthe fraîche et citron vert se rencontrent pour un goût cocktail rafraîchissant.",
    giantText: 'MOJITO',
    image: 'https://www.izemenergybyifri.dz/wp-content/uploads/2026/01/mojito-izem-energy-product-picture.png',
    bg: '#112B1B',
    panel: '#00E676',
    stats: { energy: 84, focus: 85, hydrate: 96 }
  }
];

export const IZEM_ZERO_PRODUCTS: IzemProduct[] = [
  {
    name: 'IZEM ZERO CLASSIC',
    category: 'IZEM ZERO',
    spec: '33 cl | 3 Kcal | Sans sucre',
    description: "Le goût original sans sucre ajouté. Seulement 3 Kcal, toute l'énergie sans compromis.",
    giantText: 'ZERO',
    image: 'https://www.izemenergybyifri.dz/wp-content/uploads/2025/09/zero-crassic.png',
    bg: '#000000',
    panel: '#9E9E9E',
    stats: { energy: 95, focus: 92, hydrate: 85 }
  },
  {
    name: 'IZEM ZERO CERISE',
    category: 'IZEM ZERO',
    spec: '33 cl | 3 Kcal | Sans sucre',
    description: "L'intensité de la cerise sans le sucre. L'énergie IZEM en version allégée.",
    giantText: 'CERISE',
    image: 'https://www.izemenergybyifri.dz/wp-content/uploads/2025/09/pet-zero-cerise.png',
    bg: '#260404',
    panel: '#B71C1C',
    stats: { energy: 92, focus: 88, hydrate: 86 }
  },
  {
    name: 'IZEM ZERO POMME FIGUE',
    category: 'IZEM ZERO',
    spec: '33 cl | 3 Kcal | Sans sucre',
    description: "La fraîcheur pomme-figue sans sucre. Un goût méditerranéen unique à 3 Kcal.",
    giantText: 'POMME',
    image: 'https://www.izemenergybyifri.dz/wp-content/uploads/2025/09/pet-zero-pomme-figue.png',
    bg: '#081708',
    panel: '#388E3C',
    stats: { energy: 88, focus: 85, hydrate: 94 }
  }
];

export const ALL_IZEM_PRODUCTS: IzemProduct[] = [
  ...IZEM_CLASSIC_PRODUCTS,
  ...IZEM_JUICY_PRODUCTS,
  ...IZEM_ZERO_PRODUCTS
];
