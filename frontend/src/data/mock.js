// Content for Mr. Coconetto — Simply Original
// Premium, professional, trustworthy content. Genuine claims only.

export const BRAND = {
  name: 'Mr. Coconetto',
  tagline: 'Simply Original',
  brandLine: 'Mr. Coconetto – Simply Original 🥥',
  logo: '/images/brand/mr-coconetto-logo.png',
  phone: '+91-8700331212',
  phoneRaw: '918700331212',
  email: 'mrcoconetto@gmail.com',
  heroVideo: '/videos/hero.mp4',
};

// Build a WhatsApp deep link with an optional prefilled message.
export const waLink = (msg) =>
  `https://wa.me/${BRAND.phoneRaw}${msg ? `?text=${encodeURIComponent(msg)}` : ''}`;

// The message that opens in WhatsApp from every "Get a Quote" / "Request a Quote" button.
// The customer fills in the details and sends it. (Editable: Sections → Get a Quote message.)
export const QUOTE = {
  message: [
    'Mr Coconetto & Banta Bro',
    'mein aapka hardik swagat hai! 🌴✨',
    '',
    'Aapke event ko royal touch dene ke liye humari team jald aapse connect karegi.',
    '',
    '🌟 Top Services:',
    '',
    '🥥 Personalized Coconut Branding',
    '🪵 Peel Hot-Stamping Branding',
    '🍾 Banta Bro - Live Goli Soda Bar',
    '🍸 Custom Hip Flasks & Stirrers',
    '🌴 Luxury Drink Counters',
    '',
    '📲 Catalog Dekhein:',
    '👉 WhatsApp: https://wa.me/c/918700331212',
    '🌐 Website: https://mrcoconetto.com',
    '',
    '📋 Customer Details:',
    '* Name:',
    '* Company Name:',
    '* Event Date & Location:',
    '',
    '🥥 Item & Service Requirements:',
    '* Customized Coconuts (Quantity):',
    '* Customized Banta Bottles (Quantity):',
    '* Live Stall Setup (Yes/No):',
    '* Company Staff Required (Yes/No):',
    '* Other Items (Stirrers/Flasks/Stamps):',
    '',
    'Yeh details milte hi hum aapko official Quotation / Invoice bhej denge.',
    '',
    '📞 Direct Call / Urgent Booking:',
    '+91 8700331212 | +91 8744087208',
  ].join('\n'),
};

// WhatsApp link for a quote button. `about` (optional) says what the visitor was looking at,
// e.g. "Gold Plan" — it is added as the first line so the team knows where the enquiry came from.
export const quoteLink = (about) => {
  const message = String(QUOTE.message || '').trim() || "Hi Mr. Coconetto! I'd like a quote for personalized coconuts.";
  return waLink(about ? `Enquiry for: ${about}\n\n${message}` : message);
};

// Social profiles — update these to the brand's exact handles.
export const slugify = (s) =>
  String(s).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

export const SOCIAL = {
  instagram: 'https://www.instagram.com/mrcoconettooffical',
  facebook: 'https://www.facebook.com/share/19M9d1JRzp/?mibextid=wwXIfr',
  youtube: 'https://www.youtube.com/@mrcoconetto',
};

