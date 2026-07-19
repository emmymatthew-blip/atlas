/** Atlas Universal Category System — hierarchical seed data and upsert helper. */

export type SeedCategoryNode = {
  name: string;
  slug: string;
  icon?: string;
  description?: string;
  color?: string;
  discoveryTypes?: string[];
  keywords?: string[];
  isPopular?: boolean;
  children?: SeedCategoryNode[];
};

export const LEGACY_CATEGORY_SLUGS = [
  "food",
  "fashion",
  "technology",
  "beauty",
  "services",
  "fitness",
  "entertainment",
  "shopping",
  "events",
] as const;

const PD = ["PRODUCT", "DEAL"] as const;
const SB = ["SERVICE", "BUSINESS"] as const;
const EP = ["EVENT", "POST"] as const;
const JB = ["JOB"] as const;
const PR = ["PROPERTY"] as const;
const FG = ["GUIDE", "RECOMMENDATION", "LIST", "LOCAL_TIP", "POST", "BUSINESS"] as const;

function n(
  name: string,
  slug: string,
  opts: Omit<SeedCategoryNode, "name" | "slug"> = {},
): SeedCategoryNode {
  return { name, slug, ...opts };
}

export const CATEGORY_TREE: SeedCategoryNode[] = [
  n("Food & Drink", "food", {
    icon: "utensils",
    color: "#E85D04",
    isPopular: true,
    discoveryTypes: [...FG],
    description: "Restaurants, street food, cafes, and catering across the city.",
    keywords: ["food", "restaurant", "eat", "drink", "cafe"],
    children: [
      n("Restaurants", "restaurants", {
        icon: "utensils-crossed",
        discoveryTypes: [...FG, "BUSINESS"],
        description: "Sit-down dining from local joints to fine dining.",
        children: [
          n("Fine Dining", "fine-dining", { description: "Upscale restaurants and chef-driven menus." }),
          n("Fast Food", "fast-food", { description: "Quick-service chains and counter meals." }),
          n("Local Cuisine", "local-cuisine", { description: "Traditional and regional dishes." }),
          n("Buffets", "buffets", { description: "All-you-can-eat and spread-style dining." }),
        ],
      }),
      n("Street Food", "street-food", {
        icon: "map-pin",
        discoveryTypes: [...FG],
        description: "Roadside bites, suya spots, and market snacks.",
      }),
      n("Cafes & Coffee", "cafes-coffee", {
        icon: "coffee",
        discoveryTypes: [...FG, "BUSINESS"],
        description: "Coffee shops, tea houses, and casual hangouts.",
      }),
      n("Bakeries", "bakeries", {
        icon: "croissant",
        discoveryTypes: [...PD, ...FG],
        description: "Bread, pastries, cakes, and custom bakes.",
      }),
      n("Bars & Nightlife", "bars-nightlife", {
        icon: "wine",
        discoveryTypes: [...FG, "EVENT"],
        description: "Bars, lounges, and late-night drink spots.",
      }),
      n("Catering", "catering", {
        icon: "chef-hat",
        discoveryTypes: [...SB],
        description: "Event and office catering services.",
        children: [
          n("Corporate Catering", "corporate-catering", { discoveryTypes: [...SB], description: "Office lunches and boardroom spreads." }),
          n("Wedding Catering", "wedding-catering", { discoveryTypes: [...SB], description: "Full-service wedding food packages." }),
          n("Party Catering", "party-catering", { discoveryTypes: [...SB], description: "Birthday, owambe, and private party trays." }),
        ],
      }),
      n("Groceries & Markets", "groceries-markets", {
        icon: "shopping-basket",
        discoveryTypes: [...PD, "BUSINESS"],
        description: "Supermarkets, open markets, and specialty grocers.",
      }),
      n("Food Delivery", "food-delivery", {
        icon: "truck",
        discoveryTypes: [...SB, "DEAL"],
        description: "Meal delivery and cloud-kitchen services.",
      }),
    ],
  }),
  n("Shopping", "shopping", {
    icon: "shopping-bag",
    color: "#7209B7",
    isPopular: true,
    discoveryTypes: [...PD],
    description: "Retail stores, markets, and online shopping destinations.",
    keywords: ["shop", "buy", "retail", "store", "mall"],
    children: [
      n("Electronics", "electronics-shopping", { discoveryTypes: [...PD], description: "Phones, gadgets, and consumer electronics retail." }),
      n("Supermarkets", "supermarkets", { discoveryTypes: [...PD], description: "Large-format grocery and household shopping." }),
      n("Department Stores", "department-stores", { discoveryTypes: [...PD], description: "Multi-category retail under one roof." }),
      n("Online Shopping", "online-shopping", { discoveryTypes: [...PD], description: "E-commerce stores and social sellers." }),
      n("Thrift & Secondhand", "thrift-secondhand", { discoveryTypes: [...PD, "DEAL"], description: "Pre-loved fashion, furniture, and goods." }),
      n("Gifts & Souvenirs", "gifts-souvenirs", { discoveryTypes: [...PD], description: "Gift shops, hampers, and souvenir stores." }),
      n("Wholesale", "wholesale", { discoveryTypes: [...PD, "BUSINESS"], description: "Bulk buying and trade supply outlets." }),
    ],
  }),
  n("Fashion & Beauty", "fashion", {
    icon: "shirt",
    color: "#F72585",
    isPopular: true,
    discoveryTypes: [...PD, ...SB],
    description: "Clothing, accessories, beauty, and personal style.",
    keywords: ["fashion", "style", "clothing", "beauty", "wear"],
    children: [
      n("Clothing & Apparel", "clothing-apparel", { discoveryTypes: [...PD], description: "Everyday wear, formal, and casual outfits." }),
      n("Footwear", "footwear", { discoveryTypes: [...PD], description: "Shoes, sandals, sneakers, and boots." }),
      n("Accessories", "accessories", { discoveryTypes: [...PD], description: "Bags, belts, watches, and fashion add-ons." }),
      n("Beauty", "beauty", {
        icon: "sparkles",
        discoveryTypes: [...SB, ...PD],
        description: "Skincare, hair, makeup, and grooming services.",
        keywords: ["beauty", "salon", "spa", "makeup"],
        children: [
          n("Skincare", "skincare", { discoveryTypes: [...PD, ...SB], description: "Products and treatments for skin health." }),
          n("Hair Care", "hair-care", { discoveryTypes: [...SB, ...PD], description: "Salons, braids, weaves, and hair products." }),
          n("Makeup", "makeup", { discoveryTypes: [...PD, ...SB], description: "Cosmetics and professional makeup artists." }),
          n("Nails", "nails", { discoveryTypes: [...SB], description: "Manicure, pedicure, and nail art studios." }),
          n("Barbers & Salons", "barbers-salons", { discoveryTypes: [...SB], description: "Cuts, fades, and unisex salon services." }),
        ],
      }),
      n("Jewelry", "jewelry", { discoveryTypes: [...PD], description: "Gold, silver, beads, and custom pieces." }),
      n("Traditional Wear", "traditional-wear", { discoveryTypes: [...PD, ...SB], description: "Ankara, agbada, aso-ebi, and cultural attire." }),
      n("Tailoring & Alterations", "tailoring-alterations", { discoveryTypes: [...SB], description: "Custom sewing, fittings, and repairs." }),
    ],
  }),
  n("Health & Wellness", "health-wellness", {
    icon: "heart-pulse",
    color: "#06A77D",
    discoveryTypes: [...SB, "GUIDE"],
    description: "Holistic health, wellness, and preventive care.",
    children: [
      n("Mental Health", "mental-health", { discoveryTypes: [...SB], description: "Counselling, therapy, and wellness coaching." }),
      n("Nutrition & Diet", "nutrition-diet", { discoveryTypes: [...SB, "GUIDE"], description: "Dietitians, meal plans, and supplements." }),
      n("Spa & Wellness", "spa-wellness", { discoveryTypes: [...SB], description: "Massage, spa days, and relaxation retreats." }),
      n("Alternative Medicine", "alternative-medicine", { discoveryTypes: [...SB], description: "Herbal, holistic, and complementary therapies." }),
      n("Pharmacy", "pharmacy-health", { discoveryTypes: [...PD, "BUSINESS"], description: "Pharmacies and over-the-counter health products." }),
      n("Fitness Therapy", "fitness-therapy", { discoveryTypes: [...SB], description: "Physiotherapy and rehab-focused fitness." }),
      n("Wellness Products", "wellness-products", { discoveryTypes: [...PD], description: "Vitamins, fitness gear, and self-care items." }),
    ],
  }),
  n("Home & Living", "home-living", {
    icon: "home",
    color: "#4CC9F0",
    discoveryTypes: [...PD, ...SB],
    description: "Furniture, decor, and everything for the home.",
    children: [
      n("Furniture", "furniture", { discoveryTypes: [...PD], description: "Sofas, beds, tables, and office furniture." }),
      n("Home Decor", "home-decor", { discoveryTypes: [...PD], description: "Art, lighting, rugs, and decorative accents." }),
      n("Kitchen & Dining", "kitchen-dining", { discoveryTypes: [...PD], description: "Cookware, utensils, and dining sets." }),
      n("Appliances", "home-appliances", { discoveryTypes: [...PD, ...SB], description: "Fridges, washers, AC units, and small appliances." }),
      n("Garden & Outdoor", "garden-outdoor", { discoveryTypes: [...PD], description: "Plants, patio furniture, and outdoor gear." }),
      n("Cleaning Supplies", "cleaning-supplies", { discoveryTypes: [...PD], description: "Household cleaners and maintenance products." }),
      n("Bedding & Linens", "bedding-linens", { discoveryTypes: [...PD], description: "Sheets, mattresses, towels, and curtains." }),
    ],
  }),
  n("Property & Real Estate", "property-real-estate", {
    icon: "building-2",
    color: "#4361EE",
    isPopular: true,
    discoveryTypes: [...PR],
    description: "Homes, land, rentals, and commercial property.",
    keywords: ["property", "real estate", "rent", "buy", "house"],
    children: [
      n("Residential", "residential", {
        discoveryTypes: [...PR],
        description: "Houses, flats, and estate listings.",
        children: [
          n("Apartments", "apartments", { discoveryTypes: [...PR], description: "Flats and apartment units for rent or sale." }),
          n("Houses", "houses", { discoveryTypes: [...PR], description: "Detached, semi-detached, and bungalow homes." }),
          n("Estates", "estates", { discoveryTypes: [...PR], description: "Gated communities and planned developments." }),
        ],
      }),
      n("Commercial", "commercial", {
        discoveryTypes: [...PR],
        description: "Offices, shops, and industrial spaces.",
        children: [
          n("Offices", "offices", { discoveryTypes: [...PR], description: "Office spaces and coworking-ready units." }),
          n("Retail Spaces", "retail-spaces", { discoveryTypes: [...PR], description: "Shop fronts and mall units." }),
          n("Warehouses", "warehouses", { discoveryTypes: [...PR], description: "Storage, logistics, and industrial buildings." }),
        ],
      }),
      n("Land & Plots", "land-plots", { discoveryTypes: [...PR], description: "Vacant land and development plots." }),
      n("Short-Term Rentals", "short-term-rentals", { discoveryTypes: [...PR, "DEAL"], description: "Airbnb-style stays and serviced apartments." }),
      n("Property Management", "property-management", { discoveryTypes: [...SB], description: "Letting agents and estate management firms." }),
      n("Real Estate Agents", "real-estate-agents", { discoveryTypes: [...SB, ...PR], description: "Licensed brokers and property consultants." }),
    ],
  }),
  n("Automotive", "automotive", {
    icon: "car",
    color: "#495057",
    discoveryTypes: [...PD, ...SB],
    description: "Cars, parts, repairs, and auto services.",
    children: [
      n("Car Dealers", "car-dealers", { discoveryTypes: [...PD, ...PR], description: "New and used vehicle dealerships." }),
      n("Auto Parts", "auto-parts", { discoveryTypes: [...PD], description: "Spare parts, tyres, and accessories." }),
      n("Car Wash & Detailing", "car-wash-detailing", { discoveryTypes: [...SB], description: "Wash bays, detailing, and ceramic coating." }),
      n("Auto Repair", "auto-repair", { discoveryTypes: [...SB], description: "Mechanics, diagnostics, and bodywork." }),
      n("Motorcycles", "motorcycles", { discoveryTypes: [...PD, ...SB], description: "Bikes, scooters, and two-wheel services." }),
      n("Tyres & Wheels", "tyres-wheels", { discoveryTypes: [...PD, ...SB], description: "Tyre shops, alignment, and rim sales." }),
      n("Vehicle Rental", "vehicle-rental", { discoveryTypes: [...SB, "DEAL"], description: "Car hire and chauffeur services." }),
    ],
  }),
  n("Technology", "technology", {
    icon: "cpu",
    color: "#3A0CA3",
    isPopular: true,
    discoveryTypes: [...PD, ...SB],
    description: "Gadgets, software, IT services, and tech retail.",
    keywords: ["tech", "gadget", "phone", "laptop", "IT"],
    children: [
      n("Phones & Tablets", "phones-tablets", { discoveryTypes: [...PD], description: "Smartphones, tablets, and accessories." }),
      n("Computers & Laptops", "computers-laptops", { discoveryTypes: [...PD, ...SB], description: "Desktops, laptops, and repair services." }),
      n("Gadgets & Accessories", "gadgets-accessories", { discoveryTypes: [...PD], description: "Headphones, chargers, and peripherals." }),
      n("Software & Apps", "software-apps", { discoveryTypes: [...PD, ...SB], description: "Licensed software and app development." }),
      n("IT Services", "it-services", { discoveryTypes: [...SB], description: "Networking, support, and managed IT." }),
      n("Smart Home", "smart-home-tech", { discoveryTypes: [...PD, ...SB], description: "CCTV, automation, and security tech." }),
      n("Gaming", "gaming-tech", { discoveryTypes: [...PD, ...SB], description: "Consoles, PC gaming, and esports venues." }),
    ],
  }),
  n("Professional Services", "services", {
    icon: "briefcase",
    color: "#2B2D42",
    isPopular: true,
    discoveryTypes: [...SB],
    description: "Business, office, and everyday professional help.",
    keywords: ["service", "professional", "consultant", "hire"],
    children: [
      n("Accounting & Tax", "accounting-tax", { discoveryTypes: [...SB], description: "Bookkeeping, audits, and tax filing." }),
      n("Consulting", "consulting", { discoveryTypes: [...SB], description: "Strategy, management, and niche advisory." }),
      n("Cleaning Services", "cleaning-services", { discoveryTypes: [...SB], description: "Home, office, and post-construction cleaning." }),
      n("Security Services", "security-services", { discoveryTypes: [...SB], description: "Guards, alarms, and private security." }),
      n("Recruitment", "recruitment", { discoveryTypes: [...SB, ...JB], description: "Staffing agencies and headhunters." }),
      n("Translation", "translation", { discoveryTypes: [...SB], description: "Document and live interpretation services." }),
      n("Virtual Assistant", "virtual-assistant", { discoveryTypes: [...SB], description: "Remote admin, scheduling, and support." }),
    ],
  }),
  n("Creative Services", "creative-services", {
    icon: "palette",
    color: "#FF006E",
    isPopular: true,
    discoveryTypes: [...SB],
    description: "Design, content, and creative production services.",
    children: [
      n("Graphic Design", "graphic-design", { discoveryTypes: [...SB], description: "Logos, flyers, and brand visuals." }),
      n("Web Design", "web-design", { discoveryTypes: [...SB], description: "Websites, landing pages, and UI design." }),
      n("Animation", "animation", { discoveryTypes: [...SB], description: "2D/3D animation and motion graphics." }),
      n("Interior Design", "interior-design", { discoveryTypes: [...SB], description: "Space planning and decor consulting." }),
      n("Fashion Design", "fashion-design", { discoveryTypes: [...SB], description: "Custom collections and look development." }),
      n("Content Writing", "content-writing", { discoveryTypes: [...SB], description: "Copywriting, blogs, and scripts." }),
      n("Illustration", "illustration", { discoveryTypes: [...SB], description: "Custom art, comics, and digital illustration." }),
    ],
  }),
  n("Education", "education", {
    icon: "graduation-cap",
    color: "#0077B6",
    discoveryTypes: [...SB, "GUIDE"],
    description: "Schools, courses, tutoring, and learning resources.",
    children: [
      n("Schools", "schools", { discoveryTypes: [...SB, "BUSINESS"], description: "Primary and secondary institutions." }),
      n("Universities", "universities", { discoveryTypes: [...SB, "BUSINESS"], description: "Higher education and degree programs." }),
      n("Tutoring", "tutoring", { discoveryTypes: [...SB], description: "One-on-one and group academic support." }),
      n("Vocational Training", "vocational-training", { discoveryTypes: [...SB], description: "Trade skills and certification programs." }),
      n("Online Courses", "online-courses", { discoveryTypes: [...SB, ...PD], description: "E-learning platforms and digital classes." }),
      n("Language Learning", "language-learning", { discoveryTypes: [...SB], description: "Foreign language classes and immersion." }),
      n("Exam Prep", "exam-prep", { discoveryTypes: [...SB], description: "WAEC, JAMB, IELTS, and professional exams." }),
    ],
  }),
  n("Events & Entertainment", "events", {
    icon: "calendar",
    color: "#FF5400",
    isPopular: true,
    discoveryTypes: [...EP],
    description: "Concerts, parties, festivals, and live entertainment.",
    keywords: ["event", "party", "concert", "entertainment", "show"],
    children: [
      n("Concerts & Shows", "concerts-shows", { discoveryTypes: [...EP], description: "Live music, theatre, and stage performances." }),
      n("Festivals", "festivals", { discoveryTypes: [...EP], description: "Cultural, food, and seasonal festivals." }),
      n("Nightlife", "nightlife-events", { discoveryTypes: [...EP, "BUSINESS"], description: "Club nights, DJ sets, and lounge events." }),
      n("Sports Events", "sports-events", { discoveryTypes: [...EP], description: "Matches, tournaments, and fan gatherings." }),
      n("Private Parties", "private-parties", { discoveryTypes: [...EP, ...SB], description: "Birthdays, weddings, and corporate parties." }),
      n("Entertainment", "entertainment", {
        icon: "music",
        discoveryTypes: [...EP, "BUSINESS"],
        description: "Cinema, gaming, comedy, and leisure venues.",
        keywords: ["entertainment", "fun", "leisure"],
        children: [
          n("Cinema", "cinema", { discoveryTypes: [...EP, "BUSINESS"], description: "Movie theatres and screening events." }),
          n("Gaming Arcades", "gaming-arcades", { discoveryTypes: [...EP, "BUSINESS"], description: "Arcades, VR, and game lounges." }),
          n("Comedy", "comedy", { discoveryTypes: [...EP], description: "Stand-up shows and comedy clubs." }),
          n("Live Music", "live-music", { discoveryTypes: [...EP], description: "Bands, open mic, and live sessions." }),
          n("Streaming & Media", "streaming-media", { discoveryTypes: [...EP, "POST"], description: "Watch parties and creator screenings." }),
        ],
      }),
      n("Conferences", "conferences", { discoveryTypes: [...EP], description: "Summits, expos, and professional meetups." }),
    ],
  }),
  n("Travel & Tourism", "travel-tourism", {
    icon: "plane",
    color: "#0096C7",
    discoveryTypes: [...SB, ...PR, "GUIDE"],
    description: "Hotels, tours, travel agencies, and destinations.",
    children: [
      n("Hotels & Lodging", "hotels-lodging", { discoveryTypes: [...PR, ...SB], description: "Hotels, guest houses, and resorts." }),
      n("Tours & Excursions", "tours-excursions", { discoveryTypes: [...SB, "GUIDE"], description: "Guided tours and day trips." }),
      n("Travel Agencies", "travel-agencies", { discoveryTypes: [...SB], description: "Trip planning and ticket booking." }),
      n("Airlines & Flights", "airlines-flights", { discoveryTypes: [...SB], description: "Flight booking and airline services." }),
      n("Visa Services", "visa-services", { discoveryTypes: [...SB], description: "Visa assistance and travel documentation." }),
      n("Adventure Travel", "adventure-travel", { discoveryTypes: [...SB, "GUIDE"], description: "Hiking, safaris, and outdoor expeditions." }),
      n("Local Attractions", "local-attractions", { discoveryTypes: ["GUIDE", "RECOMMENDATION", "LIST"], description: "Landmarks, parks, and must-see spots." }),
    ],
  }),
  n("Finance", "finance", {
    icon: "landmark",
    color: "#1B4332",
    discoveryTypes: [...SB, "BUSINESS"],
    description: "Banking, insurance, investments, and fintech.",
    children: [
      n("Banks", "banks", { discoveryTypes: [...SB, "BUSINESS"], description: "Commercial and retail banking branches." }),
      n("Microfinance", "microfinance", { discoveryTypes: [...SB], description: "Small loans and savings cooperatives." }),
      n("Insurance", "insurance", { discoveryTypes: [...SB], description: "Health, auto, and property insurance." }),
      n("Investment", "investment", { discoveryTypes: [...SB], description: "Brokers, funds, and wealth advisors." }),
      n("Mobile Money", "mobile-money", { discoveryTypes: [...SB], description: "Agents, transfers, and digital wallets." }),
      n("Accounting Firms", "accounting-firms", { discoveryTypes: [...SB], description: "Corporate finance and audit firms." }),
      n("Crypto & Fintech", "crypto-fintech", { discoveryTypes: [...SB, ...PD], description: "Crypto platforms and payment startups." }),
    ],
  }),
  n("Construction", "construction", {
    icon: "hard-hat",
    color: "#BC6C25",
    discoveryTypes: [...SB],
    description: "Building, renovation, and civil engineering.",
    children: [
      n("General Contractors", "general-contractors", { discoveryTypes: [...SB], description: "Full-project construction management." }),
      n("Architecture", "architecture", { discoveryTypes: [...SB], description: "Building design and planning services." }),
      n("Civil Engineering", "civil-engineering", { discoveryTypes: [...SB], description: "Roads, bridges, and infrastructure works." }),
      n("Renovation", "renovation", { discoveryTypes: [...SB], description: "Remodeling and home improvement projects." }),
      n("Roofing", "roofing", { discoveryTypes: [...SB], description: "Roof install, repair, and waterproofing." }),
      n("Plumbing & Electrical", "plumbing-electrical-construction", { discoveryTypes: [...SB], description: "MEP trades for new builds." }),
      n("Interior Fit-Out", "interior-fit-out", { discoveryTypes: [...SB], description: "Commercial and residential finishing works." }),
    ],
  }),
  n("Agriculture", "agriculture", {
    icon: "wheat",
    color: "#588157",
    discoveryTypes: [...PD, ...SB, "BUSINESS"],
    description: "Farming, agribusiness, and agricultural supplies.",
    children: [
      n("Crop Farming", "crop-farming", { discoveryTypes: [...PD, ...SB], description: "Grains, vegetables, and cash crops." }),
      n("Livestock", "livestock", { discoveryTypes: [...PD, ...SB], description: "Cattle, poultry, and animal husbandry." }),
      n("Agribusiness", "agribusiness", { discoveryTypes: [...SB, "BUSINESS"], description: "Farm management and agro-processing." }),
      n("Farm Equipment", "farm-equipment", { discoveryTypes: [...PD, ...SB], description: "Tractors, tools, and machinery sales." }),
      n("Organic & Sustainable", "organic-sustainable", { discoveryTypes: [...PD], description: "Organic produce and eco-farming." }),
      n("Fisheries", "fisheries", { discoveryTypes: [...PD, ...SB], description: "Fish farming and seafood supply." }),
      n("Agricultural Inputs", "agricultural-inputs", { discoveryTypes: [...PD], description: "Seeds, fertilizer, and crop protection." }),
    ],
  }),
  n("Pets", "pets", {
    icon: "paw-print",
    color: "#E09F3E",
    discoveryTypes: [...PD, ...SB],
    description: "Pet care, supplies, and veterinary services.",
    children: [
      n("Pet Stores", "pet-stores", { discoveryTypes: [...PD], description: "Pets for sale and adoption listings." }),
      n("Veterinary", "veterinary", { discoveryTypes: [...SB], description: "Animal clinics and emergency vet care." }),
      n("Pet Grooming", "pet-grooming", { discoveryTypes: [...SB], description: "Grooming salons and mobile groomers." }),
      n("Pet Training", "pet-training", { discoveryTypes: [...SB], description: "Obedience and behaviour training." }),
      n("Pet Boarding", "pet-boarding", { discoveryTypes: [...SB], description: "Kennels, catteries, and pet hotels." }),
      n("Pet Supplies", "pet-supplies", { discoveryTypes: [...PD], description: "Food, toys, and accessories for pets." }),
    ],
  }),
  n("Sports & Fitness", "fitness", {
    icon: "dumbbell",
    color: "#D00000",
    isPopular: true,
    discoveryTypes: [...SB, ...PD, "EVENT"],
    description: "Gyms, sports, training, and active lifestyle.",
    keywords: ["fitness", "gym", "sport", "workout", "exercise"],
    children: [
      n("Gyms & Fitness Centers", "gyms-fitness-centers", { discoveryTypes: [...SB, "BUSINESS"], description: "Membership gyms and fitness clubs." }),
      n("Personal Training", "personal-training", { discoveryTypes: [...SB], description: "One-on-one coaches and programs." }),
      n("Yoga & Pilates", "yoga-pilates", { discoveryTypes: [...SB, "EVENT"], description: "Studios, classes, and retreats." }),
      n("Team Sports", "team-sports", { discoveryTypes: [...SB, "EVENT"], description: "Football, basketball, and league play." }),
      n("Outdoor Recreation", "outdoor-recreation", { discoveryTypes: [...SB, "GUIDE"], description: "Running clubs, cycling, and hiking groups." }),
      n("Sports Equipment", "sports-equipment", { discoveryTypes: [...PD], description: "Gear, apparel, and sporting goods." }),
      n("Martial Arts", "martial-arts", { discoveryTypes: [...SB, "EVENT"], description: "Boxing, karate, and combat sports dojos." }),
    ],
  }),
  n("Jobs & Careers", "jobs-careers", {
    icon: "id-card",
    color: "#023E8A",
    isPopular: true,
    discoveryTypes: [...JB],
    description: "Job listings, gigs, internships, and career growth.",
    keywords: ["job", "career", "hire", "work", "employment"],
    children: [
      n("Full-Time Jobs", "full-time-jobs", {
        discoveryTypes: [...JB],
        description: "Permanent roles across industries.",
        children: [
          n("Tech Jobs", "tech-jobs", { discoveryTypes: [...JB], description: "Software, IT, and digital roles." }),
          n("Hospitality Jobs", "hospitality-jobs", { discoveryTypes: [...JB], description: "Hotels, restaurants, and tourism jobs." }),
          n("Healthcare Jobs", "healthcare-jobs", { discoveryTypes: [...JB], description: "Medical and care-sector openings." }),
          n("Sales Jobs", "sales-jobs", { discoveryTypes: [...JB], description: "Retail, B2B, and account sales roles." }),
        ],
      }),
      n("Part-Time Jobs", "part-time-jobs", { discoveryTypes: [...JB], description: "Flexible and hourly employment." }),
      n("Remote Work", "remote-work", { discoveryTypes: [...JB], description: "Work-from-home and distributed roles." }),
      n("Internships", "internships", { discoveryTypes: [...JB], description: "Student and graduate trainee programs." }),
      n("Freelance Gigs", "freelance-gigs", { discoveryTypes: [...JB, ...SB], description: "Project-based and contract work." }),
      n("Career Coaching", "career-coaching", { discoveryTypes: [...SB], description: "CV reviews, interview prep, and mentoring." }),
      n("Volunteering", "volunteering-jobs", { discoveryTypes: [...JB, "POST"], description: "Unpaid roles and community service." }),
    ],
  }),
  n("Government & Public Services", "government-public", {
    icon: "landmark-dome",
    color: "#495057",
    discoveryTypes: ["GUIDE", "POST", "BUSINESS"],
    description: "Public agencies, utilities, and civic services.",
    children: [
      n("Ministries & Agencies", "ministries-agencies", { discoveryTypes: ["GUIDE", "BUSINESS"], description: "Federal and state government offices." }),
      n("Public Utilities", "public-utilities", { discoveryTypes: ["GUIDE", "BUSINESS"], description: "Power, water, and municipal services." }),
      n("Licensing & Permits", "licensing-permits", { discoveryTypes: ["GUIDE"], description: "Business permits and regulatory filings." }),
      n("Emergency Services", "emergency-services", { discoveryTypes: ["GUIDE", "BUSINESS"], description: "Police, fire, and ambulance contacts." }),
      n("Social Services", "social-services", { discoveryTypes: ["GUIDE", "BUSINESS"], description: "Welfare, housing aid, and support programs." }),
      n("Civic Information", "civic-information", { discoveryTypes: ["GUIDE", "POST"], description: "Elections, policies, and public notices." }),
    ],
  }),
  n("Community", "community", {
    icon: "users",
    color: "#6A4C93",
    discoveryTypes: [...FG],
    description: "Local groups, charity, meetups, and neighborhood life.",
    children: [
      n("Neighborhood Groups", "neighborhood-groups", { discoveryTypes: [...FG], description: "Estate associations and area forums." }),
      n("Volunteer & Charity", "volunteer-charity", { discoveryTypes: [...FG, "POST"], description: "NGOs, drives, and giving campaigns." }),
      n("Local News", "local-news", { discoveryTypes: ["POST", "GUIDE"], description: "Community updates and hyperlocal reporting." }),
      n("Meetups", "meetups", { discoveryTypes: [...EP, ...FG], description: "Interest groups and social gatherings." }),
      n("Forums & Discussions", "forums-discussions", { discoveryTypes: ["POST", "GUIDE"], description: "Q&A threads and community boards." }),
      n("Community Events", "community-events", { discoveryTypes: [...EP, ...FG], description: "Town halls, fairs, and local celebrations." }),
    ],
  }),
  n("Religion & Faith", "religion-faith", {
    icon: "church",
    color: "#5C4D7D",
    discoveryTypes: ["GUIDE", "EVENT", "POST", "BUSINESS"],
    description: "Places of worship, faith events, and religious services.",
    children: [
      n("Churches", "churches", { discoveryTypes: ["GUIDE", "EVENT", "BUSINESS"], description: "Christian congregations and ministries." }),
      n("Mosques", "mosques", { discoveryTypes: ["GUIDE", "EVENT", "BUSINESS"], description: "Islamic centres and prayer spaces." }),
      n("Temples", "temples", { discoveryTypes: ["GUIDE", "EVENT", "BUSINESS"], description: "Hindu, Buddhist, and other temple communities." }),
      n("Religious Events", "religious-events", { discoveryTypes: ["EVENT", "POST"], description: "Services, retreats, and holy-day gatherings." }),
      n("Faith-Based Services", "faith-based-services", { discoveryTypes: [...SB, "BUSINESS"], description: "Counselling, schools, and charity arms." }),
      n("Religious Education", "religious-education", { discoveryTypes: [...SB, "GUIDE"], description: "Sunday school, madrasa, and study groups." }),
    ],
  }),
  n("Kids & Family", "kids-family", {
    icon: "baby",
    color: "#FF85A1",
    discoveryTypes: [...PD, ...SB, "GUIDE"],
    description: "Family activities, childcare, and kids products.",
    children: [
      n("Daycare & Preschool", "daycare-preschool", { discoveryTypes: [...SB, "BUSINESS"], description: "Crèches, nurseries, and early learning." }),
      n("Kids Clothing", "kids-clothing", { discoveryTypes: [...PD], description: "Children's fashion and school uniforms." }),
      n("Toys & Games", "toys-games", { discoveryTypes: [...PD], description: "Toy stores and educational play items." }),
      n("Family Activities", "family-activities", { discoveryTypes: ["GUIDE", "EVENT"], description: "Parks, museums, and kid-friendly outings." }),
      n("Parenting Resources", "parenting-resources", { discoveryTypes: ["GUIDE", "POST"], description: "Tips, classes, and support for parents." }),
      n("Kids Parties", "kids-parties", { discoveryTypes: [...SB, "EVENT"], description: "Entertainers, venues, and party planners." }),
    ],
  }),
  n("Arts & Culture", "arts-culture", {
    icon: "theater",
    color: "#9D4EDD",
    discoveryTypes: ["GUIDE", "EVENT", "POST", ...PD],
    description: "Museums, performance, literature, and cultural heritage.",
    children: [
      n("Museums & Galleries", "museums-galleries", { discoveryTypes: ["GUIDE", "EVENT", "BUSINESS"], description: "Exhibitions and art spaces." }),
      n("Theatre & Performance", "theatre-performance", { discoveryTypes: ["EVENT", "GUIDE"], description: "Stage plays, dance, and live arts." }),
      n("Literature", "literature", { discoveryTypes: [...PD, "POST"], description: "Bookshops, authors, and literary events." }),
      n("Cultural Festivals", "cultural-festivals", { discoveryTypes: ["EVENT", "GUIDE"], description: "Heritage celebrations and arts fairs." }),
      n("Heritage Sites", "heritage-sites", { discoveryTypes: ["GUIDE"], description: "Historic landmarks and monuments." }),
      n("Art Supplies", "art-supplies", { discoveryTypes: [...PD], description: "Materials for painters, crafters, and makers." }),
    ],
  }),
  n("Environment", "environment", {
    icon: "leaf",
    color: "#2D6A4F",
    discoveryTypes: [...SB, "GUIDE", "POST"],
    description: "Sustainability, conservation, and eco solutions.",
    children: [
      n("Recycling & Waste", "recycling-waste", { discoveryTypes: [...SB, "GUIDE"], description: "Waste pickup and recycling programs." }),
      n("Green Energy", "green-energy", { discoveryTypes: [...SB, ...PD], description: "Solar, wind, and clean power solutions." }),
      n("Conservation", "conservation", { discoveryTypes: [...SB, "GUIDE"], description: "Wildlife and habitat protection efforts." }),
      n("Environmental Consulting", "environmental-consulting", { discoveryTypes: [...SB], description: "Impact assessments and compliance." }),
      n("Eco Products", "eco-products", { discoveryTypes: [...PD], description: "Sustainable goods and zero-waste items." }),
      n("Climate Action", "climate-action", { discoveryTypes: ["GUIDE", "POST"], description: "Campaigns and community climate initiatives." }),
    ],
  }),
  n("Manufacturing", "manufacturing", {
    icon: "factory",
    color: "#6C757D",
    discoveryTypes: [...PD, ...SB, "BUSINESS"],
    description: "Production, fabrication, and industrial supply.",
    children: [
      n("Food Processing", "food-processing", { discoveryTypes: [...PD, ...SB], description: "Packaged foods and beverage production." }),
      n("Textiles & Garments", "textiles-garments", { discoveryTypes: [...PD, ...SB], description: "Fabric mills and garment factories." }),
      n("Metal & Fabrication", "metal-fabrication", { discoveryTypes: [...SB], description: "Welding, machining, and metalworks." }),
      n("Plastics & Packaging", "plastics-packaging", { discoveryTypes: [...PD, ...SB], description: "Packaging materials and plastic goods." }),
      n("Chemicals", "chemicals-manufacturing", { discoveryTypes: [...PD, ...SB], description: "Industrial chemicals and cleaners." }),
      n("Custom Manufacturing", "custom-manufacturing", { discoveryTypes: [...SB], description: "Bespoke production and OEM services." }),
    ],
  }),
  n("Logistics", "logistics", {
    icon: "package",
    color: "#457B9D",
    discoveryTypes: [...SB],
    description: "Shipping, delivery, warehousing, and fleet ops.",
    children: [
      n("Courier & Delivery", "courier-delivery", { discoveryTypes: [...SB], description: "Same-day and express parcel delivery." }),
      n("Freight & Shipping", "freight-shipping", { discoveryTypes: [...SB], description: "Heavy cargo and interstate haulage." }),
      n("Warehousing", "warehousing", { discoveryTypes: [...SB, ...PR], description: "Storage facilities and inventory handling." }),
      n("Moving Services", "moving-services", { discoveryTypes: [...SB], description: "Household and office relocation." }),
      n("Fleet Management", "fleet-management", { discoveryTypes: [...SB], description: "Vehicle tracking and logistics software." }),
      n("Last-Mile Delivery", "last-mile-delivery", { discoveryTypes: [...SB], description: "Final-leg delivery for e-commerce." }),
    ],
  }),
  n("Business Services", "business-services", {
    icon: "building",
    color: "#343A40",
    discoveryTypes: [...SB, "BUSINESS"],
    description: "B2B support, coworking, and corporate services.",
    children: [
      n("Office Supplies", "office-supplies", { discoveryTypes: [...PD, "BUSINESS"], description: "Stationery, furniture, and office consumables." }),
      n("Coworking Spaces", "coworking-spaces", { discoveryTypes: [...SB, ...PR], description: "Shared desks and meeting rooms." }),
      n("Business Consulting", "business-consulting", { discoveryTypes: [...SB], description: "Growth, ops, and startup advisory." }),
      n("Payroll & HR", "payroll-hr", { discoveryTypes: [...SB], description: "Payroll processing and HR outsourcing." }),
      n("Corporate Training", "corporate-training", { discoveryTypes: [...SB], description: "Workplace skills and leadership programs." }),
      n("B2B Marketplace", "b2b-marketplace", { discoveryTypes: [...PD, "BUSINESS"], description: "Wholesale platforms and trade listings." }),
    ],
  }),
  n("Legal Services", "legal-services", {
    icon: "scale",
    color: "#1D3557",
    discoveryTypes: [...SB],
    description: "Lawyers, notaries, and legal documentation.",
    children: [
      n("Corporate Law", "corporate-law", { discoveryTypes: [...SB], description: "Business contracts and compliance." }),
      n("Family Law", "family-law", { discoveryTypes: [...SB], description: "Divorce, custody, and estate matters." }),
      n("Criminal Law", "criminal-law", { discoveryTypes: [...SB], description: "Defence and prosecution representation." }),
      n("Property Law", "property-law", { discoveryTypes: [...SB, ...PR], description: "Land titles, leases, and conveyancing." }),
      n("Immigration Law", "immigration-law", { discoveryTypes: [...SB], description: "Visas, residency, and relocation legal help." }),
      n("Notary & Documentation", "notary-documentation", { discoveryTypes: [...SB], description: "Affidavits, certifications, and notarisation." }),
    ],
  }),
  n("Medical Services", "medical-services", {
    icon: "stethoscope",
    color: "#E63946",
    discoveryTypes: [...SB, ...PD],
    description: "Clinical care, diagnostics, and medical supplies.",
    children: [
      n("General Practice", "general-practice", { discoveryTypes: [...SB], description: "GP clinics and primary care." }),
      n("Dental", "dental", { discoveryTypes: [...SB], description: "Dentists, orthodontists, and oral surgery." }),
      n("Optometry", "optometry", { discoveryTypes: [...SB, ...PD], description: "Eye exams, glasses, and contact lenses." }),
      n("Laboratory & Diagnostics", "laboratory-diagnostics", { discoveryTypes: [...SB], description: "Blood tests, scans, and lab work." }),
      n("Surgery & Specialists", "surgery-specialists", { discoveryTypes: [...SB], description: "Specialist physicians and surgeons." }),
      n("Home Healthcare", "home-healthcare", { discoveryTypes: [...SB], description: "Nursing and at-home patient care." }),
      n("Medical Equipment", "medical-equipment", { discoveryTypes: [...PD, ...SB], description: "Devices, mobility aids, and clinic gear." }),
    ],
  }),
  n("Repair & Maintenance", "repair-maintenance", {
    icon: "wrench",
    color: "#F77F00",
    discoveryTypes: [...SB],
    description: "Fix-it services for home, devices, and vehicles.",
    children: [
      n("Phone & Device Repair", "phone-device-repair", { discoveryTypes: [...SB], description: "Screen, battery, and board-level fixes." }),
      n("Appliance Repair", "appliance-repair", { discoveryTypes: [...SB], description: "Fridge, washer, and kitchen appliance service." }),
      n("Plumbing", "plumbing", { discoveryTypes: [...SB], description: "Leaks, installs, and pipe maintenance." }),
      n("Electrical", "electrical-repair", { discoveryTypes: [...SB], description: "Wiring, faults, and electrical installs." }),
      n("HVAC & AC", "hvac-ac", { discoveryTypes: [...SB], description: "Air conditioning service and installation." }),
      n("Home Maintenance", "home-maintenance", { discoveryTypes: [...SB], description: "Handyman, painting, and general upkeep." }),
    ],
  }),
  n("Photography & Videography", "photography-videography", {
    icon: "camera",
    color: "#560BAD",
    isPopular: true,
    discoveryTypes: [...SB],
    description: "Photo and video pros for every occasion.",
    keywords: ["photo", "video", "photographer", "videographer"],
    children: [
      n("Wedding Photography", "wedding-photography", { discoveryTypes: [...SB], description: "Full-day wedding and engagement shoots." }),
      n("Portrait Photography", "portrait-photography", { discoveryTypes: [...SB], description: "Headshots, family, and studio portraits." }),
      n("Product Photography", "product-photography", { discoveryTypes: [...SB], description: "Catalog and e-commerce product shots." }),
      n("Event Photography", "event-photography", { discoveryTypes: [...SB], description: "Corporate, party, and live event coverage." }),
      n("Videography", "videography", { discoveryTypes: [...SB], description: "Promo films, documentaries, and event video." }),
      n("Drone & Aerial", "drone-aerial", { discoveryTypes: [...SB], description: "Aerial photo and video for property and events." }),
      n("Photo Editing", "photo-editing", { discoveryTypes: [...SB], description: "Retouching, colour grading, and post-production." }),
    ],
  }),
  n("Music & Audio", "music-audio", {
    icon: "headphones",
    color: "#7B2CBF",
    discoveryTypes: [...SB, ...PD, "EVENT"],
    description: "Studios, performers, instruments, and audio production.",
    children: [
      n("Recording Studios", "recording-studios", { discoveryTypes: [...SB], description: "Professional recording and mixing rooms." }),
      n("Live Performers", "live-performers", { discoveryTypes: [...SB, "EVENT"], description: "Bands, solo artists, and session musicians." }),
      n("DJs", "djs", { discoveryTypes: [...SB, "EVENT"], description: "Club, wedding, and event DJs." }),
      n("Music Lessons", "music-lessons", { discoveryTypes: [...SB], description: "Instrument and vocal coaching." }),
      n("Instrument Sales", "instrument-sales", { discoveryTypes: [...PD], description: "Guitars, keyboards, drums, and gear." }),
      n("Audio Production", "audio-production", { discoveryTypes: [...SB], description: "Mixing, mastering, and sound design." }),
      n("Podcast Services", "podcast-services", { discoveryTypes: [...SB], description: "Podcast recording, editing, and hosting help." }),
    ],
  }),
  n("Marketing & Advertising", "marketing-advertising", {
    icon: "megaphone",
    color: "#FB5607",
    discoveryTypes: [...SB],
    description: "Digital marketing, branding, and ad campaigns.",
    children: [
      n("Digital Marketing", "digital-marketing", { discoveryTypes: [...SB], description: "Paid ads, email, and growth marketing." }),
      n("Social Media Management", "social-media-management", { discoveryTypes: [...SB], description: "Content calendars and community management." }),
      n("SEO & SEM", "seo-sem", { discoveryTypes: [...SB], description: "Search optimisation and paid search." }),
      n("Brand Strategy", "brand-strategy", { discoveryTypes: [...SB], description: "Positioning, identity, and brand guides." }),
      n("Influencer Marketing", "influencer-marketing", { discoveryTypes: [...SB], description: "Creator partnerships and sponsored posts." }),
      n("Outdoor Advertising", "outdoor-advertising", { discoveryTypes: [...SB], description: "Billboards, transit ads, and signage buys." }),
      n("PR & Communications", "pr-communications", { discoveryTypes: [...SB], description: "Media relations and press campaigns." }),
    ],
  }),
  n("Printing & Publishing", "printing-publishing", {
    icon: "printer",
    color: "#03045E",
    discoveryTypes: [...SB, ...PD],
    description: "Print shops, publishers, and branded materials.",
    children: [
      n("Digital Printing", "digital-printing", { discoveryTypes: [...SB, ...PD], description: "Fast-turnaround digital print jobs." }),
      n("Offset Printing", "offset-printing", { discoveryTypes: [...SB], description: "High-volume offset press runs." }),
      n("Signage & Banners", "signage-banners", { discoveryTypes: [...SB, ...PD], description: "Shop signs, roll-ups, and event banners." }),
      n("Book Publishing", "book-publishing", { discoveryTypes: [...SB, ...PD], description: "Authors, editors, and print-on-demand." }),
      n("Packaging Design", "packaging-design", { discoveryTypes: [...SB], description: "Product boxes, labels, and mockups." }),
      n("Business Cards & Stationery", "business-cards-stationery", { discoveryTypes: [...PD, ...SB], description: "Cards, letterheads, and branded stationery." }),
      n("Large Format", "large-format-printing", { discoveryTypes: [...SB], description: "Posters, canvas, and wide-format output." }),
    ],
  }),
];

