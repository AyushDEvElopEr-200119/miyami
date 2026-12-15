// Sample cars and cruises for the BooyahGo UI. Replace with real inventory/API data later.
// Prices are worked out here so the listing pages and checkout always agree.

import { img } from "@/lib/data";

/* ================= Cars ================= */

export const CAR_TYPES = ["Small", "SUV", "Electric", "Sports", "Luxury"] as const;
export type CarType = (typeof CAR_TYPES)[number];

export type Car = {
  slug: string;
  name: string; // always shown with "or similar"
  group: string;
  type: CarType;
  seats: number;
  bags: number;
  doors: number;
  range: string; // fuel economy, or range for electric cars
  price: number; // per day, USD
  originalPrice?: number;
  image: string;
  features: string[];
  freeCancellation: boolean;
};

export const cars: Car[] = [
  { slug: "economy-hatchback", name: "Fiat 500", group: "Economy", type: "Small", seats: 4, bags: 1, doors: 2, range: "33 mpg", price: 34, originalPrice: 41, image: img("1549317661-bd32c8ce0db2", 900), features: ["Unlimited miles", "Bluetooth", "Easy to park"], freeCancellation: true },
  { slug: "compact-hatchback", name: "Volkswagen Polo", group: "Compact", type: "Small", seats: 5, bags: 2, doors: 4, range: "36 mpg", price: 39, image: img("1541899481282-d53bffe3c35d", 900), features: ["Unlimited miles", "Bluetooth", "Backup camera"], freeCancellation: true },
  { slug: "midsize-suv", name: "Honda CR-V", group: "Midsize SUV", type: "SUV", seats: 5, bags: 3, doors: 4, range: "30 mpg", price: 58, originalPrice: 69, image: img("1519641471654-76ce0107ad1b", 900), features: ["Unlimited miles", "Apple CarPlay", "Backup camera"], freeCancellation: true },
  { slug: "full-size-suv", name: "Ford Expedition", group: "Full-size SUV", type: "SUV", seats: 8, bags: 5, doors: 4, range: "19 mpg", price: 96, image: img("1533473359331-0135ef1b58bf", 900), features: ["Unlimited miles", "Three rows", "Apple CarPlay"], freeCancellation: true },
  { slug: "electric-sedan", name: "Tesla Model 3", group: "Electric sedan", type: "Electric", seats: 5, bags: 2, doors: 4, range: "270 mi range", price: 72, originalPrice: 84, image: img("1560958089-b8a1929cea89", 900), features: ["Unlimited miles", "Navigation", "Fast charging"], freeCancellation: true },
  { slug: "muscle-coupe", name: "Chevrolet Camaro", group: "Sports coupe", type: "Sports", seats: 4, bags: 2, doors: 2, range: "22 mpg", price: 89, image: img("1552519507-da3b142c6e3d", 900), features: ["200 miles a day", "Apple CarPlay", "Premium audio"], freeCancellation: false },
  { slug: "premium-coupe", name: "BMW 4 Series", group: "Premium coupe", type: "Luxury", seats: 4, bags: 2, doors: 2, range: "28 mpg", price: 118, image: img("1502877338535-766e1452684a", 900), features: ["Unlimited miles", "Leather seats", "Navigation"], freeCancellation: true },
  { slug: "luxury-sedan", name: "Porsche Panamera", group: "Luxury sedan", type: "Luxury", seats: 4, bags: 3, doors: 4, range: "21 mpg", price: 249, image: img("1503376780353-7e6692767b70", 900), features: ["150 miles a day", "Leather seats", "Premium audio"], freeCancellation: false },
];

export const CAR_LOCATIONS = [
  "Miami Airport (MIA)",
  "Fort Lauderdale Airport (FLL)",
  "New York JFK Airport (JFK)",
  "Chicago O'Hare Airport (ORD)",
  "Las Vegas Airport (LAS)",
  "San Francisco Airport (SFO)",
  "Honolulu Airport (HNL)",
];

export const CAR_TIMES = ["8:00 AM", "10:00 AM", "12:00 PM", "2:00 PM", "4:00 PM", "6:00 PM", "8:00 PM"];

export const CAR_EXTRAS = [
  { id: "protection", label: "Full protection", perDay: 19 },
  { id: "seat", label: "Child seat", perDay: 9 },
  { id: "driver", label: "Extra driver", perDay: 12 },
  { id: "young", label: "Driver under 25", perDay: 25 },
] as const;

/** Rental + extras, then 18% taxes and airport fees. */
export function carPrice(car: Car, days: number, extras: string[]) {
  const extraPerDay = CAR_EXTRAS.filter((e) => extras.includes(e.id)).reduce((s, e) => s + e.perDay, 0);
  const perDay = car.price + extraPerDay;
  const base = perDay * days;
  const fees = Math.round(base * 0.18);
  return { perDay, base, fees, total: base + fees };
}

export const getCar = (slug: string) => cars.find((c) => c.slug === slug);

/* ================= Cruises ================= */

export type Cruise = {
  slug: string;
  name: string;
  ship: string;
  region: string;
  port: string; // where it leaves from and returns to
  nights: number;
  weekday: number; // departure day, 0 = Sunday
  months?: number[]; // sailing months (1-12); all year when left out
  stops: string[]; // one entry per day, first and last included
  rating: number;
  reviews: number;
  price: number; // per person, inside cabin, two sharing, USD
  originalPrice?: number;
  portTaxes: number; // per person, USD
  image: string;
  includes: string[];
  freeCancellation: boolean;
  description: string;
};