export const PRODUCTS = [
  {
    slug: 'personalized-coconut',
    icon: 'Nut',
    name: 'Personalized Coconut',
    tagline: 'The signature',
    image:
      '/images/brand/personalized-coconut.webp',
    description:
      'Fresh A+ grade tender coconut, precision-engraved with names, hashtags, logos or monograms. The heart of every Mr. Coconetto setup.',
    features: ['Names, hashtag, logo or monogram', 'A+ grade, delivered chilled', 'Min. 100 coconuts'],
    // Shown on the product's own page (/products/personalized-coconut):
    price: '',
    details:
      'Every coconut is hand-picked for freshness and water content, chilled, and then engraved with your names, hashtag, logo or monogram. Served with a straw and a name flag, it is the welcome drink guests photograph first.',
    highlights: [
      { title: 'Engraved for your event', text: 'Names, initials, a wedding hashtag, a brand logo or a monogram — in Script, Classic or Modern lettering.' },
      { title: 'Fresh and chilled', text: 'A+ grade tender coconuts, delivered chilled and ready to serve.' },
      { title: 'See it before you order', text: 'Try your design on the live preview, then send the order in one tap.' },
    ],
    gallery: [],
  },
  {
    slug: 'coconut-stirrer',
    icon: 'Utensils',
    name: 'Coconut Stirrer',
    tagline: 'Sip in style',
    image: '/images/brand/product-stirrers.webp',
    description:
      'Elegant custom stirrers that pair with every personalized coconut — a premium finishing touch for your welcome drink.',
    features: ['Branded / themed stirrers', 'Food-safe & reusable options', 'Custom colours available'],
    price: '₹15 / pc',
    details:
      'Laser-cut stirrers carrying your monogram, hashtag or logo, crafted in mirror gold acrylic or eco-friendly wood. One in every coconut and every glass at the bar — and guests like to take them home.',
    highlights: [
      { title: 'Mirror gold acrylic', text: 'A glossy, luxe finish that catches the light in every photo.' },
      { title: 'Eco-friendly wood', text: 'A warm, natural look for haldi, mehndi and outdoor celebrations.' },
      { title: 'Cut to your artwork', text: 'Monogram, couple names, hashtag or brand logo — laser-cut to your design.' },
    ],
    gallery: [],
  },
  {
    slug: 'hip-flask',
    icon: 'FlaskConical',
    name: 'Hip Flask',
    tagline: 'Keepsake gifting',
    image: '/images/brand/product-hip-flask.webp',
    description:
      'Personalized hip flasks — a stylish gift or wedding favour, engraved with names, dates or your monogram.',
    features: ['Custom engraving', 'Great as return gifts', 'Premium packaging'],
    price: '₹200–₹350 / pc',
    details:
      'Premium matte and metallic hip flasks, custom engraved for groomsmen, VVIP hampers and corporate gifting. A keepsake that stays in use long after the celebration.',
    highlights: [
      { title: 'Custom engraving', text: 'Names, dates, a monogram or your logo, engraved to last.' },
      { title: 'Matte or metallic', text: 'Pick the finish that suits your theme or your brand.' },
      { title: 'Made for gifting', text: 'For groomsmen, VVIP hampers, return gifts and corporate gifting.' },
    ],
    gallery: [],
  },
  {
    slug: 'stamp',
    icon: 'Stamp',
    name: 'Custom Stamp',
    tagline: 'Your mark, everywhere',
    image: '/images/brand/product-stamp.webp',
    description:
      'Bespoke stamps for your monogram, logo or wedding hashtag — used to brand coconuts, tags and favours consistently.',
    features: ['Monogram / logo / hashtag', 'Crisp, repeatable branding', 'Made to your artwork'],
    price: '',
    details:
      'A stamp made from your own artwork — monogram, logo or wedding hashtag — so every coconut, tag and favour carries the same mark.',
    highlights: [
      { title: 'From your artwork', text: 'Send us your monogram, logo or hashtag and we make the stamp to match.' },
      { title: 'The same mark everywhere', text: 'Use it on coconuts, tags, favours and packaging for one consistent look.' },
      { title: 'Crisp every time', text: 'A clean, repeatable impression — the hundredth looks like the first.' },
    ],
    gallery: [],
  },
];

// Each product has its own page at /products/<name-in-small-letters>.
export const productSlug = (p) => slugify((p && p.name) || '') || (p && p.slug) || '';
export const findProduct = (slug) => PRODUCTS.find((p) => productSlug(p) === slug) || PRODUCTS.find((p) => p.slug === slug);
// Bundled drawings, used when a product has no picture of its own yet.
export const PRODUCT_ART = {
  'personalized-coconut': '/images/brand/personalized-coconut.webp',
  'coconut-stirrer': '/images/brand/product-stirrers.webp',
  'hip-flask': '/images/brand/product-hip-flask.webp',
  stamp: '/images/brand/product-stamp.webp',
};
export const productImage = (p) => (p && (p.image || PRODUCT_ART[p.slug])) || '';

// ---------------------------------------------------------------------------
// Banta Bro — the goli soda live bar (its own page: /banta-bro).
// Words and prices as supplied by the client.
// ---------------------------------------------------------------------------
export const BANTA = {
  showOnHome: true,
  image: '/images/brand/banta-bro-bottles.webp',
  badge: 'Pan-India Luxury Event Beverage • 28+ Cities',
  intro:
    'Elevate your destination weddings, sangeet nights, pool parties, and corporate galas with customized glass bottles, iconic nostalgic fizz, and a bespoke live bar setup crafted by Mr Coconetto.',
  cardPoints: [
    'Personalized Wedding & Brand Label Printing',
    'Chilled Live Bar Setup with Uniformed Staff',
    'Dispatch to Amritsar, Goa, Jaipur, Delhi NCR & more',
  ],
  stats: [
    { value: '28+', label: 'Cities Served' },
    { value: '6', label: 'Signature Flavors' },
    { value: '₹60', label: 'Custom Bottle / pc' },
  ],
  paymentTerms: '50% advance to confirm booking | 50% balance on dispatch.',
  eventTypes: ['Destination Wedding', 'Wedding / Reception', 'Sangeet / Mehndi / Haldi', 'Pool Party', 'Corporate Event', 'Birthday / Private Party', 'Other'],
  about:
    "India's premier luxury retro Goli Soda live bar & customized event beverage experience, proudly serving grand celebrations across 28+ cities.",
  address: 'Sharma Colony, Budh Vihar Phase 2, Rohini, Delhi',
  phones: '+91 8700331212 / +91 8744087208',
};

export const BANTA_FLAVORS = [
  { icon: 'Citrus', tag: 'Best Seller', name: 'Lemon', text: 'Classic tangy fizz with zesty fresh lime notes — the timeless Indian refresher everyone loves.' },
  { icon: 'Sun', tag: 'Vibrant Pop', name: 'Fenta', text: 'Zesty orange sparkle bursting with juicy citrus sweetness and playful fizzy energy.' },
  { icon: 'Flame', tag: 'Desi Favorite', name: 'Masala', text: 'Chatpata Indian spice blend with roasted cumin, black salt, and a sharp effervescent kick.' },
  { icon: 'Grape', tag: 'Nostalgic Hit', name: 'Kala Khatta', text: 'Sweet-sour nostalgic berry fusion inspired by iconic jamun flavours and street-style summers.' },
  { icon: 'Beer', tag: 'Non-Alcoholic', name: 'Fruit Beer', text: 'Crisp creamy malt-style fizz with rich fruity undertones — a guaranteed crowd-pleaser at sangeets.' },
  { icon: 'Snowflake', tag: 'Modern Twist', name: 'Blueberry', text: 'Cool modern berry twist combining vibrant electric blue colour with crisp sparkling sweetness.' },
];