type SeedClient = {
  query: (sql: string, params?: unknown[]) => Promise<{ rows: Array<{ id: string }> }>;
};

export async function seedCategoryTree(
  client: SeedClient,
  randomUUID: () => string,
): Promise<Map<string, string>> {
  const slugToId = new Map<string, string>();
  await client.query("BEGIN");

  async function upsertNode(
    node: SeedCategoryNode,
    parentId: string | null,
    sortOrder: number,
  ): Promise<void> {
    const discoveryTypes = node.discoveryTypes ?? [];
    const keywords = node.keywords ?? [];
    const { rows } = await client.query(
      `
      INSERT INTO categories (
        id, name, slug, description, icon, color, parent_id,
        discovery_types, keywords, is_active, is_popular, sort_order,
        created_at, updated_at
      ) VALUES (
        $1::uuid, $2, $3, $4, $5, $6, $7::uuid,
        $8::"DiscoveryType"[], $9::text[], true, $10, $11,
        NOW(), NOW()
      )
      ON CONFLICT (slug) DO UPDATE SET
        name = EXCLUDED.name,
        description = EXCLUDED.description,
        icon = EXCLUDED.icon,
        color = EXCLUDED.color,
        parent_id = EXCLUDED.parent_id,
        discovery_types = EXCLUDED.discovery_types,
        keywords = EXCLUDED.keywords,
        is_active = EXCLUDED.is_active,
        is_popular = EXCLUDED.is_popular,
        sort_order = EXCLUDED.sort_order,
        updated_at = NOW()
      RETURNING id
      `,
      [
        randomUUID(),
        node.name,
        node.slug,
        node.description ?? null,
        node.icon ?? null,
        node.color ?? null,
        parentId,
        discoveryTypes,
        keywords,
        node.isPopular ?? false,
        sortOrder,
      ],
    );
    const id = rows[0]!.id;
    slugToId.set(node.slug, id);

    if (node.children) {
      for (let i = 0; i < node.children.length; i++) {
        await upsertNode(node.children[i]!, id, i);
      }
    }
  }

  try {
    for (let i = 0; i < CATEGORY_TREE.length; i++) {
      await upsertNode(CATEGORY_TREE[i]!, null, i);
    }
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  }

  return slugToId;
}
