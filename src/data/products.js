// Product catalog for the STORY concept store.
// To add or edit a product, change this file: name, price, colors and image.
// "tint" recolors the render (multiply blend). null = the render's own color.

export const PRODUCTS = [
  { id: 'x2pro', name: 'Story X2 Pro', cat: 'phones', type: 'phone', price: 899, tag: 'New', img: 'phone-pro',
    colors: [{ name: 'Titanium', hex: '#B7BAC2', tint: null }, { name: 'Graphite', hex: '#2B2E36', tint: '#4A4E58' }, { name: 'Dusk blue', hex: '#5C6582', tint: '#727DA3' }] },
  { id: 'x2', name: 'Story X2', cat: 'phones', type: 'phone', price: 699, tag: '', img: 'phone-x2',
    colors: [{ name: 'Graphite', hex: '#2B2E36', tint: '#4A4E58' }, { name: 'Mist', hex: '#A9B4D6', tint: '#B9C3E2' }, { name: 'Sand', hex: '#D8CDB8', tint: '#E6D9C0' }] },
  { id: 'a5', name: 'Story A5', cat: 'phones', type: 'phone', price: 399, tag: 'Best-seller', img: 'phone-a5',
    colors: [{ name: 'Midnight', hex: '#1F2333', tint: '#3A3F55' }, { name: 'Lilac', hex: '#B9B0E6', tint: '#CBC2F2' }, { name: 'Mint', hex: '#B8DCCB', tint: '#C6E8D6' }] },
  { id: 'x1pro', name: 'Story X1 Pro', cat: 'phones', type: 'phone', price: 649, tag: 'Last gen', img: 'phone-pro',
    colors: [{ name: 'Graphite', hex: '#2B2E36', tint: '#4A4E58' }, { name: 'Silver', hex: '#C9CCD3', tint: null }] },
  { id: 'tabs', name: 'Story Tab S', cat: 'tablets', type: 'tablet', price: 549, tag: '', img: 'tablet',
    colors: [{ name: 'Graphite', hex: '#2B2E36', tint: '#4A4E58' }, { name: 'Frost', hex: '#D9DDE8', tint: null }] },
  { id: 'budsair', name: 'Story Buds Air', cat: 'audio', type: 'buds', price: 129, tag: 'Best-seller', img: 'buds',
    colors: [{ name: 'Cloud', hex: '#EEF0F5', tint: null }, { name: 'Dusk blue', hex: '#5C6582', tint: '#7C86A8' }, { name: 'Midnight', hex: '#1F2333', tint: '#3A3F55' }] },
  { id: 'wave', name: 'Story Wave', cat: 'audio', type: 'headphones', price: 279, tag: 'New', img: 'headphones',
    colors: [{ name: 'Midnight', hex: '#1F2333', tint: '#3A3F55' }, { name: 'Cloud', hex: '#E3E5EC', tint: null }, { name: 'Navy', hex: '#2A2F5C', tint: '#4A5180' }] },
  { id: 'watch3', name: 'Story Watch 3', cat: 'watches', type: 'watch', price: 249, tag: 'New', img: 'watch',
    colors: [{ name: 'Aluminium', hex: '#C9CCD3', tint: null }, { name: 'Midnight', hex: '#1F2333', tint: '#3A3F55' }, { name: 'Dusk blue', hex: '#5C6582', tint: '#7C86A8' }] },
  { id: 'book14', name: 'Story Book 14', cat: 'laptops', type: 'laptop', price: 1099, tag: '', img: 'laptop',
    colors: [{ name: 'Space', hex: '#3A3E4A', tint: '#6A6E7A' }, { name: 'Silver', hex: '#C9CCD3', tint: null }] },
  { id: 'charge', name: 'Story Charge 120W', cat: 'accessories', type: 'charger', price: 49, tag: '', img: 'charger',
    colors: [{ name: 'Cloud', hex: '#EEF0F5', tint: null }, { name: 'Midnight', hex: '#1F2333', tint: '#3A3F55' }] }
];

export const CATS = [['all', 'All'], ['phones', 'Phones'], ['tablets', 'Tablets'], ['audio', 'Audio'], ['watches', 'Watches'], ['laptops', 'Laptops'], ['accessories', 'Accessories']];