export const BANTA_PACKAGES = [
  {
    icon: 'CupSoda',
    name: 'Customized Goli Soda Bottle',
    text: 'Personalized wedding monogram or corporate brand label on every glass bottle.',
    prices: [{ when: '', price: '₹60', unit: '/ pc' }],
    note: '',
    points: ['Choice of any 6 signature flavors', 'High-quality custom waterproof label', 'Pan-India safe crate dispatch'],
    button: 'Request Bottle Quote',
    popular: false,
  },
  {
    icon: 'Martini',
    name: 'Live Bar Counter + 2 Staff',
    text: 'Complete luxury setup with chilled service counter and two uniformed bartenders.',
    prices: [{ when: '', price: '₹8,000', unit: '/ event' }],
    note: 'Within 80 km of Delhi NCR',
    points: ['Aesthetic retro-luxury bar counter', '2 dedicated live bar service staff', 'Ice tubs & chilled presentation setup'],
    button: 'Book Live Bar Now',
    popular: true,
  },
  {
    icon: 'Users',
    name: 'Extra Service Staff',
    text: 'Scale your hospitality seamlessly for grand guest counts and destination weddings.',
    prices: [
      { when: 'Within 80 km', price: '₹2,000', unit: '/ staff' },
      { when: 'Beyond 80 km', price: '₹3,000', unit: '/ staff' },
    ],
    note: '',
    points: ['Well-groomed & trained hospitality team', 'Smooth marble-pop serving experience'],
    button: 'Add to Package',
    popular: false,
  },
];

export const BANTA_ADDONS = [
  { icon: 'WandSparkles', name: 'Acrylic / Wooden Drink Stirrers', price: '₹15 / pc', text: 'Laser-cut customized monograms, hashtags, or logos crafted in mirror gold acrylic or eco-friendly wood.', link: '/products/coconut-stirrer' },
  { icon: 'Box', name: 'Reusable Metal Ice Cubes', price: '₹120 / pc', text: 'Food-grade stainless steel chilling cubes that keep beverages ice-cold without diluting the flavor.', link: '' },
  { icon: 'Gift', name: 'Engraved VIP Hip Flasks', price: '₹200–₹350 / pc', text: 'Premium matte & metallic hip flasks custom engraved for groomsmen, VVIP hampers, and corporate gifting.', link: '/products/hip-flask' },
];

export const BANTA_HIGHLIGHTS = [
  { icon: 'MapPinned', title: 'Pan-India Dispatch', text: 'Trusted across 28+ cities including Amritsar, Goa, Jaipur, Delhi NCR, Udaipur & more.' },
  { icon: 'Palette', title: 'Custom Label Branding', text: 'Tailored wedding logos, couple hashtags, or corporate branding printed cleanly on every bottle.' },
  { icon: 'ThermometerSnowflake', title: 'Hygiene & Chilled Service', text: 'Sanitized glass bottles delivered and served crisp, icy, and refreshing from start to finish.' },
  { icon: 'UserCheck', title: 'Dedicated Live Bar Team', text: 'Uniformed, polite staff trained to deliver fast service and theatrical marble-pop energy.' },
];

export const NAV_LINKS = [
  { label: 'Home', href: '/#home' },
  { label: 'About Us', href: '/#about' },
  { label: 'Services', href: '/#services' },
  { label: 'Plans', href: '/#plans' },
  { label: 'FAQs', href: '/#faqs' },
  { label: 'Contact', href: '/#contact' },
];

export const HERO = {
  heading: 'Personalized Coconuts for Weddings, Events & Celebrations',
};

export const HERO_SLIDES = [
  { tag: 'Weddings & Engagements', title: 'Personalized Coconuts for Weddings', text: "Carved with the couple's names, hashtag and date.", image: '/images/brand/hero-1.jpg' },
  { tag: 'Mr. Coconetto Live', title: 'Fresh. Personalized. Unforgettable.', text: 'Fresh tender coconuts turned into a premium welcome experience.', video: '/videos/hero.mp4' },
  { tag: 'Corporate Events', title: 'Customized Coconuts that Impress', text: 'Your company logo stamped on every coconut.', image: '/images/brand/service-5.jpg' },
  { tag: 'Customized Coconut Bar', title: 'A Live Coconut Bar for Your Event', text: 'Hygienically prepared on site and served chilled.', image: '/images/brand/service-6.jpg' },
  { tag: 'Destination Weddings', title: 'Delivered Chilled, Pan-India', text: 'Udaipur, Goa, Jaipur and more — 25+ cities covered.', image: '/images/brand/hero-3.jpg' },
];

