/**
 * Atlas launch seed — Abuja, Nigeria
 *
 * Realistic discovery-platform data for feed, search, ranking, and engagement.
 * Idempotent: safe to re-run. Only clears rows tagged as seed data
 * (emails *@atlas.seed.ng, business slugs abj-*, place slugs place-abj-*).
 *
 * Run: npm run db:seed
 */

import "dotenv/config";
import { readFileSync, existsSync } from "node:fs";
import { randomUUID } from "node:crypto";
import pg from "pg";
import {
  LEGACY_CATEGORY_SLUGS,
  seedCategoryTree,
} from "./seeds/categories";

// ---------------------------------------------------------------------------
// Env + connection
// ---------------------------------------------------------------------------

function loadEnvLocal() {
  if (!existsSync(".env.local")) return;
  for (const line of readFileSync(".env.local", "utf8").split(/\r?\n/)) {
    const match = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (match) process.env[match[1]] = match[2];
  }
}

loadEnvLocal();

/** Prefer session/direct URL for bulk seed; fall back to pooler DATABASE_URL. */
const connectionString =
  process.env.DIRECT_URL || process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DIRECT_URL or DATABASE_URL is required to run the seed.");
}

const cleaned = connectionString
  .replace(/[?&]sslmode=[^&]*/gi, "")
  .replace(/[?&]uselibpqcompat=[^&]*/gi, "")
  .replace(/[?&]pgbouncer=[^&]*/gi, "")
  .replace(/\?&/g, "?")
  .replace(/[?&]$/g, "");

const pool = new pg.Pool({
  connectionString: cleaned,
  ssl: { rejectUnauthorized: false },
  max: 2,
  connectionTimeoutMillis: 20_000,
  idleTimeoutMillis: 30_000,
  allowExitOnIdle: true,
});

const SEED_EMAIL_DOMAIN = "atlas.seed.ng";

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function daysAgo(days: number) {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000);
}

function daysFromNow(days: number) {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000);
}

function pick<T>(items: readonly T[], index: number): T {
  return items[index % items.length]!;
}

function seedUserId(n: number) {
  return `a1111111-1111-4111-8111-${String(n).padStart(12, "0")}`;
}

// ---------------------------------------------------------------------------
// Curated content
// ---------------------------------------------------------------------------

const AREAS = [
  { district: "Wuse 2", lat: 9.0643, lng: 7.4832 },
  { district: "Garki", lat: 9.0335, lng: 7.489 },
  { district: "Maitama", lat: 9.0886, lng: 7.5022 },
  { district: "Jabi", lat: 9.0778, lng: 7.4256 },
  { district: "Gwarinpa", lat: 9.1095, lng: 7.407 },
  { district: "Asokoro", lat: 9.0431, lng: 7.524 },
  { district: "Wuye", lat: 9.05, lng: 7.45 },
  { district: "Kubwa", lat: 9.153, lng: 7.321 },
] as const;

const PLACES = [
  {
    name: "Jabi Lake area",
    slug: "place-abj-jabi-lake",
    district: "Jabi",
    description: "Lakeside malls, restaurants, and weekend hangouts around Jabi Lake.",
    lat: 9.0775,
    lng: 7.422,
  },
  {
    name: "Wuse Market area",
    slug: "place-abj-wuse-market",
    district: "Wuse 2",
    description: "Busy commercial stretch for fashion, groceries, and phone accessories.",
    lat: 9.062,
    lng: 7.481,
  },
  {
    name: "Millennium Park area",
    slug: "place-abj-millennium-park",
    district: "Maitama",
    description: "Green open space with nearby cafés and family activities.",
    lat: 9.0728,
    lng: 7.4955,
  },
  {
    name: "Garki Business District",
    slug: "place-abj-garki-bd",
    district: "Garki",
    description: "Offices, service firms, and weekday lunch spots in central Garki.",
    lat: 9.035,
    lng: 7.491,
  },
] as const;

const MEDIA = {
  food: [
    "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=1200&q=80",
  ],
  fashion: [
    "https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1200&q=80",
  ],
  tech: [
    "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=1200&q=80",
  ],
  beauty: [
    "https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=1200&q=80",
  ],
  fitness: [
    "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1200&q=80",
  ],
  events: [
    "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1200&q=80",
  ],
  services: [
    "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1200&q=80",
  ],
  shopping: [
    "https://images.unsplash.com/photo-1472851294608-062f824d29cc?auto=format&fit=crop&w=1200&q=80",
  ],
} as const;

type CatSlug = (typeof LEGACY_CATEGORY_SLUGS)[number];

const USERS: Array<{
  n: number;
  name: string;
  username: string;
  role: "USER" | "BUSINESS_OWNER";
  interests: string[];
  district: string;
  creator?: boolean;
  creatorType?:
    | "COMMUNITY_EXPLORER"
    | "LOCAL_EXPERT"
    | "CONTENT_CREATOR"
    | "BUSINESS_CREATOR";
}> = [
  { n: 1, name: "Adaeze Okonkwo", username: "ada_eats_abuja", role: "USER", interests: ["Food", "Events"], district: "Wuse 2", creator: true, creatorType: "LOCAL_EXPERT" },
  { n: 2, name: "Chinedu Bello", username: "chine_tech", role: "BUSINESS_OWNER", interests: ["Technology", "Shopping"], district: "Garki" },
  { n: 3, name: "Fatima Yusuf", username: "fatima_styles", role: "BUSINESS_OWNER", interests: ["Fashion", "Beauty"], district: "Jabi", creator: true, creatorType: "BUSINESS_CREATOR" },
  { n: 4, name: "Tunde Adeyemi", username: "tunde_moves", role: "USER", interests: ["Fitness", "Food"], district: "Gwarinpa", creator: true, creatorType: "CONTENT_CREATOR" },
  { n: 5, name: "Ngozi Eze", username: "ngozi_homes", role: "USER", interests: ["Services", "Shopping"], district: "Maitama" },
  { n: 6, name: "Ibrahim Musa", username: "ib_gadgets", role: "BUSINESS_OWNER", interests: ["Technology"], district: "Wuse 2" },
  { n: 7, name: "Blessing Okoro", username: "bless_beauty", role: "BUSINESS_OWNER", interests: ["Beauty", "Fashion"], district: "Jabi" },
  { n: 8, name: "Kemi Adebayo", username: "kemi_eats", role: "BUSINESS_OWNER", interests: ["Food", "Events"], district: "Asokoro" },
  { n: 9, name: "Samuel Okafor", username: "sam_lens", role: "USER", interests: ["Entertainment", "Services"], district: "Wuye", creator: true, creatorType: "CONTENT_CREATOR" },
  { n: 10, name: "Halima Sani", username: "halima_shop", role: "BUSINESS_OWNER", interests: ["Fashion", "Shopping"], district: "Garki" },
  { n: 11, name: "Emeka Nwosu", username: "emeka_fit", role: "BUSINESS_OWNER", interests: ["Fitness"], district: "Gwarinpa" },
  { n: 12, name: "Rita Danjuma", username: "rita_events", role: "USER", interests: ["Events", "Entertainment"], district: "Maitama", creator: true, creatorType: "COMMUNITY_EXPLORER" },
  { n: 13, name: "Yusuf Abdullahi", username: "yusuf_repairs", role: "BUSINESS_OWNER", interests: ["Technology", "Services"], district: "Kubwa" },
  { n: 14, name: "Chioma Umeh", username: "chioma_design", role: "BUSINESS_OWNER", interests: ["Services", "Fashion"], district: "Wuye" },
  { n: 15, name: "Daniel Agbo", username: "dan_network", role: "USER", interests: ["Technology", "Events"], district: "Garki" },
  { n: 16, name: "Aisha Bello", username: "aisha_glow", role: "BUSINESS_OWNER", interests: ["Beauty"], district: "Asokoro" },
  { n: 17, name: "Peter Okeke", username: "peter_fresh", role: "BUSINESS_OWNER", interests: ["Food"], district: "Jabi" },
  { n: 18, name: "Maryam Lawal", username: "maryam_weekend", role: "USER", interests: ["Events", "Food", "Shopping"], district: "Wuse 2", creator: true, creatorType: "COMMUNITY_EXPLORER" },
  { n: 19, name: "Joseph Audu", username: "joe_services", role: "BUSINESS_OWNER", interests: ["Services"], district: "Kubwa" },
  { n: 20, name: "Grace Ibe", username: "grace_finds", role: "USER", interests: ["Shopping", "Fashion", "Food"], district: "Maitama" },
];

type BizSpec = {
  name: string;
  category: CatSlug;
  district: string;
  placeSlug?: string;
  ownerN: number;
  verified: boolean;
  growth: number;
  description: string;
  hours: Record<string, string>;
};

function hoursRetail() {
  return {
    monday: "09:00-20:00",
    tuesday: "09:00-20:00",
    wednesday: "09:00-20:00",
    thursday: "09:00-20:00",
    friday: "09:00-21:00",
    saturday: "10:00-21:00",
    sunday: "12:00-18:00",
  };
}

function hoursRestaurant() {
  return {
    monday: "10:00-22:00",
    tuesday: "10:00-22:00",
    wednesday: "10:00-22:00",
    thursday: "10:00-22:00",
    friday: "10:00-23:00",
    saturday: "10:00-23:00",
    sunday: "12:00-21:00",
  };
}

