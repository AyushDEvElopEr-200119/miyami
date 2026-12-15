// Sample content for the BooyahGo UI. Replace with real inventory/API data later.

export const ROOM_PHOTOS = ["1618773928121-c32242e63f39", "1631049307264-da0ec9d70304", "1578683010236-d716f9a3f461"];

export const img = (id: string, w = 1200) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=75`;

export type Hotel = {
  slug: string;
  name: string;
  city: string;
  state: string;
  neighborhood: string;
  stars: number;
  rating: number;
  reviews: number;
  price: number; // nightly base rate, USD
  originalPrice?: number;
  taxesAndFees: number; // per night, USD
  images: string[];
  amenities: string[];
  tags: string[];
  freeCancellation: boolean;
  payLater: boolean;
  distance: string;
  description: string;
};

export type Activity = {
  slug: string;
  title: string;
  city: string;
  state: string;
  category: string;
  duration: string;
  rating: number;
  reviews: number;
  price: number; // per adult, USD
  originalPrice?: number;
  images: string[];
  highlights: string[];
  includes: string[];
  freeCancellation: boolean;
  skipTheLine?: boolean;
  bestseller?: boolean;
  description: string;
  meetingPoint: string;
};

const ROOM_A = "1618773928121-c32242e63f39";
const ROOM_B = "1611892440504-42a792e24d32";
const ROOM_C = "1590490360182-c33d57733427";
const POOL = "1571896349842-33c89424de2d";
const LOBBY = "1542314831-068cd1dbfeeb";

export const hotels: Hotel[] = [
  {
    slug: "the-hudson-grand-new-york",
    name: "The Hudson Grand",
    city: "New York",
    state: "NY",
    neighborhood: "Midtown Manhattan",
    stars: 4,
    rating: 9.1,
    reviews: 2841,
    price: 289,
    originalPrice: 349,
    taxesAndFees: 52,
    images: [img("1551882547-ff40c63fe5fa"), img(ROOM_A), img(LOBBY), img(ROOM_B)],
    amenities: ["Free Wi-Fi", "Fitness center", "Rooftop bar", "Room service", "Pet friendly"],
    tags: ["Great location", "Couples"],
    freeCancellation: true,
    payLater: true,
    distance: "0.3 mi from Times Square",
    description:
      "A polished Midtown stay steps from Broadway theaters, Rockefeller Center and Central Park, with a rooftop bar overlooking the skyline.",
  },
  {
    slug: "ocean-drive-palms-miami",
    name: "Ocean Drive Palms Resort",
    city: "Miami Beach",
    state: "FL",
    neighborhood: "South Beach",
    stars: 5,
    rating: 9.4,
    reviews: 1932,
    price: 412,
    originalPrice: 489,
    taxesAndFees: 78,
    images: [img("1514214246283-d427a95c5d2f"), img(ROOM_C), img(POOL), img("1589083130544-0d6a2926e519")],
    amenities: ["Beachfront", "Outdoor pool", "Spa", "Free Wi-Fi", "Valet parking"],
    tags: ["Beachfront", "Luxury"],
    freeCancellation: true,
    payLater: false,
    distance: "On the beach",
    description:
      "Art Deco glamour meets oceanfront luxury. Wake up to Atlantic views, lounge at the infinity pool and stroll to Lincoln Road.",
  },
  {
    slug: "golden-gate-lodge-san-francisco",
    name: "Golden Gate Lodge",
    city: "San Francisco",
    state: "CA",
    neighborhood: "Fisherman's Wharf",
    stars: 4,
    rating: 8.8,
    reviews: 1407,
    price: 239,
    taxesAndFees: 44,
    images: [img("1564501049412-61c2a3083791"), img(ROOM_B), img(LOBBY), img(ROOM_C)],
    amenities: ["Free Wi-Fi", "Free breakfast", "EV charging", "Fitness center"],
    tags: ["Free breakfast", "Families"],
    freeCancellation: true,
    payLater: true,
    distance: "0.5 mi from Pier 39",
    description:
      "Bay views, cable cars at the door and a hearty free breakfast. The perfect base for exploring the Wharf, Alcatraz and North Beach.",
  },
  {
    slug: "desert-rose-las-vegas",
    name: "Desert Rose Casino & Spa",
    city: "Las Vegas",
    state: "NV",
    neighborhood: "The Strip",
    stars: 5,
    rating: 8.9,
    reviews: 5210,
    price: 189,
    originalPrice: 259,
    taxesAndFees: 39,
    images: [img("1520250497591-112f2f40a3f4"), img(ROOM_A), img(POOL), img(ROOM_C)],
    amenities: ["Casino", "Pool", "Spa", "Free Wi-Fi", "Self parking"],
    tags: ["Deal", "Nightlife"],
    freeCancellation: false,
    payLater: true,
    distance: "Center Strip",
    description:
      "A resort-style escape on the Strip with a sprawling pool deck, award-winning spa and headline shows every night.",
  },
  {
    slug: "lakeshore-hotel-chicago",
    name: "Lakeshore Boutique Hotel",
    city: "Chicago",
    state: "IL",
    neighborhood: "Magnificent Mile",
    stars: 4,
    rating: 9.0,
    reviews: 988,
    price: 219,
    taxesAndFees: 41,
    images: [img("1549294413-26f195200c16"), img(ROOM_C), img(LOBBY), img(ROOM_B)],
    amenities: ["Free Wi-Fi", "Restaurant", "Fitness center", "Pet friendly"],
    tags: ["Boutique", "Business"],
    freeCancellation: true,
    payLater: true,
    distance: "0.2 mi from Michigan Ave",
    description:
      "Design-forward rooms with lake views, a chef-driven restaurant and walkable access to the Riverwalk and Millennium Park.",
  },
  {
    slug: "aloha-shores-honolulu",
    name: "Aloha Shores Waikiki",
    city: "Honolulu",
    state: "HI",
    neighborhood: "Waikiki",
    stars: 4,
    rating: 9.2,
    reviews: 1675,
    price: 329,
    originalPrice: 379,
    taxesAndFees: 68,
    images: [img("1571896349842-33c89424de2d"), img(ROOM_B), img("1507525428034-b723cf961d3e"), img(ROOM_A)],
    amenities: ["Beach access", "Outdoor pool", "Free Wi-Fi", "Kids club"],
    tags: ["Families", "Beach"],
    freeCancellation: true,
    payLater: false,
    distance: "1 block from Waikiki Beach",
    description:
      "Island breezes, lanai views of Diamond Head and a lagoon-style pool. Surf lessons and luau nights just outside the door.",
  },
];

export const activities: Activity[] = [
  {
    slug: "grand-canyon-helicopter-tour",
    title: "Grand Canyon Helicopter Tour with Champagne Picnic",
    city: "Las Vegas",
    state: "NV",
    category: "Tours",
    duration: "4 hours",
    rating: 4.9,
    reviews: 3120,
    price: 499,
    originalPrice: 579,
    images: [img("1474044159687-1ee9f3a51722"), img("1500530855697-b586d89ba3ee"), img("1469474968028-56623f02e42e")],
    highlights: ["Fly over the Hoover Dam & Lake Mead", "Land 3,500 ft below the canyon rim", "Champagne picnic at the bottom"],
    includes: ["Hotel pickup on the Strip", "Pilot narration", "Champagne & snacks", "All fees and taxes"],
    freeCancellation: true,
    bestseller: true,
    description:
      "Soar from Las Vegas to the Grand Canyon West Rim on a private-feeling helicopter tour, then touch down inside the canyon for a toast.",
    meetingPoint: "Pickup from most Las Vegas Strip hotels",
  },
  {
    slug: "statue-of-liberty-ellis-island",
    title: "Statue of Liberty & Ellis Island Guided Tour",
    city: "New York",
    state: "NY",
    category: "Attractions",
    duration: "3.5 hours",
    rating: 4.7,
    reviews: 8411,
    price: 69,
    images: [img("1496442226666-8d4d0e62e6e9"), img("1514565131-fce0801e5785"), img("1534430480872-3498386e7856")],
    highlights: ["Priority ferry boarding", "Pedestal access", "Immigration museum"],
    includes: ["Ferry tickets", "Expert guide", "Audio headset"],
    freeCancellation: true,
    skipTheLine: true,
    bestseller: true,
    description:
      "Skip the long ferry lines and explore two icons of American history with a licensed guide who brings the stories to life.",
    meetingPoint: "Battery Park, near Castle Clinton",
  },
  {
    slug: "napa-valley-wine-tour",
    title: "Napa & Sonoma Wine Country Day Trip",
    city: "San Francisco",
    state: "CA",
    category: "Food & Drink",
    duration: "9 hours",
    rating: 4.8,
    reviews: 2265,
    price: 145,
    originalPrice: 169,
    images: [img("1506377247377-2a5b3b417ebb"), img("1474722883778-792e7990302f"), img("1501594907352-04cda38ebc29")],
    highlights: ["3 family-owned wineries", "Stop in Sonoma Plaza", "Golden Gate photo stop"],
    includes: ["Round-trip transport", "Tasting fees", "Gourmet picnic lunch"],
    freeCancellation: true,
    description:
      "Escape the city for a day among the vines. Taste award-winning Cabernets and Chardonnays at boutique wineries with a local guide.",
    meetingPoint: "Union Square, San Francisco",
  },
  {
    slug: "sedona-red-rock-jeep-tour",
    title: "Sedona Red Rock Off-Road Jeep Adventure",
    city: "Sedona",
    state: "AZ",
    category: "Outdoors",
    duration: "2 hours",
    rating: 4.9,
    reviews: 4580,
    price: 119,
    images: [img("1500530855697-b586d89ba3ee"), img("1503220317375-aaad61436b1b"), img("1474044159687-1ee9f3a51722")],
    highlights: ["Ride rugged trails through red rock country", "Photo stops at Cathedral Rock views", "Expert guide shares local lore"],
    includes: ["Open-air Jeep ride", "Bottled water", "Forest pass"],
    freeCancellation: true,
    description:
      "Bounce along legendary backcountry trails in an open-air Jeep and soak up the towering crimson buttes Sedona is famous for.",
    meetingPoint: "Uptown Sedona, 270 N State Route 89A",
  },
  {
    slug: "chicago-architecture-river-cruise",
    title: "Chicago Architecture River Cruise",
    city: "Chicago",
    state: "IL",
    category: "Tours",
    duration: "75 minutes",
    rating: 4.9,
    reviews: 11240,
    price: 54,
    images: [img("1494522855154-9297ac14b55f"), img("1477959858617-67f85cf4f1df"), img("1514565131-fce0801e5785")],
    highlights: ["50+ landmark buildings", "Live expert narration", "Full bar on board"],
    includes: ["Cruise ticket", "Docent guide"],
    freeCancellation: true,
    bestseller: true,
    description:
      "See the Windy City's skyline from the water on the tour locals recommend most, narrated by a certified architecture docent.",
    meetingPoint: "Michigan Ave Bridge, Riverwalk level",
  },
  {
    slug: "molokini-snorkel-maui",
    title: "Molokini Crater Snorkel & Turtle Town Cruise",
    city: "Maui",
    state: "HI",
    category: "Water Sports",
    duration: "5 hours",
    rating: 4.8,
    reviews: 3906,
    price: 159,
    originalPrice: 189,
    images: [img("1544551763-46a013bb70d5"), img("1507525428034-b723cf961d3e"), img("1559599238-308793637427")],
    highlights: ["Snorkel two top reefs", "Swim with green sea turtles", "Breakfast & BBQ lunch"],
    includes: ["Snorkel gear", "Meals", "Reef-safe sunscreen"],
    freeCancellation: true,
    description:
      "Cruise to the crystal-clear waters of Molokini Crater and Turtle Town for some of the best snorkeling in Hawaii.",
    meetingPoint: "Ma'alaea Harbor, Slip 62",
  },
];

activities.push({
  slug: "south-beach-sunset-catamaran",
  title: "South Beach Sunset Catamaran Cruise",
  city: "Miami Beach",
  state: "FL",
  category: "Water Sports",
  duration: "2 hours",
  rating: 4.9,
  reviews: 2734,
  price: 79,
  originalPrice: 95,
  images: [img("1473116763249-2faaef81ccda"), img("1535498730771-e735b998cd64"), img("1504681869696-d977211a5f4c")],
  highlights: ["Golden-hour sail past the Miami skyline", "Views of Star Island celebrity mansions", "Swim stop in turquoise Biscayne Bay"],
  includes: ["Open bar (21+) & mocktails", "Snorkel gear", "Live DJ"],
  freeCancellation: true,
  bestseller: true,
  description:
    "Sail out of Miami Beach Marina as the sun sinks over Biscayne Bay — cold drinks, a swim stop and the skyline lighting up pink and gold.",
  meetingPoint: "Miami Beach Marina, 300 Alton Rd",
});

export const destinations = [
  { name: "New York", state: "NY", image: img("1496442226666-8d4d0e62e6e9", 800), stays: 1240, things: 860 },
  { name: "Miami", state: "FL", image: img("1533106497176-45ae19e68ba2", 800), stays: 920, things: 410 },
  { name: "San Francisco", state: "CA", image: img("1501594907352-04cda38ebc29", 800), stays: 640, things: 520 },
  { name: "Las Vegas", state: "NV", image: img("1605833556294-ea5c7a74f57d", 800), stays: 510, things: 690 },
  { name: "Honolulu", state: "HI", image: img("1507525428034-b723cf961d3e", 800), stays: 380, things: 340 },
  { name: "Chicago", state: "IL", image: img("1494522855154-9297ac14b55f", 800), stays: 470, things: 300 },
];

export const activityCategories = [
  "Tours",
  "Attractions",
  "Outdoors",
  "Food & Drink",
  "Water Sports",
  "Shows",
];

export const usd = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);

export const ratingLabel = (r: number) =>
  r >= 9 ? "Exceptional" : r >= 8.5 ? "Excellent" : r >= 8 ? "Very good" : "Good";

/** Resort-style stays: properties with a spa or a kids club. */
export const isResort = (h: Hotel) => h.amenities.some((a) => a === "Spa" || a === "Kids club");

export const getHotel = (slug: string) => hotels.find((h) => h.slug === slug);
export const getActivity = (slug: string) => activities.find((a) => a.slug === slug);

export const US_STATES = ["AL","AK","AZ","AR","CA","CO","CT","DE","DC","FL","GA","HI","ID","IL","IN","IA","KS","KY","LA","ME","MD","MA","MI","MN","MS","MO","MT","NE","NV","NH","NJ","NM","NY","NC","ND","OH","OK","OR","PA","RI","SC","SD","TN","TX","UT","VT","VA","WA","WV","WI","WY"];

/* ---------------- Trip-planning catalogue ----------------
 * Free local highlights the AI planner can add between bookable experiences.
 * No prices here: cost estimates only ever use bookable hotel and activity rates.
 */

export type Interest = "Culture" | "Adventure" | "Relaxation" | "Food" | "Shopping" | "Nightlife";
export const INTERESTS: Interest[] = ["Culture", "Adventure", "Relaxation", "Food", "Shopping", "Nightlife"];

/** Maps an activity category to the interest it serves. */
export const categoryInterest: Record<string, Interest> = {
  Tours: "Culture",
  Attractions: "Culture",
  Outdoors: "Adventure",
  "Water Sports": "Adventure",
  "Food & Drink": "Food",
  Shows: "Nightlife",
};

export type Highlight = { title: string; area: string; interest: Interest; note: string };

export const highlights: Record<string, Highlight[]> = {
  "New York": [
    { title: "Morning walk in Central Park", area: "Midtown", interest: "Relaxation", note: "Bethesda Terrace, Bow Bridge and the Mall" },
    { title: "The Metropolitan Museum of Art", area: "Upper East Side", interest: "Culture", note: "Allow 3 hours; tickets on site" },
    { title: "Chelsea Market food crawl", area: "Chelsea", interest: "Food", note: "Tacos, lobster rolls and doughnuts" },
    { title: "Brooklyn Bridge at sunset", area: "Brooklyn", interest: "Culture", note: "Walk from Manhattan to DUMBO" },
    { title: "Broadway in Times Square", area: "Midtown", interest: "Nightlife", note: "Neon, street performers, late-night slices" },
    { title: "Fifth Avenue shopping", area: "Midtown", interest: "Shopping", note: "Flagship stores from 49th to 59th St" },
  ],
  "Miami Beach": [
    { title: "Sunrise on Lummus Park beach", area: "South Beach", interest: "Relaxation", note: "Quietest hour on the sand" },
    { title: "Art Deco Historic District walk", area: "South Beach", interest: "Culture", note: "Pastel facades along Ocean Drive" },
    { title: "Wynwood Walls street art", area: "Wynwood", interest: "Culture", note: "Murals, galleries and coffee" },
    { title: "Cafecito on Calle Ocho", area: "Little Havana", interest: "Food", note: "Cuban coffee and croquetas" },
    { title: "Lincoln Road shopping", area: "South Beach", interest: "Shopping", note: "Pedestrian mall with shops and cafés" },
    { title: "Rooftop evening in Brickell", area: "Brickell", interest: "Nightlife", note: "Skyline views over Biscayne Bay" },
  ],
  "San Francisco": [
    { title: "Walk the Golden Gate Bridge", area: "Presidio", interest: "Adventure", note: "Start at the Welcome Center" },
    { title: "Ferry Building Marketplace", area: "Embarcadero", interest: "Food", note: "Oysters, sourdough and local cheese" },
    { title: "Pier 39 and the sea lions", area: "Fisherman's Wharf", interest: "Culture", note: "Views of Alcatraz" },
    { title: "Mission murals and tacos", area: "Mission", interest: "Food", note: "Balmy Alley and Valencia St" },
    { title: "Union Square shopping", area: "Union Square", interest: "Shopping", note: "Department stores and boutiques" },
    { title: "Twin Peaks at sunset", area: "Twin Peaks", interest: "Relaxation", note: "360° city view" },
  ],
  "Las Vegas": [
    { title: "Pool day on the Strip", area: "The Strip", interest: "Relaxation", note: "Cabanas at most resorts" },
    { title: "Bellagio fountains show", area: "The Strip", interest: "Nightlife", note: "Every 15 minutes after dark" },
    { title: "Fremont Street Experience", area: "Downtown", interest: "Nightlife", note: "LED canopy and live music" },
    { title: "Red Rock Canyon scenic drive", area: "Red Rock", interest: "Adventure", note: "13-mile loop, timed entry" },
    { title: "The Forum Shops", area: "The Strip", interest: "Shopping", note: "Inside Caesars Palace" },
    { title: "The Neon Museum", area: "Downtown", interest: "Culture", note: "Vintage casino signs" },
  ],
  Chicago: [
    { title: "Millennium Park and Cloud Gate", area: "The Loop", interest: "Culture", note: "Free, best early morning" },
    { title: "Art Institute of Chicago", area: "The Loop", interest: "Culture", note: "Impressionist collection" },
    { title: "Deep-dish pizza lunch", area: "River North", interest: "Food", note: "Plan 45 minutes to bake" },
    { title: "Bike the Lakefront Trail", area: "Lakefront", interest: "Adventure", note: "18 miles along Lake Michigan" },
    { title: "Magnificent Mile", area: "Streeterville", interest: "Shopping", note: "Michigan Avenue shopping" },
    { title: "Live jazz club night", area: "River North", interest: "Nightlife", note: "Sets start around 8 PM" },
  ],
  Honolulu: [
    { title: "Morning swim at Waikiki Beach", area: "Waikiki", interest: "Relaxation", note: "Calm water before 10 AM" },
    { title: "Diamond Head summit hike", area: "Diamond Head", interest: "Adventure", note: "Reserve entry; 1.6 mi round trip" },
    { title: "Pearl Harbor National Memorial", area: "Pearl Harbor", interest: "Culture", note: "Free timed tickets" },
    { title: "Poke tasting in Kakaʻako", area: "Kakaʻako", interest: "Food", note: "Plus the street murals" },
    { title: "Ala Moana Center", area: "Ala Moana", interest: "Shopping", note: "Open-air mall" },
    { title: "Sunset on the Waikiki strip", area: "Waikiki", interest: "Nightlife", note: "Hula and live music at dusk" },
  ],
};