export const CUSTOMIZER = {
  label: 'Make It Yours',
  title: 'Customize Your',
  script: 'Coconut',
  subtitle:
    'Type what you want printed, add your event, and see it come alive on the coconut — then submit your order.',
  image: '/images/brand/customizer-coconut.webp',
  maxChars: 60,
  engraveNote:
    'Type names, initials or a #hashtag to see it live. Logos & photos are hand-engraved by our team after you order — just mention them on WhatsApp.',
  // Straw with a paper flag: the customer types a name on it.
  straw: true,
  strawImage: '/images/brand/customizer-straw.webp',
  // Where things sit on the coconut picture, 0 (left / top) to 100 (right / bottom).
  // Only needs changing when another coconut picture is used.
  positions: { strawLeft: 50, strawTop: 45.6, strawSize: 100, textLeft: 50, textTop: 65 },
};

export const MARQUEE_ITEMS = [
  'Personalized Coconuts',
  'Weddings & Engagements',
  'Haldi Ceremony',
  'Mehndi Night',
  'Birthday Parties',
  'Corporate Events',
  'Brand Promotions',
  'Baraat Swagat',
  'Destination Weddings',
  'Customized Coconut Bar',
];

export const HERO_FEATURES = [
  { icon: 'Check', text: '1000+ Events Served' },
  { icon: 'Cpu', text: 'Precision Custom Engraving' },
  { icon: 'MapPin', text: 'Pan-India Delivery' },
  { icon: 'Star', text: 'A+ Grade Coconuts' },
];

export const EVENT_TYPES = [
  {
    title: 'Wedding',
    subtitle: 'Personalized Coconuts for Your Big Day',
    image: '/images/brand/hero-1.jpg',
  },
  {
    title: 'Corporate Event',
    subtitle: 'Customized Coconuts that Impress',
    image: '/images/brand/service-5.jpg',
  },
  {
    title: 'Sangeet & Mehndi',
    subtitle: 'A Fresh, Fun Welcome Drink',
    image: '/images/brand/service-2.jpg',
  },
];

export const STATS = [
  { value: '1000+', label: 'Events Served' },
  { value: '25+', label: 'Cities Covered' },
  { value: 'Fresh', label: '& Hygienically Prepared' },
  { value: '100+', label: 'Custom Designs' },
];

export const SERVICES = [
  {
    tag: 'Wedding',
    title: 'Customized Coconut for Wedding',
    image: '/images/brand/hero-1.jpg',
    description:
      'Welcome your wedding guests with fresh, personalized coconuts carved with the couple\'s names, wedding hashtag and date.',
    customization: 'Couple names, hashtag, date, floral motifs',
    minOrder: 'Min. 100 coconuts',
  },
  {
    tag: 'Haldi',
    title: 'Personalized Coconut for Haldi',
    image: '/images/brand/service-2.jpg',
    description:
      'Add a refreshing, on-theme touch to your Haldi with customized coconuts served chilled and ready to sip.',
    customization: 'Names, marigold theme, custom tags',
    minOrder: 'Min. 100 coconuts',
  },
  {
    tag: 'Mehndi',
    title: 'Personalized Coconut for Mehndi',
    image: '/images/brand/service-6.jpg',
    description:
      'Green, vibrant and Instagram-ready — customized coconuts that match your Mehndi night decor beautifully.',
    customization: 'Mehndi motifs, names, event date',
    minOrder: 'Min. 100 coconuts',
  },
  {
    tag: 'Birthday',
    title: 'Personalized Coconut for Birthdays',
    image: '/images/brand/service-4.jpg',
    description:
      'Make every birthday extra special with fresh coconuts engraved with the name, age and a fun message.',
    customization: 'Name, age, message, theme colours',
    minOrder: 'Min. 100 coconuts',
  },
  {
    tag: 'Corporate',
    title: 'Customized Coconut for Corporate Events',
    image: '/images/brand/service-5.jpg',
    description:
      'A healthy, premium welcome drink for conferences and offsites — coconuts stamped with your company logo.',
    customization: 'Company logo, tagline, event branding',
    minOrder: 'Min. 100 coconuts',
  },
  {
    tag: 'Promotions',
    title: 'Coconut Bar for Brand Promotions',
    image: '/images/brand/service-3.jpg',
    description:
      'Turn heads at launches and expos with a live customized coconut bar branded end-to-end for your campaign.',
    customization: 'Logo engraving, branded cart, staff',
    minOrder: 'Min. 150 coconuts',
  },
  {
    tag: 'Baraat',
    title: 'Baraat Swagat & Wedding Welcome',
    image: '/images/brand/hero-2.jpg',
    description:
      'A refreshing coconut welcome for the baraat — the perfect coconut for wedding welcome moments in the heat.',
    customization: 'Names, welcome message, decor tags',
    minOrder: 'Min. 100 coconuts',
  },
  {
    tag: 'Destination',
    title: 'Destination Weddings',
    image: '/images/brand/hero-3.jpg',
    description:
      'Pan-India delivery to destination venues — Udaipur, Goa, Jaipur and more — with fresh, personalized coconuts.',
    customization: 'Full-service setup & CocoBoys',
    minOrder: 'Min. 100 coconuts',
  },
];

