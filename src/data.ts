/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { Product, HeroSlide, Look, Testimonial } from './types.ts';

export const HERO_SLIDES: HeroSlide[] = [];

export const PRODUCTS: Product[] = [
  {
    id: 'nf_plum_petal_gown',
    name: 'The Plum Petal Gown',
    category: 'women',
    subcategory: 'Dresses & Gowns',
    price: 0,
    rating: 5,
    imageUrl: '/assets/products/plum-petal-gown.jpg',
    badge: 'Bestseller',
    inStock: true,
    description: 'Deep plum sheer organza and satin ballgown with tie-bow straps, 3D plum organza flower clusters across the sweetheart bodice, a sculpted hip bow with layered petal ruffles, and arched geometric appliqué panels.',
    sizes: ['XS', 'S', 'M', 'L', 'XL']
  },
  {
    id: 'nf_regal_tailored_set',
    name: 'The Regal Tailored Set',
    category: 'women',
    subcategory: 'Tops & Sets',
    price: 0,
    rating: 5,
    imageUrl: '/assets/products/regal-tailored-set.jpg',
    badge: 'Exclusive',
    inStock: true,
    description: 'Deep plum floral jacquard tailored two-piece set featuring a long-sleeve notched-lapel peplum blazer with a contrasting olive-green double-breasted corset waist insert and matching tailored shorts.',
    sizes: ['XS', 'S', 'M', 'L', 'XL']
  },
  {
    id: 'nf_indigo_fringe_boubou',
    name: 'The Striped Indigo Fringe Boubou',
    category: 'women',
    subcategory: 'Kaftans & Agbada',
    price: 0,
    rating: 5,
    imageUrl: '/assets/products/indigo-fringe-boubou.jpg',
    badge: 'New',
    inStock: true,
    description: 'Vibrant cobalt and white hand-dyed batik striped V-neck boubou kaftan finished with striped woven neckline trim, two front patch pockets, and long flowing cobalt hem fringe.',
    sizes: ['One Size', 'S', 'M', 'L', 'XL']
  },
  {
    id: 'nf_midnight_embellished_gown',
    name: 'The Midnight Embellished Gown',
    category: 'women',
    subcategory: 'Dresses & Gowns',
    price: 0,
    rating: 5,
    imageUrl: '/assets/products/midnight-embellished-gown.jpg',
    badge: 'Exclusive',
    inStock: true,
    description: 'Evening gown pairing sculpted sheer black organza petal sleeves and a black-piped sweetheart corset bodice with a draped black chiffon hip wrap and a gold-and-navy feather jacquard column skirt.',
    sizes: ['XS', 'S', 'M', 'L', 'XL']
  },
  {
    id: 'nf_emerald_tailored_set',
    name: 'The Emerald Tailored Set',
    category: 'women',
    subcategory: 'Tops & Sets',
    price: 0,
    rating: 5,
    imageUrl: '/assets/products/emerald-tailored-set.jpg',
    badge: 'New',
    inStock: true,
    description: 'Two-piece emerald woven tweed set featuring a short-sleeve notched-lapel peplum jacket with a single floral waist button and matching floor-length wide-leg trousers.',
    sizes: ['XS', 'S', 'M', 'L', 'XL']
  },
  {
    id: 'nf_amethyst_heritage_set',
    name: 'The Amethyst Heritage Set',
    category: 'women',
    subcategory: 'Tops & Sets',
    price: 0,
    rating: 5,
    imageUrl: '/assets/products/amethyst-heritage-set.jpg',
    badge: 'New',
    inStock: true,
    description: 'Structured multicolor floral brocade corset top with purple tie-shoulder straps and a pointed waist, paired with pleated wide-leg amethyst woven trousers.',
    sizes: ['XS', 'S', 'M', 'L', 'XL']
  },
  {
    id: 'nf_striped_heritage_vest',
    name: 'The Striped Heritage Vest',
    category: 'women',
    subcategory: 'Dresses & Gowns',
    price: 0,
    rating: 5,
    imageUrl: '/assets/products/striped-heritage-vest.jpg',
    badge: 'New',
    inStock: true,
    description: 'Sleeveless button-down collared vest mini dress cut from vibrant multicolored Ghanaian striped cloth, finished with two front patch pockets trimmed in natural raffia fringe.',
    sizes: ['XS', 'S', 'M', 'L', 'XL']
  },
  {
    id: 'nf_sapphire_patchwork_boubou',
    name: 'The Sapphire Patchwork Boubou',
    category: 'women',
    subcategory: 'Kaftans & Agbada',
    price: 0,
    rating: 5,
    imageUrl: '/assets/products/sapphire-patchwork-boubou.jpg',
    badge: 'New',
    inStock: true,
    description: 'Relaxed floor-length sapphire blue V-neck boubou with side hem slits, woven striped neckline trim, and hand-placed multicolor Ghanaian woven patchwork squares.',
    sizes: ['One Size', 'S', 'M', 'L', 'XL']
  },
  {
    id: 'nf_yellow_heritage_trousers',
    name: 'The Yellow-Accented Heritage Trousers',
    category: 'women',
    subcategory: 'Tops & Sets',
    price: 0,
    rating: 5,
    imageUrl: '/assets/products/yellow-heritage-trousers.jpg',
    badge: 'New',
    inStock: true,
    description: 'Drawstring high-waisted wide-leg African wax print trousers featuring bold yellow structured cargo flap pockets, styled with a fitted yellow sleeveless top.',
    sizes: ['XS', 'S', 'M', 'L', 'XL']
  },
  {
    id: 'nf_golden_tiered_ensemble',
    name: 'The Golden Tiered Ensemble',
    category: 'women',
    subcategory: 'Tops & Sets',
    price: 0,
    rating: 5,
    imageUrl: '/assets/products/golden-tiered-ensemble.jpg',
    badge: 'Exclusive',
    inStock: true,
    description: 'Marigold yellow two-piece set pairing a fitted crop top with a chunky wooden beaded halter strap and a high-waisted floor-length pleated skirt with a hip peplum.',
    sizes: ['XS', 'S', 'M', 'L', 'XL']
  },
  {
    id: 'nf_ivory_pleated_dress',
    name: 'The Ivory Pleated Dress',
    category: 'women',
    subcategory: 'Dresses & Gowns',
    price: 0,
    rating: 5,
    imageUrl: '/assets/products/ivory-pleated-dress.jpg',
    badge: 'New',
    inStock: true,
    description: 'Clean ivory cap-sleeve mini dress with a boat neckline, fitted waist bodice, asymmetrical draped hip panel, and a finely accordion-pleated A-line skirt.',
    sizes: ['XS', 'S', 'M', 'L', 'XL']
  },
  {
    id: 'nf_ivory_lace_gown',
    name: 'The Ivory Lace Gown',
    category: 'women',
    subcategory: 'Dresses & Gowns',
    price: 0,
    rating: 5,
    imageUrl: '/assets/products/ivory-lace-gown.jpg',
    badge: 'Exclusive',
    inStock: true,
    description: 'Full-length ivory floral lace mermaid gown with a structured sweetheart boned corset bodice, sheer high-neck long-sleeve lace overlay, and a scalloped lace train.',
    sizes: ['XS', 'S', 'M', 'L', 'XL']
  },
  {
    id: 'nf_golden_bloom_mini',
    name: 'The Golden Bloom Mini',
    category: 'women',
    subcategory: 'Dresses & Gowns',
    price: 0,
    rating: 5,
    imageUrl: '/assets/products/golden-bloom-mini.jpg',
    badge: 'Exclusive',
    inStock: true,
    description: 'Sculpted fit-and-flare mini dress in textured yellow and blue abstract colorblock fabric with double straps, twin 3D yellow fabric rose blooms at the bust, and a scalloped hem.',
    sizes: ['XS', 'S', 'M', 'L', 'XL']
  },
  {
    id: 'nf_sapphire_bow_dress',
    name: 'The Sapphire Bow Dress',
    category: 'women',
    subcategory: 'Dresses & Gowns',
    price: 0,
    rating: 5,
    imageUrl: '/assets/products/sapphire-bow-dress.jpg',
    badge: 'New',
    inStock: true,
    description: 'Knee-length tailored puff-sleeve sheath dress in multicolor chevron woven print with a solid sapphire shawl lapel collar, front buttons, and a structured waist bow sash.',
    sizes: ['XS', 'S', 'M', 'L', 'XL']
  },
  {
    id: 'nf_mosaic_elegance_gown',
    name: 'The Mosaic Elegance Gown',
    category: 'women',
    subcategory: 'Dresses & Gowns',
    price: 0,
    rating: 5,
    imageUrl: '/assets/products/mosaic-elegance-gown.jpg',
    badge: 'Exclusive',
    inStock: true,
    description: 'Floor-length evening mermaid gown combining a royal blue structured corset bodice, sheer black sleeves with multicolor mosaic cuffs, a checkered front panel, and a ruffled mermaid hem.',
    sizes: ['XS', 'S', 'M', 'L', 'XL']
  },
  {
    id: 'nf_petal_cascade_dress',
    name: 'The Petal Cascade Dress',
    category: 'women',
    subcategory: 'Dresses & Gowns',
    price: 0,
    rating: 5,
    imageUrl: '/assets/products/petal-cascade-dress.jpg',
    badge: 'Exclusive',
    inStock: true,
    description: 'Midi A-line dress featuring a plunging V-neck sleeveless bodice finished with ivory 3D organza petals and a voluminous skirt layered in watercolor blush-pink organza petals.',
    sizes: ['XS', 'S', 'M', 'L', 'XL']
  },
  {
    id: 'nf_tweed_peplum_suit',
    name: 'The Tweed Peplum Suit',
    category: 'women',
    subcategory: 'Tops & Sets',
    price: 0,
    rating: 5,
    imageUrl: '/assets/products/tweed-peplum-suit.jpg',
    badge: 'New',
    inStock: true,
    description: 'Tailored charcoal-black speckled boucle tweed two-piece suit with a square-neck long-sleeve button-front peplum top and matching below-the-knee pencil skirt.',
    sizes: ['XS', 'S', 'M', 'L', 'XL']
  },
  {
    id: 'nf_grand_agbada',
    name: 'Grand Agbada',
    category: 'men',
    subcategory: 'Kaftans & Agbada',
    price: 0,
    rating: 5,
    imageUrl: '/assets/products/grand-agbada.jpg',
    badge: 'Bestseller',
    inStock: true,
    description: 'Flowing jet-black three-piece ceremonial Agbada finished with champagne-gold geometric chest embroidery, a matching lower diamond motif, and tailored black trousers.',
    sizes: ['S', 'M', 'L', 'XL', 'XXL']
  },
  {
    id: 'nf_kofi_set',
    name: 'The Kofi Set',
    category: 'men',
    subcategory: 'Tops & Sets',
    price: 0,
    rating: 5,
    imageUrl: '/assets/products/kofi-set.jpg',
    badge: 'New',
    inStock: true,
    description: 'Warm camel two-piece set pairing a relaxed short-sleeve split V-neck tunic with stacked geometric chest embroidery and matching creased tailored trousers.',
    sizes: ['S', 'M', 'L', 'XL', 'XXL']
  },
  {
    id: 'nf_safari_coord',
    name: 'The Safari Co-ord',
    category: 'men',
    subcategory: 'Tops & Sets',
    price: 0,
    rating: 5,
    imageUrl: '/assets/products/safari-coord.jpg',
    badge: 'New',
    inStock: true,
    description: 'Crisp white short-sleeve tailored safari shirt with twin buttoned chest flap pockets and tortoise buttons, paired with matching creased straight-leg trousers.',
    sizes: ['S', 'M', 'L', 'XL', 'XXL']
  },
  {
    id: 'nf_block_panel_set',
    name: 'The Block Panel Set',
    category: 'men',
    subcategory: 'Tops & Sets',
    price: 0,
    rating: 5,
    imageUrl: '/assets/products/block-panel-set.jpg',
    badge: 'New',
    inStock: true,
    description: 'Relaxed short-sleeve mandarin-collar shirt in white with black and charcoal horizontal chest panels, paired with tailored black drawstring shorts.',
    sizes: ['S', 'M', 'L', 'XL', 'XXL']
  },
  {
    id: 'nf_peyami_jacket',
    name: 'The Peyami Jacket',
    category: 'men',
    subcategory: 'Outerwear & Smocks',
    price: 0,
    rating: 5,
    imageUrl: '/assets/products/peyami-jacket.jpg',
    badge: 'Exclusive',
    inStock: true,
    description: 'Chocolate brown vertically micro-pleated long-sleeve wrap jacket with an asymmetrical wide shawl collar and single statement button closure.',
    sizes: ['S', 'M', 'L', 'XL', 'XXL']
  },
  {
    id: 'nf_arabian_robe',
    name: 'Arabian Robe',
    category: 'men',
    subcategory: 'Kaftans & Agbada',
    price: 0,
    rating: 5,
    imageUrl: '/assets/products/arabian-robe.jpg',
    badge: 'Exclusive',
    inStock: true,
    description: 'Deep midnight-navy full-length mandarin-collar long-sleeve robe finished with gold dome placket buttons and subtle gold cuff trim.',
    sizes: ['S', 'M', 'L', 'XL', 'XXL']
  },
  {
    id: 'nf_mandarin_thobe',
    name: 'Mandarin Thobe',
    category: 'men',
    subcategory: 'Kaftans & Agbada',
    price: 0,
    rating: 5,
    imageUrl: '/assets/products/mandarin-thobe.jpg',
    badge: 'Exclusive',
    inStock: true,
    description: 'Deep royal-plum full-length tailored mandarin-collar thobe with gold front placket buttons, a chest welt pocket, and tailored cuffs.',
    sizes: ['S', 'M', 'L', 'XL', 'XXL']
  },
  {
    id: 'nf_mandarin_set',
    name: 'The Mandarin Set',
    category: 'men',
    subcategory: 'Tops & Sets',
    price: 0,
    rating: 5,
    imageUrl: '/assets/products/mandarin-set.jpg',
    badge: 'New',
    inStock: true,
    description: 'Crisp white short-sleeve mandarin-collar button-down shirt with subtle contrast collar-tip trim, paired with matching creased straight-leg trousers.',
    sizes: ['S', 'M', 'L', 'XL', 'XXL']
  }
];