const RESTAURANTS: Omit<BizSpec, "category" | "hours">[] = [
  { name: "Suya Republic Grill", district: "Wuse 2", placeSlug: "place-abj-wuse-market", ownerN: 8, verified: true, growth: 82, description: "Open-flame suya, spicy pepper sauces, and cold drinks for late evenings in Wuse." },
  { name: "Jabi Lake Kitchen", district: "Jabi", placeSlug: "place-abj-jabi-lake", ownerN: 17, verified: true, growth: 76, description: "Lakeside plates — jollof, grilled fish, and family weekend specials." },
  { name: "Garki Lunch Box", district: "Garki", placeSlug: "place-abj-garki-bd", ownerN: 8, verified: false, growth: 48, description: "Fast office lunch packs with ofada, rice, and protein combos delivered nearby." },
  { name: "Maitama Garden Café", district: "Maitama", placeSlug: "place-abj-millennium-park", ownerN: 17, verified: true, growth: 71, description: "Calm brunch spot with pastries, smoothies, and shaded outdoor seating." },
  { name: "Asokoro Spice House", district: "Asokoro", ownerN: 8, verified: true, growth: 64, description: "Home-style Nigerian soups and swallow, popular for weekday dinners." },
  { name: "Wuye Night Pot", district: "Wuye", ownerN: 17, verified: false, growth: 39, description: "Pepper soup, small chops, and football nights for the Wuye crowd." },
  { name: "Gwarinpa Mama Put Express", district: "Gwarinpa", ownerN: 8, verified: false, growth: 55, description: "Affordable local plates with generous portions near estate gates." },
  { name: "Kubwa Roadside Bites", district: "Kubwa", ownerN: 17, verified: false, growth: 33, description: "Bole, fish, and fresh juice stops for Kubwa evening traffic." },
  { name: "Abuja Pasta Lab", district: "Jabi", placeSlug: "place-abj-jabi-lake", ownerN: 8, verified: true, growth: 68, description: "Custom pasta bowls and salads for quick healthy lunches." },
  { name: "Capitol Shawarma Hub", district: "Wuse 2", ownerN: 17, verified: true, growth: 73, description: "Loaded shawarma, fries, and late-night delivery across central Abuja." },
];

const FASHION: Omit<BizSpec, "category" | "hours">[] = [
  { name: "Ankara Thread Co.", district: "Wuse 2", placeSlug: "place-abj-wuse-market", ownerN: 10, verified: true, growth: 77, description: "Ready-to-wear ankara sets and custom tailoring with same-week fittings." },
  { name: "Maitama Linen House", district: "Maitama", ownerN: 3, verified: true, growth: 61, description: "Lightweight linen shirts and dresses for Abuja heat." },
  { name: "Jabi Streetwear Room", district: "Jabi", placeSlug: "place-abj-jabi-lake", ownerN: 10, verified: false, growth: 52, description: "Sneakers, oversized tees, and caps for weekend fits." },
  { name: "Garki Fabric Lane", district: "Garki", ownerN: 3, verified: false, growth: 44, description: "Lace, george, and aso-oke selections with on-site measurement." },
  { name: "Asokoro Atelier", district: "Asokoro", ownerN: 10, verified: true, growth: 69, description: "Bespoke corporate wear and occasion outfits with private fittings." },
  { name: "Wuye Thrift Finds", district: "Wuye", ownerN: 3, verified: false, growth: 41, description: "Curated thrift rails refreshed every Thursday." },
  { name: "Gwarinpa Kids Closet", district: "Gwarinpa", ownerN: 10, verified: false, growth: 36, description: "Affordable school and playwear for growing kids." },
  { name: "Kubwa Sole Station", district: "Kubwa", ownerN: 3, verified: false, growth: 29, description: "Palm slippers, sandals, and shoe repairs in one stop." },
];

const TECH: Omit<BizSpec, "category" | "hours">[] = [
  { name: "Wuse Gadget Hub", district: "Wuse 2", placeSlug: "place-abj-wuse-market", ownerN: 6, verified: true, growth: 80, description: "Phones, accessories, and same-day screen repairs with warranty." },
  { name: "Garki Laptop Lab", district: "Garki", placeSlug: "place-abj-garki-bd", ownerN: 2, verified: true, growth: 74, description: "Business laptops, RAM upgrades, and data recovery." },
  { name: "Jabi Smart Home Store", district: "Jabi", ownerN: 6, verified: false, growth: 50, description: "CCTV kits, inverters accessories, and smart plugs for estates." },
  { name: "Maitama Audio Corner", district: "Maitama", ownerN: 2, verified: true, growth: 58, description: "Headphones, mics, and creator gear for content setups." },
  { name: "Kubwa Phone Clinic", district: "Kubwa", ownerN: 13, verified: false, growth: 46, description: "Affordable board repairs and battery swaps without long waits." },
  { name: "Wuye Drone & Cam", district: "Wuye", ownerN: 6, verified: false, growth: 38, description: "Entry drones, action cams, and weekend rental packages." },
];

const BEAUTY: Omit<BizSpec, "category" | "hours">[] = [
  { name: "Glow Room Jabi", district: "Jabi", placeSlug: "place-abj-jabi-lake", ownerN: 7, verified: true, growth: 72, description: "Lashes, brows, and soft glam for events and weekdays." },
  { name: "Asokoro Skin Lab", district: "Asokoro", ownerN: 16, verified: true, growth: 66, description: "Facials, acne care, and dermaplaning with consult-first bookings." },
  { name: "Wuse Twist Studio", district: "Wuse 2", ownerN: 7, verified: false, growth: 54, description: "Protective styles, knotless braids, and wash days." },
  { name: "Garki Nail Atelier", district: "Garki", ownerN: 16, verified: false, growth: 47, description: "Gel sets, art, and express manicures near the business district." },
  { name: "Maitama Barber Collective", district: "Maitama", ownerN: 7, verified: true, growth: 63, description: "Skin fades, beard shaping, and hot towel finishes." },
  { name: "Gwarinpa Spa Hour", district: "Gwarinpa", ownerN: 16, verified: false, growth: 42, description: "Massage chairs, pedicures, and after-work unwind packages." },
];

const PRO_SERVICES: Omit<BizSpec, "category" | "hours">[] = [
  { name: "Capital Clean Co.", district: "Garki", placeSlug: "place-abj-garki-bd", ownerN: 19, verified: true, growth: 70, description: "Home and office cleaning with weekend deep-clean slots." },
  { name: "Lens & Light Studio", district: "Maitama", ownerN: 14, verified: true, growth: 75, description: "Portrait, product, and event photography across Abuja." },
  { name: "Pixel Craft Design", district: "Jabi", ownerN: 14, verified: false, growth: 57, description: "Logos, flyers, and social kits for small businesses." },
  { name: "Abuja FixIt Pros", district: "Wuye", ownerN: 19, verified: true, growth: 68, description: "Plumbing, AC gas refill, and electrical call-outs." },
  { name: "Tutor Bridge FCT", district: "Gwarinpa", ownerN: 14, verified: false, growth: 51, description: "WAEC, JAMB, and coding tutors who come to your estate." },
  { name: "MoveEasy Logistics", district: "Kubwa", ownerN: 19, verified: false, growth: 45, description: "Same-day errands and light moving within Abuja." },
  { name: "Papertrail Accounting", district: "Garki", ownerN: 14, verified: true, growth: 60, description: "Bookkeeping and tax filing for sole proprietors." },
  { name: "SafeRide Drivers Hub", district: "Wuse 2", ownerN: 19, verified: false, growth: 40, description: "Verified private drivers for airport runs and meetings." },
];

const FITNESS: Omit<BizSpec, "category" | "hours">[] = [
  { name: "Iron Gate Fitness", district: "Gwarinpa", ownerN: 11, verified: true, growth: 78, description: "Strength floor, classes, and early-morning open gym." },
  { name: "Jabi Run Club Base", district: "Jabi", placeSlug: "place-abj-jabi-lake", ownerN: 11, verified: false, growth: 56, description: "Community runs around the lake plus mobility sessions." },
  { name: "Maitama Yoga Loft", district: "Maitama", ownerN: 11, verified: true, growth: 65, description: "Sunrise yoga and breathwork in a quiet loft space." },
  { name: "Wuye Boxing Shed", district: "Wuye", ownerN: 11, verified: false, growth: 49, description: "Pad work, conditioning, and beginner-friendly sparring nights." },
];

const ENTERTAINMENT: Omit<BizSpec, "category" | "hours">[] = [
  { name: "Blue Note Lounge", district: "Maitama", ownerN: 8, verified: true, growth: 74, description: "Live bands on Fridays and cocktail specials." },
  { name: "Jabi Game Arena", district: "Jabi", placeSlug: "place-abj-jabi-lake", ownerN: 2, verified: false, growth: 53, description: "PS5 stations, FIFA nights, and snack combos." },
  { name: "Capitol Comedy Yard", district: "Wuse 2", ownerN: 8, verified: true, growth: 67, description: "Stand-up showcases with rotating Abuja comics." },
  { name: "Asokoro Cinema Nights", district: "Asokoro", ownerN: 2, verified: false, growth: 43, description: "Outdoor screenings and popcorn carts on selected weekends." },
];

const OTHER: Omit<BizSpec, "category" | "hours">[] = [
  { name: "Green Basket Grocers", district: "Gwarinpa", ownerN: 10, verified: true, growth: 62, description: "Fresh produce, pantry staples, and estate deliveries." },
  { name: "PrintPress Abuja", district: "Garki", ownerN: 14, verified: false, growth: 48, description: "Same-day banners, ID cards, and brochure runs." },
  { name: "Pet Pals Clinic", district: "Jabi", ownerN: 19, verified: true, growth: 59, description: "Vaccinations, grooming, and pet supplies." },
  { name: "Bloom & Stem Florals", district: "Maitama", ownerN: 3, verified: false, growth: 37, description: "Birthday bouquets and event florals with citywide drop-off." },
];