const INCLUDES = ["All main meals", "Pools & shows", "Kids club"];

export const cruises: Cruise[] = [
  {
    slug: "bahamas-long-weekend", name: "Bahamas Long Weekend", ship: "Coral Breeze", region: "Bahamas", port: "Miami, FL", nights: 3, weekday: 5,
    stops: ["Miami, FL · sail away 4:00 PM", "Nassau, Bahamas", "Day at sea", "Miami, FL · back by 7:00 AM"],
    rating: 8.8, reviews: 1240, price: 249, originalPrice: 299, portTaxes: 112, image: img("1548574505-5e239809ee19", 900), includes: INCLUDES, freeCancellation: true,
    description: "Leave Friday, be back for Monday. A full day in Nassau and a lazy day by the pool.",
  },
  {
    slug: "western-caribbean", name: "Western Caribbean Escape", ship: "Ocean Serenade", region: "Caribbean", port: "Miami, FL", nights: 7, weekday: 0,
    stops: ["Miami, FL · sail away 4:30 PM", "Day at sea", "Ocho Rios, Jamaica", "George Town, Grand Cayman", "Cozumel, Mexico", "Day at sea", "Day at sea", "Miami, FL · back by 7:00 AM"],
    rating: 9.1, reviews: 2086, price: 649, originalPrice: 779, portTaxes: 148, image: img("1599640842225-85d111c60e6b", 900), includes: INCLUDES, freeCancellation: true,
    description: "Waterfalls in Jamaica, stingrays in Grand Cayman and reef snorkeling in Cozumel.",
  },
  {
    slug: "eastern-caribbean", name: "Eastern Caribbean Islands", ship: "Coral Breeze II", region: "Caribbean", port: "Fort Lauderdale, FL", nights: 7, weekday: 6,
    stops: ["Fort Lauderdale, FL · sail away 4:00 PM", "Day at sea", "Day at sea", "San Juan, Puerto Rico", "Charlotte Amalie, St. Thomas", "Day at sea", "Day at sea", "Fort Lauderdale, FL · back by 7:00 AM"],
    rating: 9.0, reviews: 1532, price: 689, portTaxes: 156, image: img("1580541631950-7282082b53ce", 900), includes: INCLUDES, freeCancellation: true,
    description: "Old San Juan's blue cobblestones, St. Thomas beaches and plenty of time on deck.",
  },
  {
    slug: "mexican-riviera", name: "Mexican Riviera Sunsets", ship: "Pacific Lantern", region: "Mexico", port: "Los Angeles, CA", nights: 5, weekday: 1,
    stops: ["Los Angeles, CA · sail away 4:00 PM", "Day at sea", "Cabo San Lucas, Mexico", "Day at sea", "Ensenada, Mexico", "Los Angeles, CA · back by 8:00 AM"],
    rating: 8.6, reviews: 874, price: 429, originalPrice: 489, portTaxes: 124, image: img("1559599746-8823b38544c6", 900), includes: INCLUDES, freeCancellation: false,
    description: "The arch at Cabo, street tacos in Ensenada and a sunset from the top deck every night.",
  },
  {
    slug: "hawaii-islands", name: "Four Islands of Hawaii", ship: "Aloha Star", region: "Hawaii", port: "Honolulu, HI", nights: 7, weekday: 6,
    stops: ["Honolulu, Oahu · sail away 7:00 PM", "Kahului, Maui", "Kahului, Maui · overnight", "Hilo, Big Island", "Kona, Big Island", "Nawiliwili, Kauai", "Nawiliwili, Kauai · Napali Coast", "Honolulu, Oahu · back by 7:00 AM"],
    rating: 9.3, reviews: 968, price: 1399, portTaxes: 214, image: img("1505852679233-d9fd70aff56d", 900), includes: INCLUDES, freeCancellation: true,
    description: "A port every day and two overnight stays, so you see the islands without packing twice.",
  },
  {
    slug: "alaska-inside-passage", name: "Alaska Inside Passage", ship: "Northern Lantern", region: "Alaska", port: "Seattle, WA", nights: 7, weekday: 0, months: [5, 6, 7, 8, 9],
    stops: ["Seattle, WA · sail away 4:00 PM", "Day at sea", "Juneau, Alaska", "Skagway, Alaska", "Glacier viewing", "Ketchikan, Alaska", "Victoria, Canada", "Seattle, WA · back by 7:00 AM"],
    rating: 9.4, reviews: 1417, price: 899, portTaxes: 232, image: img("1464822759023-fed622ff2c3b", 900), includes: INCLUDES, freeCancellation: true,
    description: "Glaciers, whales and gold-rush towns. Sails May to September.",
  },
];

export const CABINS = [
  { id: "inside", label: "Inside", mult: 1 },
  { id: "ocean", label: "Ocean view", mult: 1.25 },
  { id: "balcony", label: "Balcony", mult: 1.6 },
  { id: "suite", label: "Suite", mult: 2.6 },
] as const;

/** Cabins are sold for two, so a solo traveler pays two fares but one set of port taxes. */
export function cruisePrice(cruise: Cruise, cabinId: string, guests: number) {
  const cabin = CABINS.find((c) => c.id === cabinId) ?? CABINS[0];
  const perPerson = Math.round(cruise.price * cabin.mult);
  const fares = Math.max(2, guests);
  const base = perPerson * fares;
  const fees = cruise.portTaxes * guests;
  return { cabin, perPerson, fares, base, fees, total: base + fees };
}

export const getCruise = (slug: string) => cruises.find((c) => c.slug === slug);