export const PLANS = [
  {
    name: 'Gold Plan',
    subtitle: 'Basic Starter Plan',
    highlight: false,
    description: 'Personalized coconuts delivered fresh to your venue — perfect for smaller, self-managed setups.',
    features: [
      'Premium personalized coconuts — A+ grade & chilled',
      'Choice of engraving: names, hashtag or logo',
      'Opener / punching key for easy serving',
      'Safe, timely delivery to your city or venue',
    ],
    note: 'Serving staff, table/counter setup and décor to be managed by your team.',
    footer: 'Ideal for those who want fresh personalized coconuts without on-site service.',
    minimum: 'Minimum 100 Coconuts',
  },
  {
    name: 'Diamond Plan',
    subtitle: 'Full-Service Experience',
    highlight: true,
    badge: 'Most Preferred',
    description: 'Personalized coconuts plus trained staff to serve — you enjoy the event, we handle the rest.',
    features: [
      'Everything in the Gold Plan',
      'Personalized coconuts with bespoke engraving',
      'Well-groomed, trained CocoBoys for serving & counter',
      'Logistics, travel & stay of the team handled by us',
    ],
    note: 'Table & counter to be provided by your team.',
    footer: 'Transport, stay, food & travel — every detail handled by the Mr. Coconetto team.',
    minimum: 'Minimum 100 Coconuts',
  },
  {
    name: 'Platinum Plan',
    subtitle: 'Our Most Loved, Luxury Choice',
    highlight: false,
    description: 'A truly hassle-free, premium coconut bar experience — the top choice of wedding planners.',
    features: [
      'Everything in the Diamond Plan',
      'Signature Live Coco Cart with designer décor',
      'Personalized coconuts with bespoke engraving',
      'Complete setup, serving & counter management',
    ],
    note: '',
    footer: 'From setup and serving to travel and transport — every detail handled flawlessly.',
    minimum: 'Minimum 100 Coconuts',
  },
];

export const CITIES = [
  'Delhi', 'Mumbai', 'Bangalore', 'Hyderabad', 'Jaipur', 'Chandigarh', 'Pune',
  'Agra', 'Ahmedabad', 'Alibagh', 'Bhopal', 'Chennai', 'Indore',
  'Jaisalmer', 'Jodhpur', 'Kanpur', 'Kolkata', 'Lucknow', 'Ludhiana',
  'Mussoorie', 'Nagpur', 'Patna', 'Surat', 'Udaipur', 'Vadodara',
];

export const WHY_CHOOSE = [
  {
    num: '01',
    icon: 'Cpu',
    title: 'Precision Custom Engraving',
    description: 'Refined, intricate engraving on every coconut — from names and hashtags to monograms, logos and floral motifs.',
    tag: 'Signature Craft',
  },
  {
    num: '02',
    icon: 'Award',
    title: 'A+ Grade Quality',
    description: 'Every coconut is A+ grade, handpicked for freshness, sweetness and water volume — and delivered chilled.',
    tag: 'Premium Quality',
  },
  {
    num: '03',
    icon: 'Clock',
    title: 'On-Time Delivery',
    description: 'Our logistics team ensures your personalized coconuts reach the venue fresh, chilled and exactly on schedule.',
    tag: 'Reliable',
  },
  {
    num: '04',
    icon: 'Palette',
    title: '100+ Design Options',
    description: 'From carved monograms and stamped logos to pull-tab openings — 100+ styles to match your event theme.',
    tag: 'Fully Custom',
  },
  {
    num: '05',
    icon: 'Globe',
    title: 'Pan-India Presence',
    description: 'Serving 25+ cities across India — from destination weddings to corporate events, we deliver everywhere.',
    tag: 'Pan-India Reach',
  },
  {
    num: '06',
    icon: 'Trophy',
    title: 'Trusted by 1000+ Events',
    description: 'From intimate celebrations to grand weddings, Mr. Coconetto is a trusted name for customized coconut bars.',
    tag: 'Trusted Brand',
  },
];

export const OCCASIONS = [
  'Anniversary Celebration', 'Award Ceremony', 'Baby Shower', 'Birthday Party',
  'Corporate Events', 'Engagement Function', 'Festival Parties', 'Get Together',
  'Grand Opening', 'House Warming', 'Kitty Party', 'Networking Events',
  'Office Parties', 'Pool / Beach Party', 'Promotional Events', 'Reunions',
  'Wedding Ceremony', 'Wedding Favour', 'Wedding Invitation', 'Welcome Drink',
];

export const TESTIMONIALS = [
  { name: 'Aditya Raj', city: 'Hyderabad', text: 'We loved the creative, customized coconut concept. Absolutely refreshing, and the team\'s service was top-notch.' },
  { name: 'Aakansha & Avinash', city: 'Chandigarh', text: 'You made our wedding functions so stylish with personalized coconuts. Thank you for making our day unforgettable.' },
  { name: 'Ajit Singh', city: 'Jodhpur', text: 'We sent stamped coconut water as a wedding favour and everyone loved the concept. Beautifully done!' },
  { name: 'Bharti Singh', city: 'Agra', text: 'Great attention to detail and a creative approach. They helped set a new trend at our wedding. Very professional!' },
  { name: 'Aditya Khandelwal', city: 'Udaipur', text: 'A refreshing new concept. The customized coconuts looked amazing and truly elevated our function.' },
  { name: 'Priya Mathur', city: 'Delhi', text: 'Such an attractive welcome drink for guests — everyone loved the unique concept and top-quality tender coconuts.' },
];