function withCategory(
  items: Omit<BizSpec, "category" | "hours">[],
  category: CatSlug,
  hours: Record<string, string>,
): BizSpec[] {
  return items.map((item) => ({ ...item, category, hours }));
}

const BUSINESSES: BizSpec[] = [
  ...withCategory(RESTAURANTS, "food", hoursRestaurant()),
  ...withCategory(FASHION, "fashion", hoursRetail()),
  ...withCategory(TECH, "technology", hoursRetail()),
  ...withCategory(BEAUTY, "beauty", hoursRetail()),
  ...withCategory(PRO_SERVICES, "services", hoursRetail()),
  ...withCategory(FITNESS, "fitness", hoursRetail()),
  ...withCategory(ENTERTAINMENT, "entertainment", hoursRestaurant()),
  ...withCategory(OTHER, "shopping", hoursRetail()),
];

// ---------------------------------------------------------------------------
// Discovery content factories
// ---------------------------------------------------------------------------

type DiscType = "PRODUCT" | "SERVICE" | "BUSINESS" | "EVENT" | "DEAL" | "POST";

type DiscSpec = {
  type: DiscType;
  title: string;
  description: string;
  category: CatSlug;
  mediaKey: keyof typeof MEDIA;
  price?: number;
  condition?: "NEW" | "USED";
  venue?: string;
  startsInDays?: number;
  endsInDays?: number;
  expiresInDays?: number;
  organizer?: string;
  hot?: boolean;
  createdDaysAgo: number;
};

const FOOD_DISCOVERIES: DiscSpec[] = [
  { type: "POST", title: "Pepper soup night every Thursday in Wuse 2", description: "Catfish and assorted pepper soup from 6pm — ask for extra scent leaves.", category: "food", mediaKey: "food", createdDaysAgo: 1, hot: true },
  { type: "POST", title: "Fresh ofada rice packs for office lunch", description: "Garki delivery between 11:30am–2pm on weekdays. Sauce on the side.", category: "food", mediaKey: "food", createdDaysAgo: 2 },
  { type: "POST", title: "Lakeside grilled tilapia this weekend", description: "Whole fish, chips, and coleslaw at Jabi Lake Kitchen — outdoor seating.", category: "food", mediaKey: "food", createdDaysAgo: 0, hot: true },
  { type: "POST", title: "Small chops trays for estate parties", description: "Spring rolls, puff-puff, and samosas — order 24 hours ahead in Gwarinpa.", category: "food", mediaKey: "food", createdDaysAgo: 3 },
  { type: "POST", title: "Asokoro brunch: pancakes and fresh juice", description: "Weekend brunch plates with avocado toast and smoothie bowls.", category: "food", mediaKey: "food", createdDaysAgo: 4 },
  { type: "POST", title: "Kubwa bole & fish evening stop", description: "Soft plantain, spicy sauce, and grilled fish from 5pm daily.", category: "food", mediaKey: "food", createdDaysAgo: 5 },
  { type: "POST", title: "Custom pasta bowls near Jabi Lake Mall", description: "Build your pasta — creamy, spicy, or pesto — ready in 15 minutes.", category: "food", mediaKey: "food", createdDaysAgo: 2 },
  { type: "POST", title: "Shawarma double-meat Friday specials", description: "Extra chicken + fries combo every Friday night in Wuse.", category: "food", mediaKey: "food", createdDaysAgo: 1, hot: true },
  { type: "POST", title: "Home-style egusi and pounded yam", description: "Asokoro Spice House dinner specials with soft swallow.", category: "food", mediaKey: "food", createdDaysAgo: 6 },
  { type: "POST", title: "Wuye pepper soup & football nights", description: "Screens on for big matches — arrive early for seats.", category: "food", mediaKey: "food", createdDaysAgo: 3 },
  { type: "POST", title: "Smoothie breakfast runs in Maitama", description: "Detox greens, berry blends, and granola cups for early meetings.", category: "food", mediaKey: "food", createdDaysAgo: 7 },
  { type: "POST", title: "Family jollof platters for Sunday", description: "Large trays that feed 6–8 — book by Saturday afternoon.", category: "food", mediaKey: "food", createdDaysAgo: 4 },
  { type: "POST", title: "Suya wraps with soft bread", description: "Late-night suya wraps from Suya Republic after 8pm.", category: "food", mediaKey: "food", createdDaysAgo: 0, hot: true },
  { type: "POST", title: "Healthy salad jars for Garki offices", description: "Pre-packed jars delivered to Garki Business District desks.", category: "food", mediaKey: "food", createdDaysAgo: 8 },
  { type: "POST", title: "Native rice Fridays at Mama Put Express", description: "Palm-oil rice with assorted protein — estate pickup only.", category: "food", mediaKey: "food", createdDaysAgo: 5 },
  { type: "POST", title: "Cold zobo and kunu refill station", description: "Bring your bottle for discounted refills in Wuse Market area.", category: "food", mediaKey: "food", createdDaysAgo: 9 },
  { type: "POST", title: "Grilled chicken wings bucket deals", description: "12-piece buckets with dips — good for watch parties.", category: "food", mediaKey: "food", createdDaysAgo: 2 },
  { type: "POST", title: "Akara and pap morning window", description: "Hot akara from 6:30am near Kubwa junction.", category: "food", mediaKey: "food", createdDaysAgo: 10 },
  { type: "POST", title: "Seafood boil nights in Jabi", description: "Prawns, crab, and corn in spicy broth — Thursday bookings.", category: "food", mediaKey: "food", createdDaysAgo: 3, hot: true },
  { type: "POST", title: "Intercontinental tasting plates", description: "Chef’s selection for date nights in Maitama Garden Café.", category: "food", mediaKey: "food", createdDaysAgo: 6 },
  { type: "POST", title: "Office soup flasks — refill & return", description: "Reusable flask program for weekday soups in Garki.", category: "food", mediaKey: "food", createdDaysAgo: 11 },
  { type: "POST", title: "Plantain boats with spicy mince", description: "Weekend snack drop near Wuye junction.", category: "food", mediaKey: "food", createdDaysAgo: 4 },
  { type: "POST", title: "Suya spice jars now bottled to-go", description: "House blend yaji in sealed jars — perfect gifts.", category: "food", mediaKey: "food", createdDaysAgo: 7 },
  { type: "POST", title: "Iftar prep trays during Ramadan season", description: "Pre-order family trays with dates, fruits, and mains.", category: "food", mediaKey: "food", createdDaysAgo: 12 },
  { type: "POST", title: "Kids meal boxes with fruit cups", description: "Mild portions and toys for family lunches at Jabi Lake.", category: "food", mediaKey: "food", createdDaysAgo: 5 },
  { type: "POST", title: "Midnight noodles & egg in Wuse", description: "Open late for creators wrapping shoots.", category: "food", mediaKey: "food", createdDaysAgo: 1 },
  { type: "POST", title: "Smoky jollof party packs", description: "Party packs for 20 — book 48 hours ahead.", category: "food", mediaKey: "food", createdDaysAgo: 8, hot: true },
  { type: "POST", title: "Fresh agege bread mornings", description: "Soft loaves from 7am — sell out by 10am in Gwarinpa.", category: "food", mediaKey: "food", createdDaysAgo: 2 },
  { type: "POST", title: "Coconut rice Sundays", description: "Limited pots every Sunday at Asokoro Spice House.", category: "food", mediaKey: "food", createdDaysAgo: 3 },
  { type: "POST", title: "Abuja food crawl tips this week", description: "Three stops: suya, shawarma, then zobo — map in description.", category: "food", mediaKey: "food", createdDaysAgo: 0, hot: true },
];

