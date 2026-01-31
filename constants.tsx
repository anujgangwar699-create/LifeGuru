
import React from 'react';

export const BRAND_COLORS = {
  saffron: '#FF9933',
  gold: '#D4AF37',
  deepRed: '#8B0000',
  warmWhite: '#FFFAF0'
};

export const CAMPAIGN_DEFAULTS = {
  title: 'Sarva Rog Nivaran Chadhava',
  titleHindi: 'सर्व रोग निवारण चढ़ावा',
  subheading: 'For relief from illnesses and overall well-being',
  subheadingHindi: 'बीमारियों से मुक्ति और बेहतर स्वास्थ्य के लिए',
  price: 'Rs. 51',
  mandir: 'Maha Mrityunjaya Mandir, Kashi',
  date: '22 Jan 2026',
  cta: 'Book Now'
};

export interface Product {
  id: string;
  name: string;
  price: number;
  description: string;
  category: string;
  temple: string;
  imageUrl: string;
  featured?: boolean;
}

export const SACRED_PRODUCTS: Product[] = [
  {
    id: 'tulsi-1',
    name: 'Tulsi Patra',
    price: 51,
    description: 'Offering Tulsi brings peace, prosperity, and divine blessings into one’s life. It is believed to purify the soul and remove negative energies.',
    category: 'Raksha Chadhava',
    temple: 'Maha Mrityunjaya Mandir',
    imageUrl: 'https://images.unsplash.com/photo-1615485290382-441e4d019cb0?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'yellow-cloth',
    name: 'Yellow Cloth',
    price: 101,
    description: 'A sacred yellow cloth represents knowledge and happiness. Often used for wrapping deities or as an offering for protection and success.',
    category: 'Raksha Chadhava',
    temple: 'Maha Mrityunjaya Mandir',
    imageUrl: 'https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'white-cloth',
    name: 'White Cloth',
    price: 101,
    description: 'Symbol of purity and peace, offered to appease divine energies during special rituals and seek inner tranquility.',
    category: 'Raksha Chadhava',
    temple: 'Maha Mrityunjaya Mandir',
    imageUrl: 'https://images.unsplash.com/photo-1520006403909-838d6b92c22e?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'ganga-jal',
    name: 'Ganga Jal',
    price: 251,
    description: 'Pure water from the holy river Ganges, collected directly from Kashi. Essential for purification and holy rituals.',
    category: 'Raksha Chadhava',
    temple: 'Kashi Vishwanath',
    imageUrl: 'https://images.unsplash.com/photo-1590644365607-1c5a519a7a37?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'deep-daan-11',
    name: '11 Deep Daan',
    price: 121,
    description: 'A special offering of 11 oil lamps to light up the path of devotion and remove darkness from your life.',
    category: 'Special Offering',
    temple: 'Maha Mrityunjaya Mandir',
    imageUrl: 'https://images.unsplash.com/photo-1574340537025-06109968853b?auto=format&fit=crop&q=80&w=600',
    featured: true
  }
];

export const Logo = () => (
  <div className="flex items-center gap-2">
    <span className="font-marcellus text-2xl font-bold text-[#8B0000] tracking-tight">LifeGuru</span>
  </div>
);