export const FAQS = [
  {
    q: 'What is the minimum order for personalized coconuts?',
    a: 'Our minimum order is 100 personalized coconuts per event. This helps us maintain premium A+ grade quality and freshness for every celebration.',
  },
  {
    q: 'How far in advance should we book?',
    a: 'We recommend booking 15–20 days in advance for the best design customization and planning. Last-minute requests are accommodated based on availability.',
  },
  {
    q: 'Do you offer pan-India delivery?',
    a: 'Yes. We deliver customized coconuts across 25+ cities in India including Delhi, Mumbai, Hyderabad, Bangalore, Jaipur, Pune and Chandigarh, plus popular destination-wedding hubs.',
  },
  {
    q: 'What can you customize on the coconut?',
    a: 'We offer 100+ design options including names, wedding hashtags, dates, company logos, monograms and floral motifs — all with precision custom engraving.',
  },
  {
    q: 'Are the coconuts fresh and hygienic?',
    a: 'Absolutely. Every coconut is A+ grade tender coconut, handpicked for sweetness and water volume, and delivered chilled with complete hygiene in every serve.',
  },
  {
    q: 'What is included in each plan?',
    a: 'The Gold plan includes personalized coconuts, straws and an opener. The Diamond plan adds trained CocoBoys for serving. The Platinum plan is a full-service experience with our signature Live Coco Cart.',
  },
];

export const ABOUT = {
  label: 'About Us',
  titleLine1: "We Don't Just",
  titleLine2: 'Serve Coconuts.',
  script: 'We Create Experiences.',
  intro:
    'Mr. Coconetto — Simply Original is a premium personalized coconut brand, redefining the way coconuts are presented at weddings, corporate events, celebrations and luxury occasions across India.',
  mascot:
    '/images/brand/mascot.webp',
  product:
    '/images/brand/personalized-coconut.webp',
  story:
    'What started with a simple belief — that a natural fruit could become a premium experience — has grown into a trusted name for customized coconut bars. We combine fresh A+ grade tender coconuts with precision custom engraving and professional service to make every occasion memorable.',
  promise: [
    'Fresh Quality — handpicked A+ grade coconuts, delivered chilled',
    'Premium Presentation — designer setups and a signature coconut bar',
    'Personalized Designs — names, logos and 100+ custom options',
    'Professional Service — trained team and reliable logistics',
    'Pan-India Reach — 25+ cities and destination venues',
  ],
  points: [
    {
      icon: 'Sparkles',
      title: 'Customised to Perfection',
      description:
        'From personalized names & hashtags to premium logo branding and bespoke designs, every coconut is crafted to make your occasion different, memorable and unmistakably yours.',
    },
    {
      icon: 'Leaf',
      title: 'Freshness You Can Trust',
      description:
        'We use only handpicked, farm-fresh coconuts ensuring natural taste, maximum freshness and complete hygiene in every serve.',
    },
    {
      icon: 'ShieldCheck',
      title: 'Customized Coconut Bar Experience',
      description:
        'Our signature setups combine premium presentation, creative concepts and professional service — turning a simple coconut into an experience your guests remember.',
    },
  ],
  badges: [
    { icon: 'Leaf', label: 'Fresh' },
    { icon: 'PencilRuler', label: 'Customised' },
    { icon: 'ShieldCheck', label: 'Hygienic' },
    { icon: 'Gem', label: 'Premium' },
  ],
};

export const ABOUT_STATS = [
  { icon: 'Star', value: '1000+', label: 'Events Served' },
  { icon: 'MapPin', value: '25+', label: 'Cities Pan India' },
  { icon: 'Smile', value: 'Fresh', label: '& Hygienically Prepared' },
  { icon: 'Users', value: '100+', label: 'Custom Designs' },
];

export const FOUNDER = {
  name: 'Rupesh Gaur',
  role: 'Founder, Mr. Coconetto',
  photo:
    '/images/brand/founder.webp',
  bio:
    'Started with a simple belief — to turn a natural fruit into a premium experience. Today, Mr. Coconetto is a trusted name for customized coconut bars across India.',
};

export const CONTACT = {
  heading: 'Get a Personalized Coconut Quote',
  subheading:
    'Tell us about your event and we\'ll share a custom quote. Prefer chatting? Get a quote on WhatsApp or call us directly.',
  eventTypes: [
    'Wedding', 'Haldi', 'Mehndi', 'Sangeet', 'Birthday',
    'Corporate Event', 'Brand Promotion', 'Baraat Swagat',
    'Destination Wedding', 'Other',
  ],
};

// Pictures in the Instagram strip above the footer.
export const INSTAGRAM_FEED = [
  '/images/brand/hero-1.jpg',
  '/images/brand/service-2.jpg',
  '/images/brand/hero-2.jpg',
  '/images/brand/service-4.jpg',
  '/images/brand/service-5.jpg',
  '/images/brand/hero-3.jpg',
];

// Pictures used on every city page (/cities/delhi …).
export const CITY_PAGE = {
  heroImage: '/images/brand/hero-1.jpg',
  gallery: ['/images/brand/hero-2.jpg', '/images/brand/service-4.jpg', '/images/brand/service-5.jpg'],
};