const DEAL_DISCOVERIES: DiscSpec[] = [
  { type: "DEAL", title: "20% off lunch combos this weekend", description: "Rice + protein + drink at Garki Lunch Box — Saturday and Sunday only.", category: "food", mediaKey: "food", expiresInDays: 3, createdDaysAgo: 0, hot: true, price: 2800 },
  { type: "DEAL", title: "Buy 2 shawarma, get fries free", description: "Capitol Shawarma Hub weekend promo till stocks last.", category: "food", mediaKey: "food", expiresInDays: 4, createdDaysAgo: 1, price: 4500 },
  { type: "DEAL", title: "First facial 30% off for new clients", description: "Asokoro Skin Lab intro offer — book via WhatsApp this month.", category: "beauty", mediaKey: "beauty", expiresInDays: 20, createdDaysAgo: 2, price: 12000 },
  { type: "DEAL", title: "Screen replacement from ₦15,000", description: "Wuse Gadget Hub — popular Android models, 30-day warranty.", category: "technology", mediaKey: "tech", expiresInDays: 14, createdDaysAgo: 1, hot: true, price: 15000 },
  { type: "DEAL", title: "Ankara ready-to-wear: 2 for ₦25,000", description: "Selected Ankara Thread Co. sets this week only.", category: "fashion", mediaKey: "fashion", expiresInDays: 7, createdDaysAgo: 0, price: 25000 },
  { type: "DEAL", title: "Gym day pass 2-for-1 after 7pm", description: "Iron Gate Fitness evening deal for first-timers.", category: "fitness", mediaKey: "fitness", expiresInDays: 10, createdDaysAgo: 3, price: 3000 },
  { type: "DEAL", title: "Deep clean studio apartments from ₦18k", description: "Capital Clean Co. weekday slots in Garki and Wuye.", category: "services", mediaKey: "services", expiresInDays: 12, createdDaysAgo: 2, price: 18000 },
  { type: "DEAL", title: "Portrait mini-session ₦20,000", description: "Lens & Light Studio — 20 edited photos, Maitama rooftop option.", category: "services", mediaKey: "services", expiresInDays: 15, createdDaysAgo: 4, price: 20000 },
  { type: "DEAL", title: "Laptop SSD upgrade package", description: "Drive + install + Windows optimize at Garki Laptop Lab.", category: "technology", mediaKey: "tech", expiresInDays: 21, createdDaysAgo: 5, price: 45000 },
  { type: "DEAL", title: "Gel manicure + pedicure combo", description: "Garki Nail Atelier midweek calm hours discount.", category: "beauty", mediaKey: "beauty", expiresInDays: 9, createdDaysAgo: 1, price: 14000 },
  { type: "DEAL", title: "Thrift haul Saturdays — fill a bag ₦4,500", description: "Wuye Thrift Finds — ladies and unisex rails.", category: "fashion", mediaKey: "fashion", expiresInDays: 5, createdDaysAgo: 0, price: 4500 },
  { type: "DEAL", title: "CCTV 4-camera starter kit deal", description: "Jabi Smart Home Store install available same week.", category: "technology", mediaKey: "tech", expiresInDays: 18, createdDaysAgo: 6, price: 185000 },
  { type: "DEAL", title: "Comedy night early-bird tickets", description: "Capitol Comedy Yard — doors 7pm, show 8pm.", category: "entertainment", mediaKey: "events", expiresInDays: 6, createdDaysAgo: 2, price: 3500, hot: true },
  { type: "DEAL", title: "Yoga intro week pass", description: "Maitama Yoga Loft — 3 classes for new members.", category: "fitness", mediaKey: "fitness", expiresInDays: 11, createdDaysAgo: 3, price: 9000 },
  { type: "DEAL", title: "Florist bouquet weekday special", description: "Bloom & Stem — roses and lilies with free Asokoro/Maitama drop.", category: "shopping", mediaKey: "shopping", expiresInDays: 8, createdDaysAgo: 4, price: 15000 },
  { type: "DEAL", title: "Banner + flyer print bundle", description: "PrintPress Abuja same-day for orders before 11am.", category: "services", mediaKey: "services", expiresInDays: 13, createdDaysAgo: 5, price: 12000 },
  { type: "DEAL", title: "Kids wear back-to-school racks", description: "Gwarinpa Kids Closet — uniforms and play sets marked down.", category: "fashion", mediaKey: "fashion", expiresInDays: 16, createdDaysAgo: 7, price: 8000 },
  { type: "DEAL", title: "Pet vaccination weekend clinic", description: "Pet Pals Clinic walk-ins Saturday morning.", category: "services", mediaKey: "services", expiresInDays: 4, createdDaysAgo: 1, price: 7000 },
  { type: "DEAL", title: "Game Arena hourly 2-play deal", description: "Jabi Game Arena — FIFA and racing titles.", category: "entertainment", mediaKey: "events", expiresInDays: 7, createdDaysAgo: 2, price: 2500 },
  { type: "DEAL", title: "Office pantry restock discount", description: "Green Basket Grocers — 10% off bulk rice and oil for estates.", category: "shopping", mediaKey: "shopping", expiresInDays: 14, createdDaysAgo: 3, price: 0 },
  { type: "DEAL", title: "Beard + fade combo hour", description: "Maitama Barber Collective lunch-hour express.", category: "beauty", mediaKey: "beauty", expiresInDays: 9, createdDaysAgo: 0, price: 5000, hot: true },
  { type: "DEAL", title: "AC gas refill + service", description: "Abuja FixIt Pros — one-room units this week.", category: "services", mediaKey: "services", expiresInDays: 10, createdDaysAgo: 4, price: 25000 },
  { type: "DEAL", title: "Live band table reservation perk", description: "Blue Note Lounge — free starter with table booking.", category: "entertainment", mediaKey: "events", expiresInDays: 5, createdDaysAgo: 1, price: 0 },
  { type: "DEAL", title: "Creator mic kit rental weekend", description: "Maitama Audio Corner — deposit required.", category: "technology", mediaKey: "tech", expiresInDays: 6, createdDaysAgo: 2, price: 8000 },
  { type: "DEAL", title: "Estate deep-clean mid-month promo", description: "Capital Clean Co. for 2-bed flats in Gwarinpa.", category: "services", mediaKey: "services", expiresInDays: 12, createdDaysAgo: 5, price: 22000 },
];

const SERVICE_DISCOVERIES: DiscSpec[] = Array.from({ length: 30 }, (_, i) => {
  const catalog: Array<Omit<DiscSpec, "createdDaysAgo">> = [
    { type: "SERVICE", title: "Affordable phone repair service in Wuse 2", description: "Screen, battery, and charging-port fixes with same-day options.", category: "technology", mediaKey: "tech", hot: true },
    { type: "SERVICE", title: "Event photography for birthdays & launches", description: "Full evening coverage with same-week gallery delivery.", category: "services", mediaKey: "services" },
    { type: "SERVICE", title: "Brand identity packs for new shops", description: "Logo, colour system, and 5 social templates.", category: "services", mediaKey: "services" },
    { type: "SERVICE", title: "Home deep cleaning including kitchen degrease", description: "Teams of 2–3 for flats and duplexes.", category: "services", mediaKey: "services" },
    { type: "SERVICE", title: "After-school maths & English tutoring", description: "WAEC-focused sessions in Gwarinpa and Kubwa.", category: "services", mediaKey: "services" },
    { type: "SERVICE", title: "Soft glam and gele for owambe", description: "Home service available in Asokoro and Maitama.", category: "beauty", mediaKey: "beauty", hot: true },
    { type: "SERVICE", title: "AC installation and gas refill", description: "Split units — weekday appointments across Wuye.", category: "services", mediaKey: "services" },
    { type: "SERVICE", title: "Personal driver for airport runs", description: "Verified drivers, sedan or SUV options.", category: "services", mediaKey: "services" },
    { type: "SERVICE", title: "Bookkeeping for market traders", description: "Weekly sales tracking and monthly summaries.", category: "services", mediaKey: "services" },
    { type: "SERVICE", title: "Knotless braids and wash day packages", description: "Wuse Twist Studio — mid-week quieter slots.", category: "beauty", mediaKey: "beauty" },
    { type: "SERVICE", title: "Laptop data recovery attempts", description: "No-fix-no-fee assessment at Garki Laptop Lab.", category: "technology", mediaKey: "tech" },
    { type: "SERVICE", title: "Moving help within Abuja city", description: "Light vans and porters for estate moves.", category: "services", mediaKey: "services" },
    { type: "SERVICE", title: "Product photography for WhatsApp catalogs", description: "Clean white-background packs of 10 images.", category: "services", mediaKey: "services", hot: true },
    { type: "SERVICE", title: "Yoga private sessions at home", description: "Instructor visits selected estates in Maitama.", category: "fitness", mediaKey: "fitness" },
    { type: "SERVICE", title: "Boxing fundamentals for beginners", description: "Pad classes three evenings a week in Wuye.", category: "fitness", mediaKey: "fitness" },
    { type: "SERVICE", title: "Same-day flyer and ID card printing", description: "PrintPress — bring artwork before noon.", category: "services", mediaKey: "services" },
    { type: "SERVICE", title: "Pet grooming and nail trims", description: "Calm handling for cats and small dogs.", category: "services", mediaKey: "services" },
    { type: "SERVICE", title: "Custom suit alterations in 5 days", description: "Asokoro Atelier fittings by appointment.", category: "fashion", mediaKey: "fashion" },
    { type: "SERVICE", title: "Inverter accessory wiring check", description: "Safety inspection before rainy season.", category: "technology", mediaKey: "tech" },
    { type: "SERVICE", title: "Facials for acne-prone skin", description: "Consult-first plans at Asokoro Skin Lab.", category: "beauty", mediaKey: "beauty" },
    { type: "SERVICE", title: "DJ + MC for estate hangouts", description: "Small setups for 50–150 guests.", category: "entertainment", mediaKey: "events" },
    { type: "SERVICE", title: "Shoe polish and leather repair", description: "Kubwa Sole Station while-you-wait soles.", category: "fashion", mediaKey: "fashion" },
    { type: "SERVICE", title: "Social media content days for restaurants", description: "Half-day shoot + captions for menus.", category: "services", mediaKey: "services", hot: true },
    { type: "SERVICE", title: "Coding club for teens (weekend)", description: "Scratch to Python intro — small cohorts.", category: "services", mediaKey: "services" },
    { type: "SERVICE", title: "Office pantry staffing for events", description: "Tea, coffee, and snack service teams.", category: "services", mediaKey: "services" },
    { type: "SERVICE", title: "Drone highlight clips for properties", description: "Short aerial clips around Asokoro/Maitama.", category: "technology", mediaKey: "tech" },
    { type: "SERVICE", title: "Lash extensions refill slots", description: "Glow Room Jabi — classic and hybrid sets.", category: "beauty", mediaKey: "beauty" },
    { type: "SERVICE", title: "Personal training 8-session packs", description: "Iron Gate coaches — strength focus.", category: "fitness", mediaKey: "fitness" },
    { type: "SERVICE", title: "Tax filing reminders + prep", description: "Papertrail Accounting for freelancers.", category: "services", mediaKey: "services" },
    { type: "SERVICE", title: "Live band booking for private dinners", description: "Blue Note Lounge musicians for hire.", category: "entertainment", mediaKey: "events" },
  ];
  const item = catalog[i]!;
  return { ...item, createdDaysAgo: i % 14 };
});