export const LOOKS: Look[] = [];

export const TESTIMONIALS: Testimonial[] = [
  {
    id: 't1',
    name: 'Akosua',
    location: 'East Legon, Accra',
    tag: 'Ready-to-Wear',
    rating: 5,
    text: 'I bought a ready-to-wear dress for a wedding over the weekend and honestly, the fit was 10/10! No adjustments needed at all. The fabric quality is top tier.'
  },
  {
    id: 't2',
    name: 'Kofi',
    location: 'Kumasi',
    tag: 'Custom Made',
    rating: 5,
    text: "Ordered a custom-made kaftan set for my sister's engagement. Tailoring was neat, measurements were spot on, and they delivered right on schedule. Good job!"
  },
  {
    id: 't3',
    name: 'Ama',
    location: 'Tema',
    tag: 'Ready-to-Wear',
    rating: 5,
    text: 'Love their ready-to-wear collection! Needed a classy outfit for Sunday service and got it delivered to my doorstep in Tema. Super comfortable and stylish.'
  },
  {
    id: 't4',
    name: 'Kwadwo',
    location: 'Spintex, Accra',
    tag: 'Custom Made',
    rating: 5,
    text: 'Got a custom-made senator suit for a corporate dinner. The fit was sharp and everyone kept asking where I got it. Nnepa Foriwaa really knows their craft.'
  }
];
