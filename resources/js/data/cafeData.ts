export type MenuCategory = 'all' | 'coffee' | 'pastry' | 'warm';

export interface MenuItem {
    id: string;
    name: string;
    category: Exclude<MenuCategory, 'all'>;
    price: number;
    priceLabel: string;
    note: string;
    originOrDetail: string;
    tags: string[];
    featured?: boolean;
}

export interface AtmosphereMoment {
    id: 'morning' | 'afternoon' | 'evening';
    timeLabel: string;
    period: string;
    headline: string;
    description: string;
    music: string;
    seatingTip: string;
    pairing: string;
    defaultSlot: string;
    accent: string;
    glow: string;
}

export interface SeatingOption {
    id: string;
    label: string;
    capacity: string;
    note: string;
}

export const CAFE_INFO = {
    name: 'Maison Neige',
    monogram: 'MN',
    tagline: 'Café & Slow Bar',
    est: '2026',
    addressLine1: '12 Rue des Flocons',
    addressLine2: 'Bandung, Indonesia',
    fullAddress: '12 Rue des Flocons, Bandung, Indonesia',
    hours: '07:00 — 22:00',
    hoursDetail: 'Every day, last pour at 21:30',
    phone: '+62 123 4567 89',
    phoneHref: 'tel:+62123456789',
    email: 'bonjour@maisonneige.cafe',
    emailHref: 'mailto:bonjour@maisonneige.cafe',
};

export const MENU_CATEGORIES: { id: MenuCategory; label: string }[] = [
    { id: 'all', label: 'All selections' },
    { id: 'coffee', label: 'Slow coffee' },
    { id: 'pastry', label: 'Small-batch pastry' },
    { id: 'warm', label: 'Warm cups' },
];

export const MENU_ITEMS: MenuItem[] = [
    {
        id: 'neige-latte',
        name: 'Neige Latte',
        category: 'coffee',
        price: 48000,
        priceLabel: '48K',
        note: 'Wildflower honey, flaky sea salt, and slow-poured silky milk over our house roast.',
        originOrDetail: 'Hot or Iced · Double ristretto',
        tags: ['House favorite'],
        featured: true,
    },
    {
        id: 'nocturne-espresso',
        name: 'Nocturne Espresso',
        category: 'coffee',
        price: 32000,
        priceLabel: '32K',
        note: 'Dark cacao, toasted brown sugar, and a lingering velvety finish.',
        originOrDetail: 'Single-origin Priangan blend',
        tags: ['Hot only'],
        featured: true,
    },
    {
        id: 'cardamom-pourover',
        name: 'Cardamom Pour-Over',
        category: 'coffee',
        price: 46000,
        priceLabel: '46K',
        note: 'Hand-poured washed Arabica steeped gently with crushed green cardamom pod.',
        originOrDetail: 'V60 · 3-minute brew',
        tags: ['Slow bar'],
    },
    {
        id: 'citrus-cold-tonic',
        name: 'Citrus Espresso Tonic',
        category: 'coffee',
        price: 44000,
        priceLabel: '44K',
        note: 'Bright chilled espresso layered over botanical tonic and charred orange peel.',
        originOrDetail: 'Iced only · Crisp & floral',
        tags: ['Refreshing'],
    },
    {
        id: 'snow-butter-croissant',
        name: 'Snow Butter Croissant',
        category: 'pastry',
        price: 42000,
        priceLabel: '42K',
        note: 'Three-day cold-fermented dough laminated by hand with cultured Normandy butter.',
        originOrDetail: 'Baked at 07:00 & 14:00',
        tags: ['House favorite'],
        featured: true,
    },
    {
        id: 'cinnamon-morning-bun',
        name: 'Cinnamon Morning Bun',
        category: 'pastry',
        price: 46000,
        priceLabel: '46K',
        note: 'Candied orange zest, caramelized raw sugar, and freshly grated Ceylon spice.',
        originOrDetail: 'Warm from the deck oven',
        tags: ['Best warm'],
        featured: true,
    },
    {
        id: 'brown-butter-madeleine',
        name: 'Brown Butter Madeleine',
        category: 'pastry',
        price: 34000,
        priceLabel: '34K',
        note: 'Pair of crisp-edged shell cakes scented with vanilla bean and browned butter.',
        originOrDetail: 'Served 2 pieces per plate',
        tags: ['Classic'],
    },
    {
        id: 'almond-twice-baked',
        name: 'Almond Twice-Baked',
        category: 'pastry',
        price: 48000,
        priceLabel: '48K',
        note: 'Flaky croissant brushed with espresso syrup, roasted frangipane, and toasted almonds.',
        originOrDetail: 'Limited afternoon batch',
        tags: ['Small batch'],
    },
    {
        id: 'valrhona-mug',
        name: 'Marshmallow Hot Cocoa',
        category: 'warm',
        price: 52000,
        priceLabel: '52K',
        note: 'Thick 70% dark chocolate folded into steamed milk under a toasted marshmallow cap.',
        originOrDetail: 'Featured 3D signature',
        tags: ['Seasonal'],
        featured: true,
    },
    {
        id: 'hojicha-oat-cloud',
        name: 'Hojicha Oat Cloud',
        category: 'warm',
        price: 49000,
        priceLabel: '49K',
        note: 'Slow-roasted Kyoto green tea whisked smooth with creamy oat milk and subtle maple.',
        originOrDetail: 'Low caffeine · Dairy-free',
        tags: ['Plant-based'],
    },
];