const PRODUCT_DISCOVERIES: DiscSpec[] = [
  ...Array.from({ length: 12 }, (_, i) => ({
    type: "PRODUCT" as const,
    title: [
      "Wireless earbuds with charging case",
      "Tempered glass packs for popular phones",
      "Power banks 20,000mAh — fast charge",
      "Bluetooth speakers for small parties",
      "USB-C hubs for work laptops",
      "Refurbished iPhone 12 — tested",
      "Android tablet for kids learning",
      "Ring light kit with tripod",
      "Wireless mouse and keyboard combo",
      "CCTV indoor camera single unit",
      "Phone pouches and lanyards mix",
      "Car phone mounts — vent clip",
    ][i]!,
    description: "Available for pickup in Wuse / Garki. WhatsApp to confirm colour and stock.",
    category: "technology" as const,
    mediaKey: "tech" as const,
    price: [18000, 2500, 22000, 35000, 28000, 210000, 95000, 32000, 24000, 45000, 3500, 6000][i],
    condition: (i % 3 === 0 ? "USED" : "NEW") as "NEW" | "USED",
    createdDaysAgo: i % 10,
    hot: i < 3,
  })),
  ...Array.from({ length: 12 }, (_, i) => ({
    type: "PRODUCT" as const,
    title: [
      "New handmade fashion collection — two-piece sets",
      "Linen shirts in sand and olive",
      " interwoven ankara jackets",
      "Leather slip-ons for men",
      "Statement earrings handmade in Abuja",
      "Modest wear jumpsuits",
      "Kids school sandal pairs",
      "Thrift denim jackets — curated",
      "Silk press bonnets and scarves",
      "Aso-oke clutch bags",
      "Corporate pencil skirts",
      "Weekend cargo shorts",
    ][i]!.replace(" interwoven", "Handwoven"),
    description: "Try-on available in-store. Alterations on request within 5 days.",
    category: "fashion" as const,
    mediaKey: "fashion" as const,
    price: [28000, 22000, 45000, 32000, 8000, 30000, 7500, 12000, 4500, 18000, 16000, 14000][i],
    condition: "NEW" as const,
    createdDaysAgo: (i + 2) % 12,
    hot: i === 0,
  })),
  ...Array.from({ length: 8 }, (_, i) => ({
    type: "PRODUCT" as const,
    title: [
      "Folding study desk for small rooms",
      "Upholstered dining chairs (set of 2)",
      "Storage ottoman with lid",
      "Wall shelves — oak finish",
      "Bean bags for game corners",
      "Office visitor chairs",
      "Bedside tables with drawer",
      "Shoe rack — 3 tier",
    ][i]!,
    description: "Furniture ready for estate delivery within Abuja city limits.",
    category: "shopping" as const,
    mediaKey: "shopping" as const,
    price: [45000, 60000, 28000, 22000, 25000, 38000, 30000, 15000][i],
    condition: (i % 4 === 0 ? "USED" : "NEW") as "NEW" | "USED",
    createdDaysAgo: (i + 1) % 9,
  })),
  ...Array.from({ length: 8 }, (_, i) => ({
    type: "PRODUCT" as const,
    title: [
      "Bottled yaji spice gift set",
      "Cold-pressed zobo (1L)",
      "Honey jars from local apiary",
      "Suya wraps meal kit (feeds 2)",
      "Chin-chin party packs",
      "Plantain chips family size",
      "Palm oil 1.5L sealed",
      "Date snacks for the office",
    ][i]!,
    description: "Food products packed for pickup or short-hop delivery.",
    category: "food" as const,
    mediaKey: "food" as const,
    price: [3500, 2000, 6000, 5500, 4000, 2500, 4800, 3000][i],
    condition: "NEW" as const,
    createdDaysAgo: i % 7,
    expiresInDays: 20 + i,
  })),
];

const EVENT_DISCOVERIES: DiscSpec[] = [
  { type: "EVENT", title: "Abuja Food Festival tasting lane", description: "Sample 12 vendors around Jabi Lake — family friendly afternoon.", category: "events", mediaKey: "events", venue: "Jabi Lake area", startsInDays: 5, endsInDays: 5, organizer: "Abuja Food Collective", createdDaysAgo: 2, hot: true },
  { type: "EVENT", title: "Small business networking night", description: "Meet founders from Garki and Wuse — 3-minute intros + mixer.", category: "events", mediaKey: "events", venue: "Garki Business District hall", startsInDays: 8, endsInDays: 8, organizer: "FCT Founders Circle", createdDaysAgo: 3 },
  { type: "EVENT", title: "Tech meetup: building for local users", description: "Talks on payments UX and offline-first apps.", category: "events", mediaKey: "events", venue: "Co-working space, Wuse 2", startsInDays: 12, endsInDays: 12, organizer: "Abuja Builders", createdDaysAgo: 1, hot: true },
  { type: "EVENT", title: "Live music night every Friday", description: "Blue Note Lounge house band plus a guest act.", category: "entertainment", mediaKey: "events", venue: "Blue Note Lounge, Maitama", startsInDays: 2, endsInDays: 2, organizer: "Blue Note Lounge", createdDaysAgo: 0, hot: true },
  { type: "EVENT", title: "Photography walk — Millennium Park", description: "Golden-hour walk with Lens & Light mentors.", category: "events", mediaKey: "events", venue: "Millennium Park area", startsInDays: 6, endsInDays: 6, organizer: "Lens & Light Studio", createdDaysAgo: 4 },
  { type: "EVENT", title: "Beginner boxing open gym", description: "Try a class before joining — gloves available.", category: "fitness", mediaKey: "fitness", venue: "Wuye Boxing Shed", startsInDays: 3, endsInDays: 3, organizer: "Wuye Boxing Shed", createdDaysAgo: 2 },
  { type: "EVENT", title: "Ankara styling workshop", description: "Hands-on styling for two-piece sets — materials included.", category: "fashion", mediaKey: "fashion", venue: "Ankara Thread Co., Wuse", startsInDays: 10, endsInDays: 10, organizer: "Ankara Thread Co.", createdDaysAgo: 5 },
  { type: "EVENT", title: "Comedy showcase — new voices", description: "Six comics, one host, limited chairs.", category: "entertainment", mediaKey: "events", venue: "Capitol Comedy Yard", startsInDays: 4, endsInDays: 4, organizer: "Capitol Comedy Yard", createdDaysAgo: 1 },
  { type: "EVENT", title: "Estate run club — 5km easy", description: "Meet at Jabi Lake — all paces welcome.", category: "fitness", mediaKey: "fitness", venue: "Jabi Lake area", startsInDays: 1, endsInDays: 1, organizer: "Jabi Run Club Base", createdDaysAgo: 0 },
  { type: "EVENT", title: "Creator gear demo day", description: "Try mics and lights before you buy.", category: "technology", mediaKey: "tech", venue: "Maitama Audio Corner", startsInDays: 9, endsInDays: 9, organizer: "Maitama Audio Corner", createdDaysAgo: 3 },
  { type: "EVENT", title: "Yoga sunrise at the loft", description: "Mats provided for the first 20 arrivals.", category: "fitness", mediaKey: "fitness", venue: "Maitama Yoga Loft", startsInDays: 2, endsInDays: 2, organizer: "Maitama Yoga Loft", createdDaysAgo: 1 },
  { type: "EVENT", title: "Kids creative afternoon", description: "Crafts and storytelling — parents stay on-site.", category: "events", mediaKey: "events", venue: "Millennium Park area", startsInDays: 7, endsInDays: 7, organizer: "Community Weekend", createdDaysAgo: 4 },
  { type: "EVENT", title: "Restaurant pop-up: coastal soups", description: "One-night menu at Jabi Lake Kitchen.", category: "food", mediaKey: "food", venue: "Jabi Lake Kitchen", startsInDays: 11, endsInDays: 11, organizer: "Jabi Lake Kitchen", createdDaysAgo: 6 },
  { type: "EVENT", title: "Women in business breakfast", description: "Roundtable for service and retail founders.", category: "events", mediaKey: "events", venue: "Maitama Garden Café", startsInDays: 14, endsInDays: 14, organizer: "FCT Founders Circle", createdDaysAgo: 5 },
  { type: "EVENT", title: "Outdoor cinema — family picks", description: "Bring a mat; popcorn carts on site.", category: "entertainment", mediaKey: "events", venue: "Asokoro green lawn", startsInDays: 13, endsInDays: 13, organizer: "Asokoro Cinema Nights", createdDaysAgo: 7 },
  { type: "EVENT", title: "Phone photography clinic", description: "Lighting and composition for food sellers.", category: "technology", mediaKey: "tech", venue: "Wuse Gadget Hub classroom", startsInDays: 15, endsInDays: 15, organizer: "Wuse Gadget Hub", createdDaysAgo: 8 },
  { type: "EVENT", title: "Market fashion night", description: "Looks styled from Wuse Market fabrics.", category: "fashion", mediaKey: "fashion", venue: "Wuse Market area", startsInDays: 16, endsInDays: 16, organizer: "Fatima Styles", createdDaysAgo: 2 },
  { type: "EVENT", title: "Open mic storytelling", description: "True Abuja stories — 5 minutes each.", category: "entertainment", mediaKey: "events", venue: "Blue Note Lounge", startsInDays: 18, endsInDays: 18, organizer: "Rita Events", createdDaysAgo: 3 },
  { type: "EVENT", title: "Fitness challenge kickoff", description: "4-week challenge registration and baseline tests.", category: "fitness", mediaKey: "fitness", venue: "Iron Gate Fitness", startsInDays: 5, endsInDays: 5, organizer: "Iron Gate Fitness", createdDaysAgo: 1, hot: true },
  { type: "EVENT", title: "Pet adoption afternoon", description: "Meet fostered pets with Pet Pals volunteers.", category: "events", mediaKey: "events", venue: "Jabi Lake area", startsInDays: 19, endsInDays: 19, organizer: "Pet Pals Clinic", createdDaysAgo: 9 },
  { type: "EVENT", title: "Startup legal basics workshop", description: "CAC, contracts, and invoices — Q&A included.", category: "events", mediaKey: "events", venue: "Garki Business District", startsInDays: 20, endsInDays: 20, organizer: "Papertrail Accounting", createdDaysAgo: 4 },
  { type: "EVENT", title: "DJ workshop for beginners", description: "Controllers provided — limited to 12 seats.", category: "entertainment", mediaKey: "events", venue: "Jabi Game Arena upstairs", startsInDays: 21, endsInDays: 21, organizer: "Jabi Game Arena", createdDaysAgo: 6 },
  { type: "EVENT", title: "Farmers’ produce morning market", description: "Seasonal veg and eggs — early birds get the best crates.", category: "food", mediaKey: "food", venue: "Gwarinpa community field", startsInDays: 3, endsInDays: 3, organizer: "Green Basket Grocers", createdDaysAgo: 0 },
  { type: "EVENT", title: "Networking walk + coffee", description: "Walk Millennium Park then coffee nearby.", category: "events", mediaKey: "events", venue: "Millennium Park area", startsInDays: 9, endsInDays: 9, organizer: "Maryam Weekend", createdDaysAgo: 2 },
  { type: "EVENT", title: "Friday suya & soft life hangout", description: "Music, suya, and vendor pop-ups.", category: "food", mediaKey: "food", venue: "Wuse 2 open lot", startsInDays: 2, endsInDays: 2, organizer: "Suya Republic Grill", createdDaysAgo: 1, hot: true },
];