// ---- Blog ----
export const BLOGS = [
  {
    slug: '10-unique-wedding-coconut-ideas',
    title: '10 Unique Wedding Coconut Ideas for Your Big Day',
    excerpt: 'Personalized coconuts are the freshest wedding trend in India. Here are 10 creative ways to use customized coconuts across your wedding functions.',
    image: '/images/brand/hero-1.jpg',
    date: '2026-06-01',
    readTime: '5 min read',
    keywords: ['Wedding Coconut', 'Personalized Coconut for Weddings', 'Customized Coconut for Wedding'],
    content: [
      { type: 'p', text: 'A personalized coconut is more than a welcome drink — it is a keepsake your guests remember. From carved monograms to your wedding hashtag, customized coconuts add a fresh, tropical touch to every function.' },
      { type: 'h', text: '1. Couple Monogram Coconuts' },
      { type: 'p', text: 'Engrave the couple\'s initials for an elegant, timeless look at the mandap or welcome counter.' },
      { type: 'h', text: '2. Wedding Hashtag Coconuts' },
      { type: 'p', text: 'Add your wedding hashtag so guests can snap and share — a personalized coconut for weddings that doubles as social buzz.' },
      { type: 'h', text: '3–10. More Ideas' },
      { type: 'ul', items: ['Haldi-themed marigold coconuts', 'Baraat Swagat welcome coconuts', 'Sangeet night neon tags', 'Mehndi green-motif coconuts', 'Guest name coconuts as favours', 'Live coconut bar with CocoBoys', 'Destination-wedding chilled coconuts', 'Floral engraving to match decor'] },
      { type: 'p', text: 'Want a custom design for your date and venue? Get a quote on WhatsApp and our team will help you plan the perfect wedding coconut experience.' },
    ],
  },
  {
    slug: 'personalized-coconut-for-weddings-guide',
    title: 'Personalized Coconut for Weddings – Everything You Need to Know',
    excerpt: 'A complete guide to personalized coconuts for weddings — designs, minimum order, freshness, delivery and how to book across India.',
    image: '/images/brand/hero-2.jpg',
    date: '2026-05-24',
    readTime: '6 min read',
    keywords: ['Personalized Coconut for Weddings', 'Personalized Coconut India', 'Wedding Coconut'],
    content: [
      { type: 'p', text: 'Personalized coconuts have become a signature welcome experience at Indian weddings. Here is everything you need to know before booking.' },
      { type: 'h', text: 'What is a personalized coconut?' },
      { type: 'p', text: 'It is a fresh A+ grade tender coconut, custom-engraved with names, your wedding hashtag, date or a floral motif, and served chilled with a straw.' },
      { type: 'h', text: 'Minimum order and booking' },
      { type: 'p', text: 'The typical minimum order is 100 coconuts. We recommend booking 15–20 days in advance for the best customization.' },
      { type: 'h', text: 'Freshness and delivery' },
      { type: 'p', text: 'Every coconut is handpicked, delivered chilled, and available pan-India — including destination-wedding hubs like Udaipur, Goa and Jaipur.' },
    ],
  },
  {
    slug: 'best-wedding-welcome-drink-ideas-india',
    title: 'Best Wedding Welcome Drink Ideas in India',
    excerpt: 'From coconut water to mocktails — the best wedding welcome drink ideas, and why a personalized coconut for wedding welcome stands out.',
    image: '/images/brand/hero-3.jpg',
    date: '2026-05-18',
    readTime: '4 min read',
    keywords: ['Coconut for Wedding Welcome', 'Wedding Coconut', 'Personalized Coconut'],
    content: [
      { type: 'p', text: 'A great welcome drink sets the tone for your celebration. Here are refreshing ideas that work beautifully in Indian weather.' },
      { type: 'ul', items: ['Personalized tender coconut water (a crowd favourite)', 'Fresh fruit mocktails', 'Aam panna and jaljeera shots', 'Rose and kesar sherbet'] },
      { type: 'h', text: 'Why choose a personalized coconut?' },
      { type: 'p', text: 'A customized coconut for wedding welcome is natural, hydrating and photogenic — and the engraving makes it uniquely yours.' },
    ],
  },
  {
    slug: 'customized-coconuts-for-wedding-guests',
    title: 'Customized Coconuts for Wedding Guests',
    excerpt: 'Turn a simple welcome drink into a memorable favour with customized coconuts for your wedding guests.',
    image: '/images/brand/service-2.jpg',
    date: '2026-05-10',
    readTime: '4 min read',
    keywords: ['Customized Coconut', 'Wedding Coconut', 'Personalized Coconut for Weddings'],
    content: [
      { type: 'p', text: 'Guests remember thoughtful details. A customized coconut — engraved with their name or your monogram — is both a refreshing drink and a keepsake.' },
      { type: 'h', text: 'Ideas that guests love' },
      { type: 'ul', items: ['Guest-name coconuts at the entrance', 'Monogram coconuts as table favours', 'Hashtag coconuts for social media', 'Themed engraving matching your decor'] },
    ],
  },
  {
    slug: 'personalized-coconut-for-haldi-mehndi',
    title: 'Personalized Coconut for Haldi & Mehndi',
    excerpt: 'How personalized coconuts elevate your Haldi and Mehndi functions with fresh, on-theme, Instagram-ready presentation.',
    image: '/images/brand/service-6.jpg',
    date: '2026-05-03',
    readTime: '4 min read',
    keywords: ['Personalized Coconut for Haldi & Mehndi', 'Customized Coconut', 'Wedding Coconut'],
    content: [
      { type: 'p', text: 'Haldi and Mehndi are colourful, joyful functions — and a personalized coconut fits right in.' },
      { type: 'h', text: 'Haldi' },
      { type: 'p', text: 'Marigold-themed customized coconuts served chilled keep everyone refreshed during daytime celebrations.' },
      { type: 'h', text: 'Mehndi' },
      { type: 'p', text: 'Green, vibrant engraving matches the Mehndi decor beautifully and photographs wonderfully.' },
    ],
  },
  {
    slug: 'customized-coconut-for-corporate-events',
    title: 'Customized Coconut for Corporate Events',
    excerpt: 'A healthy, premium welcome for conferences and offsites — customized coconuts branded with your company logo.',
    image: '/images/brand/service-5.jpg',
    date: '2026-04-26',
    readTime: '4 min read',
    keywords: ['Customized Coconut for Corporate Events', 'Coconut Bar for Events', 'Customized Coconut'],
    content: [
      { type: 'p', text: 'Corporate guests appreciate a healthy, premium welcome. A customized coconut branded with your logo makes a strong first impression.' },
      { type: 'ul', items: ['Logo-engraved coconuts for conferences', 'Branded live coconut bar for expos', 'Healthy alternative to sugary welcome drinks', 'Great for product launches and offsites'] },
    ],
  },
  {
    slug: 'baraat-swagat-ideas',
    title: 'Baraat Swagat Ideas',
    excerpt: 'Fresh, fun and hydrating Baraat Swagat ideas — including the coconut for wedding welcome that guests love.',
    image: '/images/brand/hero-2.jpg',
    date: '2026-04-19',
    readTime: '3 min read',
    keywords: ['Baraat Swagat', 'Coconut for Wedding Welcome', 'Wedding Coconut'],
    content: [
      { type: 'p', text: 'The baraat arrives energised — and often thirsty. A refreshing coconut welcome is the perfect swagat.' },
      { type: 'ul', items: ['Chilled personalized coconuts at the entrance', 'Welcome-message engraving', 'Live coconut cart with CocoBoys', 'Themed tags matching your decor'] },
    ],
  },
  {
    slug: 'personalized-coconut-vs-traditional-welcome-drinks',
    title: 'Personalized Coconut vs Traditional Wedding Welcome Drinks',
    excerpt: 'How does a personalized coconut compare to traditional welcome drinks? A quick, honest comparison.',
    image: '/images/brand/service-4.jpg',
    date: '2026-04-12',
    readTime: '4 min read',
    keywords: ['Personalized Coconut', 'Wedding Coconut', 'Coconut for Wedding Welcome'],
    content: [
      { type: 'p', text: 'Both have their place. Here is a simple comparison to help you decide.' },
      { type: 'h', text: 'Traditional welcome drinks' },
      { type: 'p', text: 'Familiar and easy to serve, but often sugary and not very memorable.' },
      { type: 'h', text: 'Personalized coconut' },
      { type: 'p', text: 'Natural and hydrating, photogenic, and personalized to your event — a keepsake as much as a drink.' },
    ],
  },
  {
    slug: 'how-to-choose-personalized-coconut-design',
    title: 'How to Choose the Right Personalized Coconut Design',
    excerpt: 'Names, hashtags, monograms or logos? A practical guide to choosing the right personalized coconut design.',
    image: '/images/brand/service-3.jpg',
    date: '2026-04-05',
    readTime: '4 min read',
    keywords: ['Personalized Coconut', 'Customized Coconut', 'Personalized Coconut India'],
    content: [
      { type: 'p', text: 'The right design depends on your event and theme. Here is how to choose.' },
      { type: 'ul', items: ['Weddings: couple names, monogram or hashtag', 'Corporate: company logo and tagline', 'Birthdays: name, age and a fun message', 'Match engraving style to your decor colours'] },
      { type: 'p', text: 'Not sure? Share your theme on WhatsApp and we will suggest a design.' },
    ],
  },
  {
    slug: 'personalized-coconut-delivery-across-india',
    title: 'Personalized Coconut Delivery Across India',
    excerpt: 'How pan-India personalized coconut delivery works — cities we serve, freshness and destination weddings.',
    image: '/images/brand/hero-3.jpg',
    date: '2026-03-29',
    readTime: '4 min read',
    keywords: ['Personalized Coconut India', 'Customized Coconut Delhi', 'Personalized Coconut Mumbai'],
    content: [
      { type: 'p', text: 'We deliver personalized coconuts across 25+ cities in India, keeping them fresh and chilled from farm to venue.' },
      { type: 'h', text: 'Cities we serve' },
      { type: 'p', text: 'Delhi, Mumbai, Hyderabad, Bangalore, Jaipur, Chandigarh, Pune and many more — including destination-wedding hubs like Udaipur and Goa.' },
      { type: 'h', text: 'Freshness in transit' },
      { type: 'p', text: 'Careful logistics ensure your customized coconuts arrive fresh, chilled and exactly on schedule.' },
    ],
  },
];