export const ATMOSPHERE_MOMENTS: AtmosphereMoment[] = [
    {
        id: 'morning',
        timeLabel: '07:00 — 11:30',
        period: 'Morning',
        headline: 'First steam and warm butter.',
        description:
            'Sunlight filters through tall timber windows while the deck oven opens its first tray of croissants. Calm acoustic mornings built for notebooks, light reading, and unhurried starts.',
        music: 'Solo piano & soft folk guitar',
        seatingTip: 'Window Seats catch the earliest light',
        pairing: 'Snow Butter Croissant + Neige Latte',
        defaultSlot: '09:00',
        accent: '#e8c48b',
        glow: 'rgba(232, 196, 139, 0.22)',
    },
    {
        id: 'afternoon',
        timeLabel: '12:00 — 17:30',
        period: 'Afternoon',
        headline: 'Slow pours and quiet focus.',
        description:
            'The room settles into a gentle hum. Guests linger over V60 flights and chilled espresso tonics, making this the sweetest window for catch-ups or deep creative work.',
        music: 'Warm vinyl jazz & bossa nova',
        seatingTip: 'Slow Bar Counter to watch every pour',
        pairing: 'Cardamom Pour-Over + Almond Twice-Baked',
        defaultSlot: '14:30',
        accent: '#d5a86f',
        glow: 'rgba(213, 168, 111, 0.2)',
    },
    {
        id: 'evening',
        timeLabel: '18:00 — 22:00',
        period: 'Evening',
        headline: 'Amber light before heading home.',
        description:
            'Lamps drop low across walnut tables and the espresso machine winds down into hot cocoa and roasted hojicha. Designed for long conversations after dusk.',
        music: 'Mellow ambient & acoustic soul',
        seatingTip: 'Cabin Lounge for two to four guests',
        pairing: 'Marshmallow Hot Cocoa + Madeleine',
        defaultSlot: '19:30',
        accent: '#c9885b',
        glow: 'rgba(201, 136, 91, 0.24)',
    },
];

export const SEATING_OPTIONS: SeatingOption[] = [
    {
        id: 'window',
        label: 'Window Seat',
        capacity: '1–2 guests',
        note: 'Natural daylight and quiet street view.',
    },
    {
        id: 'slowbar',
        label: 'Slow Bar Counter',
        capacity: '1–3 guests',
        note: 'Front-row view of hand pours and espresso craft.',
    },
    {
        id: 'lounge',
        label: 'Cabin Lounge',
        capacity: '2–5 guests',
        note: 'Low walnut table suited for long conversations.',
    },
    {
        id: 'corner',
        label: 'Quiet Corner',
        capacity: '1–4 guests',
        note: 'Tucked away with soft lighting and power outlets.',
    },
];

export const TIME_SLOT_GROUPS = [
    { label: 'Morning', slots: ['07:30', '09:00', '10:30'] },
    { label: 'Afternoon', slots: ['12:30', '14:30', '16:30'] },
    { label: 'Evening', slots: ['18:00', '19:30', '20:30'] },
];

export const HOURS_LEDGER = [
    { days: 'Monday — Thursday', hours: '07:00 — 21:30' },
    { days: 'Friday — Saturday', hours: '07:00 — 22:00' },
    { days: 'Sunday', hours: '08:00 — 21:30' },
];