const BUSINESS_UPDATES: DiscSpec[] = [
  { type: "BUSINESS", title: "New fitness studio opening in Gwarinpa", description: "Iron Gate Fitness now open weekdays from 5:30am — free tour this week.", category: "fitness", mediaKey: "fitness", createdDaysAgo: 0, hot: true },
  { type: "BUSINESS", title: "We moved closer to Wuse Market", description: "Ankara Thread Co. is now two streets from the main market gate.", category: "fashion", mediaKey: "fashion", createdDaysAgo: 2 },
  { type: "BUSINESS", title: "Extended repair hours till 8pm", description: "Wuse Gadget Hub weekday evenings for office workers.", category: "technology", mediaKey: "tech", createdDaysAgo: 1 },
  { type: "BUSINESS", title: "Now delivering lunch to Garki BD", description: "Garki Lunch Box — order before 11am for 12:30 delivery window.", category: "food", mediaKey: "food", createdDaysAgo: 3 },
  { type: "BUSINESS", title: "New private fitting room added", description: "Asokoro Atelier upgrades for bridal and corporate clients.", category: "fashion", mediaKey: "fashion", createdDaysAgo: 4 },
  { type: "BUSINESS", title: "Verified badge — trust our warranty desk", description: "Wuse Gadget Hub verification complete — ask for receipt + warranty card.", category: "technology", mediaKey: "tech", createdDaysAgo: 5, hot: true },
  { type: "BUSINESS", title: "Lake-view tables back after renovation", description: "Jabi Lake Kitchen patio reopened with new shade sails.", category: "food", mediaKey: "food", createdDaysAgo: 2 },
  { type: "BUSINESS", title: "Hiring weekend baristas", description: "Maitama Garden Café — message WhatsApp with a short intro.", category: "food", mediaKey: "food", createdDaysAgo: 6 },
  { type: "BUSINESS", title: "New massage chairs installed", description: "Gwarinpa Spa Hour — book the corner suite.", category: "beauty", mediaKey: "beauty", createdDaysAgo: 3 },
  { type: "BUSINESS", title: "Same-week CCTV installs resumed", description: "Jabi Smart Home Store crew covering estates again.", category: "technology", mediaKey: "tech", createdDaysAgo: 7 },
  { type: "BUSINESS", title: "Open gym floor expanded", description: "More racks and bumper plates at Iron Gate.", category: "fitness", mediaKey: "fitness", createdDaysAgo: 4 },
  { type: "BUSINESS", title: "Friday band residency announced", description: "Blue Note Lounge — same lineup through month-end.", category: "entertainment", mediaKey: "events", createdDaysAgo: 1 },
  { type: "BUSINESS", title: "WhatsApp catalog refreshed", description: "Halima Shop — new arrivals tagged by size.", category: "fashion", mediaKey: "fashion", createdDaysAgo: 0 },
  { type: "BUSINESS", title: "Cleaning teams now covering Kubwa", description: "Capital Clean Co. expanded service map.", category: "services", mediaKey: "services", createdDaysAgo: 8 },
  { type: "BUSINESS", title: "Walk-in vaccine clinic Saturdays", description: "Pet Pals Clinic — arrive before 11am.", category: "services", mediaKey: "services", createdDaysAgo: 2 },
];

const ALL_DISCOVERIES: DiscSpec[] = [
  ...FOOD_DISCOVERIES,
  ...DEAL_DISCOVERIES,
  ...SERVICE_DISCOVERIES,
  ...PRODUCT_DISCOVERIES,
  ...EVENT_DISCOVERIES,
  ...BUSINESS_UPDATES,
];

const COLLECTION_NAMES = [
  "My Abuja Food Spots",
  "Weekend Activities",
  "Things To Buy",
  "Beauty & Self-care",
  "Wuse Quick Stops",
  "Jabi Lake Plans",
  "Office Lunch Ideas",
  "Date Night Shortlist",
  "Kids & Family",
  "Tech & Repairs",
  "Fitness Motivation",
  "Events This Month",
  "Fashion Tries",
  "Services I Trust",
  "Asokoro Finds",
  "Gwarinpa Near Me",
  "Maitama Calm Spots",
  "Budget Deals",
  "Creator Tools",
  "Networking",
  "Sunday Markets",
  "Late Night Bites",
  "Gift Ideas",
  "Home Setup",
  "Photography Mood",
  "New Openings",
  "Verified Only",
  "Kubwa Corridor",
  "Garki Workday",
  "Soft Life List",
];

// ---------------------------------------------------------------------------
// Seed runner
// ---------------------------------------------------------------------------

async function clearSeedData(client: pg.PoolClient) {
  console.log("Clearing previous Atlas seed rows…");
  // Cascade from users covers profiles, businesses, discoveries, media,
  // interactions, collections, follows, and saved items owned by seed users.
  const deletedUsers = await client.query(
    `DELETE FROM users WHERE email LIKE $1`,
    [`%@${SEED_EMAIL_DOMAIN}`],
  );
  console.log(`  removed seed users: ${deletedUsers.rowCount ?? 0}`);

  const orphanBiz = await client.query(`DELETE FROM businesses WHERE slug LIKE 'abj-%'`);
  console.log(`  removed leftover businesses: ${orphanBiz.rowCount ?? 0}`);

  const places = await client.query(`DELETE FROM places WHERE slug LIKE 'place-abj-%'`);
  console.log(`  removed seed places: ${places.rowCount ?? 0}`);
}