export const SLIDES = [
  { id: 'x2pro', ghost: 'X2 PRO', name: 'New · Story X2 Pro', eyebrow: 'NEW · STORY X2 PRO', title: 'Power that feels', accent: 'effortless', sub: 'A 6.7 in display, a 5500 mAh battery and 120W charging, in a body under 200 g.', h: 440,
    specs: [['Battery', '5500 mAh', 'Two days, typical use'], ['Charging', '120W', 'Full in about 19 min'], ['Camera', '50 MP', 'Trio with 5x zoom']] },
  { id: 'budsair', ghost: 'BUDS AIR', name: 'Best-seller · Story Buds Air', eyebrow: 'BEST-SELLER · STORY BUDS AIR', title: 'Quiet, wherever you', accent: 'go', sub: 'Active noise cancelling, 36 hours with the case, and a fit you forget about.', h: 300,
    specs: [['Noise', 'ANC', 'Active cancelling'], ['Battery', '36 h', 'With the case'], ['Water', 'IP54', 'Sweat and rain']] },
  { id: 'wave', ghost: 'WAVE', name: 'New · Story Wave', eyebrow: 'NEW · STORY WAVE', title: 'The room goes', accent: 'silent', sub: 'Over-ear headphones with adaptive noise cancelling that listens to the room before you do.', h: 360,
    specs: [['Noise', 'Adaptive', 'ANC that reads the room'], ['Battery', '38 h', 'With ANC on'], ['Drivers', '42 mm', 'Hi-res sound']] },
  { id: 'a5', ghost: 'A5', name: 'Best-seller · Story A5', eyebrow: 'BEST-SELLER · STORY A5', title: 'Everything you need,', accent: 'nothing extra', sub: 'A big 6.5 in screen, a 5000 mAh battery and a dual camera, at a price that makes sense.', h: 400,
    specs: [['Price', '$399', 'Our most-picked phone'], ['Battery', '5000 mAh', 'All day and more'], ['Display', '90 Hz', '6.5 in, smooth scroll']] },
  { id: 'watch3', ghost: 'WATCH 3', name: 'New · Story Watch 3', eyebrow: 'NEW · STORY WATCH 3', title: 'A week on your', accent: 'wrist', sub: 'Heart, sleep and motion tracking on a bright display that dims itself at night.', h: 340,
    specs: [['Battery', '7 days', 'About a week'], ['Health', '24/7', 'Heart, sleep, motion'], ['Water', '5 ATM', 'Swim-ready']] }
];

export const INSIDE = {
  phone: { label: 'Phone', title: 'Inside the X2 Pro', sub: 'Five layers, one slim body.', mode: 'h',
    layers: [
      { name: 'Curved glass', sub: 'Edge to edge', w: 150, h: 300, r: 32, bg: 'var(--glass)', k: 'glass' },
      { name: 'Display', sub: '6.7 in, 120 Hz', w: 150, h: 300, r: 32, bg: '#0B0D14', k: 'display' },
      { name: 'Story S2 chip', sub: 'Cooler and faster', w: 150, h: 300, r: 32, bg: 'var(--sf2)', k: 'chip' },
      { name: 'Battery', sub: '5500 mAh', w: 150, h: 300, r: 32, bg: 'var(--sf2)', k: 'battery' },
      { name: 'Back and cameras', sub: '50 MP trio', w: 150, h: 300, r: 32, bg: '#B7BAC2', k: 'cams' }],
    specs: [['Display', '6.7 in AMOLED, 120 Hz'], ['Chip', 'Story S2'], ['Battery', '5500 mAh, 120W'], ['Build', 'Glass back, IP68']] },
  watch: { label: 'Watch', title: 'Inside Story Watch 3', sub: 'Every layer has a job.', mode: 'v',
    layers: [
      { name: 'Curved glass', sub: 'Edge to edge', w: 200, h: 80, r: 40, bg: 'var(--glass)', k: 'glass' },
      { name: 'Display', sub: 'Dims at night', w: 190, h: 70, r: 34, bg: '#0B0D14', k: 'display' },
      { name: 'Case and crown', sub: 'Brushed aluminium', w: 220, h: 88, r: 44, bg: 'var(--sf2)', k: 'crown' },
      { name: 'Battery', sub: 'About a week', w: 150, h: 56, r: 22, bg: 'var(--sf2)', k: 'battery' },
      { name: 'Sensor', sub: 'Heart, sleep, motion', w: 150, h: 84, r: '50%', bg: 'var(--sf2)', k: 'sensor' }],
    specs: [['Case', '44 mm aluminium'], ['Battery', 'About a week'], ['Health', 'Heart, sleep, motion'], ['Water', '5 ATM']] },
  buds: { label: 'Buds', title: 'Story Buds Air, out of the case', sub: 'Open the lid and they are ready.', mode: 'buds',
    points: [['Case', '36 h total'], ['Buds', 'ANC in each bud'], ['Fit', 'IP54, three tip sizes']],
    specs: [['Battery', '8 h buds, 36 h case'], ['Noise', 'Active cancelling'], ['Charging', 'USB-C and wireless'], ['Water', 'IP54']] },
  headphones: { label: 'Headphones', title: 'Story Wave, tuned for quiet', sub: 'Noise cancelling that adapts to the room.', mode: 'head',
    points: [['Adaptive ANC', 'Reads the room'], ['Battery', '38 h with ANC'], ['Drivers', '42 mm, hi-res']],
    specs: [['Noise', 'Adaptive ANC'], ['Battery', '38 h with ANC'], ['Drivers', '42 mm'], ['Weight', '254 g']] },
  laptop: { label: 'Laptop', title: 'Story Book 14 opens up', sub: 'Thin enough to forget it is in your bag.', mode: 'laptop',
    points: [['Display', '14.2 in, 120 Hz'], ['Battery', 'Up to 18 h'], ['Weight', '1.29 kg']],
    specs: [['Display', '14.2 in, 120 Hz'], ['Chip', 'Story M2'], ['Battery', 'Up to 18 h'], ['Weight', '1.29 kg']] }
};

export const BUNDLE_GROUPS = [
  { key: 'phone', step: '01', title: 'Choose a phone', ids: ['x2pro', 'x2', 'a5', 'x1pro'] },
  { key: 'audio', step: '02', title: 'Add audio', ids: ['budsair', 'wave'] },
  { key: 'watch', step: '03', title: 'Add a watch', ids: ['watch3'] }
];

export const BUNDLE_RATE = 0.1;
export const FREE_SHIPPING = 99;
export const SHIPPING_FEE = 9;
export const DISCOUNT_CODES = { STORY10: 0.1 };