async function main() {
  const usingDirect = Boolean(process.env.DIRECT_URL);
  console.log("Seeding Atlas launch data — Abuja, Nigeria…");
  console.log(`DB: ${usingDirect ? "DIRECT_URL (session)" : "DATABASE_URL"}`);
  console.log(`Discoveries planned: ${ALL_DISCOVERIES.length}`);
  console.log(`Businesses planned: ${BUSINESSES.length}`);

  const counts: Record<string, number> = {};
  const client = await pool.connect();

  try {
    await client.query("SET statement_timeout = '120s'");
    await client.query("SELECT 1");
    console.log("Connected.");

    await clearSeedData(client);

    console.log("Seeding universal category tree…");
    const categoryIds = await seedCategoryTree(client, randomUUID);
    for (const slug of LEGACY_CATEGORY_SLUGS) {
      if (!categoryIds.has(slug)) {
        throw new Error(`Legacy category slug missing after seed: ${slug}`);
      }
    }
    counts.categories = categoryIds.size;

    const locationIds = new Map<string, string>();
    for (const area of AREAS) {
      const existing = await client.query<{ id: string }>(
        `
        SELECT id FROM locations
        WHERE country_code = 'NG' AND city = 'Abuja' AND district = $1
        LIMIT 1
        `,
        [area.district],
      );
      let id = existing.rows[0]?.id;
      if (!id) {
        id = randomUUID();
        await client.query(
          `
          INSERT INTO locations (
            id, country, country_code, region, city, district, address,
            latitude, longitude, timezone, currency_code, created_at, updated_at
          ) VALUES (
            $1::uuid, 'Nigeria', 'NG', 'Federal Capital Territory', 'Abuja', $2, $3,
            $4, $5, 'Africa/Lagos', 'NGN', NOW(), NOW()
          )
          `,
          [id, area.district, `${area.district}, Abuja, Nigeria`, area.lat, area.lng],
        );
      }
      locationIds.set(area.district, id);
    }
    counts.locations = AREAS.length;

    const placeIds = new Map<string, string>();
    for (const place of PLACES) {
      const locationId = locationIds.get(place.district)!;
      const { rows } = await client.query<{ id: string }>(
        `
        INSERT INTO places (
          id, name, slug, description, location_id, latitude, longitude,
          place_type, created_at, updated_at
        ) VALUES (
          $1::uuid, $2, $3, $4, $5::uuid, $6, $7, 'area', NOW(), NOW()
        )
        ON CONFLICT (slug) DO UPDATE SET
          name = EXCLUDED.name,
          description = EXCLUDED.description,
          location_id = EXCLUDED.location_id,
          updated_at = NOW()
        RETURNING id
        `,
        [
          randomUUID(),
          place.name,
          place.slug,
          place.description,
          locationId,
          place.lat,
          place.lng,
        ],
      );
      placeIds.set(place.slug, rows[0]!.id);
    }
    counts.places = PLACES.length;

    console.log("Seeding users + profiles…");
    for (const user of USERS) {
      const id = seedUserId(user.n);
      const email = `${user.username}@${SEED_EMAIL_DOMAIN}`;
      const locationId = locationIds.get(user.district)!;
      const avatar = `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(user.username)}`;
      await client.query(
        `
        INSERT INTO users (
          id, email, phone, username, avatar_url, role, status, created_at, updated_at
        ) VALUES (
          $1::uuid, $2, $3, $4, $5, $6::"UserRole", 'ACTIVE'::"UserStatus", NOW(), NOW()
        )
        ON CONFLICT (id) DO UPDATE SET
          email = EXCLUDED.email,
          username = EXCLUDED.username,
          avatar_url = EXCLUDED.avatar_url,
          role = EXCLUDED.role,
          updated_at = NOW()
        `,
        [
          id,
          email,
          `+234801${String(1000000 + user.n).slice(-7)}`,
          user.username,
          avatar,
          user.role,
        ],
      );

      await client.query(
        `
        INSERT INTO profiles (
          id, user_id, display_name, bio, location_id, interests,
          creator_status, creator_type, creator_bio, creator_categories,
          creator_locations, reputation_score, local_expert, creator_activated_at,
          country_code, preferred_currency, language, timezone,
          created_at, updated_at
        ) VALUES (
          $1::uuid, $2::uuid, $3, $4, $5::uuid, $6::text[],
          $7::"CreatorStatus", $8::"CreatorType", $9, $10::text[],
          $11::text[], $12, $13, $14,
          'NG', 'NGN', 'en', 'Africa/Lagos',
          NOW(), NOW()
        )
        ON CONFLICT (user_id) DO UPDATE SET
          display_name = EXCLUDED.display_name,
          bio = EXCLUDED.bio,
          location_id = EXCLUDED.location_id,
          interests = EXCLUDED.interests,
          creator_status = EXCLUDED.creator_status,
          creator_type = EXCLUDED.creator_type,
          updated_at = NOW()
        `,
        [
          randomUUID(),
          id,
          user.name,
          `${user.name.split(" ")[0]} exploring opportunities around Abuja.`,
          locationId,
          user.interests,
          user.creator ? "ACTIVE" : "INACTIVE",
          user.creatorType ?? null,
          user.creator
            ? `Sharing ${user.interests.join(", ").toLowerCase()} finds across Abuja.`
            : null,
          user.creator ? user.interests : [],
          user.creator ? ["Abuja", user.district] : [],
          user.creator ? 40 + user.n : 5,
          user.creatorType === "LOCAL_EXPERT",
          user.creator ? daysAgo(30) : null,
        ],
      );
    }
    counts.users = USERS.length;
    counts.profiles = USERS.length;

    console.log("Seeding businesses…");
    const businessIds: string[] = [];
    const businessByName = new Map<string, string>();
    for (const biz of BUSINESSES) {
      if (!biz.placeSlug) {
        const match = PLACES.find((p) => p.district === biz.district);
        if (match) biz.placeSlug = match.slug;
      }
    }

    for (const [index, biz] of BUSINESSES.entries()) {
      const id = randomUUID();
      const slug = `abj-${slugify(biz.name)}`;
      const placeId = biz.placeSlug ? placeIds.get(biz.placeSlug) ?? null : null;
      const whatsapp = `+234802${String(2000000 + index).slice(-7)}`;
      await client.query(
        `
        INSERT INTO businesses (
          id, owner_id, name, slug, description, category_id, location_id, place_id,
          phone, whatsapp, website, opening_hours, verification_status, verified,
          published_at, growth_score, response_rate, created_at, updated_at
        ) VALUES (
          $1::uuid, $2::uuid, $3, $4, $5, $6::uuid, $7::uuid, $8,
          $9, $10, NULL, $11::jsonb,
          $12::"VerificationStatus", $13,
          NOW(), $14, $15, $16, NOW()
        )
        `,
        [
          id,
          seedUserId(biz.ownerN),
          biz.name,
          slug,
          biz.description,
          categoryIds.get(biz.category)!,
          locationIds.get(biz.district)!,
          placeId,
          whatsapp,
          whatsapp,
          JSON.stringify(biz.hours),
          biz.verified ? "VERIFIED" : "UNVERIFIED",
          biz.verified,
          biz.growth,
          biz.verified ? 0.82 : 0.55,
          daysAgo(10 + (index % 40)),
        ],
      );
      businessIds.push(id);
      businessByName.set(biz.name, id);
    }
    counts.businesses = BUSINESSES.length;

    console.log("Seeding discoveries + media…");
    const discoveryIds: string[] = [];
    const discoveryMeta: Array<{ id: string; hot: boolean; createdDaysAgo: number }> =
      [];

    const businessesByCategory = new Map<string, BizSpec[]>();
    for (const biz of BUSINESSES) {
      const list = businessesByCategory.get(biz.category) ?? [];
      list.push(biz);
      businessesByCategory.set(biz.category, list);
    }

    for (const [index, disc] of ALL_DISCOVERIES.entries()) {
      const id = randomUUID();
      const categoryPool =
        businessesByCategory.get(disc.category) ??
        businessesByCategory.get(
          disc.type === "EVENT"
            ? "entertainment"
            : disc.type === "SERVICE"
              ? "services"
              : disc.type === "PRODUCT"
                ? "shopping"
                : "food",
        ) ??
        BUSINESSES;
      const biz = pick(categoryPool, index);
      const businessId = businessByName.get(biz.name)!;
      const placeId = biz.placeSlug ? placeIds.get(biz.placeSlug) ?? null : null;
      const createdAt = daysAgo(disc.createdDaysAgo);
      const startsAt =
        disc.startsInDays != null ? daysFromNow(disc.startsInDays) : null;
      const endsAt = disc.endsInDays != null ? daysFromNow(disc.endsInDays) : null;
      const expiresAt =
        disc.expiresInDays != null ? daysFromNow(disc.expiresInDays) : null;

      await client.query(
        `
        INSERT INTO discoveries (
          id, creator_id, business_id, type, title, description, category_id,
          location_id, place_id, whatsapp, price, currency, condition, availability,
          venue, starts_at, ends_at, organizer, status, visibility, expires_at,
          created_at, updated_at
        ) VALUES (
          $1::uuid, $2::uuid, $3::uuid, $4::"DiscoveryType", $5, $6, $7::uuid,
          $8::uuid, $9, $10, $11, 'NGN', $12::"ProductCondition",
          'AVAILABLE'::"ProductAvailability",
          $13, $14, $15, $16, 'PUBLISHED'::"DiscoveryStatus", 'PUBLIC'::"Visibility",
          $17, $18, $18
        )
        `,
        [
          id,
          seedUserId(biz.ownerN),
          businessId,
          disc.type,
          disc.title,
          disc.description,
          categoryIds.get(disc.category)!,
          locationIds.get(biz.district)!,
          placeId,
          `+234802${String(2000000 + (index % BUSINESSES.length)).slice(-7)}`,
          disc.price ?? null,
          disc.condition ?? null,
          disc.venue ?? null,
          startsAt,
          endsAt,
          disc.organizer ?? biz.name,
          expiresAt,
          createdAt,
        ],
      );

      await client.query(
        `
        INSERT INTO media (
          id, discovery_id, url, type, thumbnail_url, width, height,
          mime_type, sort_order, created_at, updated_at
        ) VALUES (
          $1::uuid, $2::uuid, $3, 'IMAGE'::"MediaType", $3, 1200, 800,
          'image/jpeg', 0, $4, $4
        )
        `,
        [randomUUID(), id, pick(MEDIA[disc.mediaKey], index), createdAt],
      );

      discoveryIds.push(id);
      discoveryMeta.push({
        id,
        hot: Boolean(disc.hot),
        createdDaysAgo: disc.createdDaysAgo,
      });

      if ((index + 1) % 40 === 0) {
        console.log(`  discoveries ${index + 1}/${ALL_DISCOVERIES.length}`);
      }
    }
    counts.discoveries = discoveryIds.length;
    counts.media = discoveryIds.length;

    console.log("Seeding interactions (batched)…");
    const interactionTypes: Array<"VIEW" | "SAVE" | "SHARE" | "WHATSAPP_CONTACT"> = [
      "VIEW",
      "VIEW",
      "VIEW",
      "VIEW",
      "VIEW",
      "VIEW",
      "SAVE",
      "SHARE",
      "WHATSAPP_CONTACT",
      "VIEW",
    ];
    const weighted = discoveryMeta.flatMap((d, i) => {
      const weight = (d.hot ? 8 : 1) + Math.max(0, 6 - d.createdDaysAgo);
      return Array.from({ length: weight }, () => i);
    });

    const interactionRows: Array<{
      id: string;
      userId: string;
      discoveryId: string;
      type: string;
      createdAt: Date;
    }> = [];
    const savePairs: Array<{ userId: string; discoveryId: string; createdAt: Date }> =
      [];

    for (let i = 0; i < 500; i++) {
      const discIndex = weighted[i % weighted.length]!;
      const discoveryId = discoveryIds[discIndex]!;
      const userId = seedUserId(1 + (i % USERS.length));
      const type = interactionTypes[i % interactionTypes.length]!;
      const createdAt = daysAgo(i % 21);
      interactionRows.push({
        id: randomUUID(),
        userId,
        discoveryId,
        type,
        createdAt,
      });
      if (type === "SAVE" && i % 3 === 0) {
        savePairs.push({ userId, discoveryId, createdAt });
      }
    }

    for (let offset = 0; offset < interactionRows.length; offset += 50) {
      const chunk = interactionRows.slice(offset, offset + 50);
      const values: unknown[] = [];
      const placeholders = chunk.map((row, idx) => {
        const b = idx * 6;
        values.push(
          row.id,
          row.userId,
          row.discoveryId,
          row.type,
          JSON.stringify({ source: "seed", city: "Abuja" }),
          row.createdAt,
        );
        return `($${b + 1}::uuid, $${b + 2}::uuid, $${b + 3}::uuid, $${b + 4}::"InteractionType", $${b + 5}::jsonb, $${b + 6})`;
      });
      await client.query(
        `INSERT INTO interactions (id, user_id, discovery_id, type, metadata, created_at)
         VALUES ${placeholders.join(",")}`,
        values,
      );
    }
    counts.interactions = interactionRows.length;

    for (const save of savePairs) {
      await client.query(
        `
        INSERT INTO saved_items (id, user_id, target_type, target_id, created_at)
        VALUES ($1::uuid, $2::uuid, 'DISCOVERY'::"SavedTargetType", $3::uuid, $4)
        ON CONFLICT (user_id, target_type, target_id) DO NOTHING
        `,
        [randomUUID(), save.userId, save.discoveryId, save.createdAt],
      );
    }

    console.log("Seeding collections + follows…");
    let collectionItems = 0;
    for (let i = 0; i < 30; i++) {
      const collectionId = randomUUID();
      const name = COLLECTION_NAMES[i]!;
      await client.query(
        `
        INSERT INTO collections (
          id, user_id, name, description, slug, visibility, created_at, updated_at
        ) VALUES (
          $1::uuid, $2::uuid, $3, $4, $5, 'PUBLIC'::"Visibility", NOW(), NOW()
        )
        `,
        [
          collectionId,
          seedUserId(1 + (i % USERS.length)),
          name,
          `Curated picks around Abuja — ${name}.`,
          `abj-col-${slugify(name)}-${i + 1}`,
        ],
      );

      const itemCount = 3 + (i % 4);
      for (let j = 0; j < itemCount; j++) {
        await client.query(
          `
          INSERT INTO collection_items (id, collection_id, discovery_id, created_at)
          VALUES ($1::uuid, $2::uuid, $3::uuid, NOW())
          ON CONFLICT (collection_id, discovery_id) DO NOTHING
          `,
          [
            randomUUID(),
            collectionId,
            discoveryIds[(i * 5 + j * 3) % discoveryIds.length]!,
          ],
        );
        collectionItems += 1;
      }
    }
    counts.collections = 30;
    counts.collection_items = collectionItems;

    let followCount = 0;
    let followAttempt = 0;
    while (followCount < 100 && followAttempt < 400) {
      const userId = seedUserId(1 + (followAttempt % USERS.length));
      let inserted = false;
      if (followAttempt % 3 === 0) {
        const creatorN = 1 + ((followAttempt * 5 + 3) % USERS.length);
        if (creatorN !== 1 + (followAttempt % USERS.length)) {
          const result = await client.query(
            `
            INSERT INTO follows (id, user_id, target_type, target_id, created_at)
            VALUES ($1::uuid, $2::uuid, 'USER'::"FollowTargetType", $3::uuid, NOW())
            ON CONFLICT (user_id, target_type, target_id) DO NOTHING
            RETURNING id
            `,
            [randomUUID(), userId, seedUserId(creatorN)],
          );
          inserted = (result.rowCount ?? 0) > 0;
        }
      } else {
        const result = await client.query(
          `
          INSERT INTO follows (id, user_id, target_type, target_id, created_at)
          VALUES ($1::uuid, $2::uuid, 'BUSINESS'::"FollowTargetType", $3::uuid, NOW())
          ON CONFLICT (user_id, target_type, target_id) DO NOTHING
          RETURNING id
          `,
          [randomUUID(), userId, businessIds[followAttempt % businessIds.length]!],
        );
        inserted = (result.rowCount ?? 0) > 0;
      }
      if (inserted) followCount += 1;
      followAttempt += 1;
    }
    counts.follows = followCount;

    console.log("Seeding quote question templates…");
    const quoteQuestions: Array<{
      categorySlug: string | null;
      questionKey: string;
      questionLabel: string;
      inputType: string;
      options: string | null;
      placeholder: string | null;
      required: boolean;
      sortOrder: number;
    }> = [
      {
        categorySlug: "services",
        questionKey: "event_type",
        questionLabel: "Event / project type",
        inputType: "SELECT",
        options: JSON.stringify([
          "Wedding",
          "Portrait",
          "Product",
          "Event",
          "Other",
        ]),
        placeholder: null,
        required: true,
        sortOrder: 0,
      },
      {
        categorySlug: "services",
        questionKey: "coverage_duration",
        questionLabel: "Coverage duration",
        inputType: "TEXT",
        options: null,
        placeholder: "e.g. 8 hours",
        required: true,
        sortOrder: 1,
      },
      {
        categorySlug: "services",
        questionKey: "deliverables",
        questionLabel: "Deliverables needed",
        inputType: "TEXTAREA",
        options: null,
        placeholder: "Edited photos, album, video…",
        required: false,
        sortOrder: 2,
      },
      {
        categorySlug: null,
        questionKey: "project_type",
        questionLabel: "Project type",
        inputType: "TEXT",
        options: null,
        placeholder: "e.g. Branding, wedding, renovation",
        required: true,
        sortOrder: 0,
      },
      {
        categorySlug: null,
        questionKey: "requirements",
        questionLabel: "Key requirements",
        inputType: "TEXTAREA",
        options: null,
        placeholder: "Must-haves, constraints, style…",
        required: true,
        sortOrder: 1,
      },
      {
        categorySlug: null,
        questionKey: "timeline",
        questionLabel: "Preferred timeline",
        inputType: "TEXT",
        options: null,
        placeholder: "ASAP, this month, flexible…",
        required: true,
        sortOrder: 2,
      },
    ];

    for (const q of quoteQuestions) {
      await client.query(
        `
        INSERT INTO quote_questions (
          id, category_slug, question_key, question_label, input_type,
          options, placeholder, required, sort_order, active, created_at, updated_at
        )
        SELECT
          $1::uuid, $2, $3, $4, $5::"QuoteQuestionInputType",
          $6::jsonb, $7, $8, $9, true, NOW(), NOW()
        WHERE NOT EXISTS (
          SELECT 1 FROM quote_questions
          WHERE question_key = $3
            AND (
              (category_slug IS NULL AND $2::text IS NULL)
              OR category_slug IS NOT DISTINCT FROM $2
            )
        )
        `,
        [
          randomUUID(),
          q.categorySlug,
          q.questionKey,
          q.questionLabel,
          q.inputType,
          q.options,
          q.placeholder,
          q.required,
          q.sortOrder,
        ],
      );
    }
    counts.quote_questions = quoteQuestions.length;

    const saved = await client.query<{ count: string }>(
      `SELECT COUNT(*)::text AS count FROM saved_items
       WHERE user_id IN (SELECT id FROM users WHERE email LIKE $1)`,
      [`%@${SEED_EMAIL_DOMAIN}`],
    );
    counts.saved_items = Number(saved.rows[0]?.count ?? 0);

    console.log("\nSeed complete.\n");
    console.log("Records:");
    for (const [table, count] of Object.entries(counts)) {
      console.log(`  ${table}: ${count}`);
    }

    const sample = await client.query<{
      title: string;
      type: string;
      business: string;
      district: string | null;
    }>(
      `
      SELECT d.title, d.type::text, b.name AS business, l.district
      FROM discoveries d
      LEFT JOIN businesses b ON b.id = d.business_id
      LEFT JOIN locations l ON l.id = d.location_id
      WHERE d.creator_id IN (SELECT id FROM users WHERE email LIKE $1)
      ORDER BY d.created_at DESC
      LIMIT 8
      `,
      [`%@${SEED_EMAIL_DOMAIN}`],
    );
    console.log("\nSample feed titles:");
    for (const row of sample.rows) {
      console.log(
        `  • [${row.type}] ${row.title} — ${row.business ?? "—"} (${row.district ?? "Abuja"})`,
      );
    }
  } finally {
    client.release();
    await pool.end();
  }
}

main().catch((error) => {
  console.error("Seed failed:", error);
  process.exit(1);
});

