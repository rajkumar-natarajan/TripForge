import type { ActivityType, GeneratedDay, GeneratedItinerary, GeoPoint } from "./types";
import { addDaysISO, daysBetween, minutesToTime } from "./utils";

// ---------------------------------------------------------------------------
// Offline planner: a deterministic, dependency-free itinerary generator.
// Powers TripForge with zero API keys. When GEMINI_API_KEY is set the API route
// uses Gemini instead and only falls back to this on error.
// ---------------------------------------------------------------------------

export interface PlannerInput {
  destination: string;
  startDate: string;
  endDate: string;
  travelers: number;
  budget: number;
  currency: string;
  interests: string[];
  pace: "chill" | "moderate" | "packed";
  travelStyle: string;
  dietary: string[];
}

interface POI {
  title: string;
  type: ActivityType;
  description: string;
  durationMin: number;
  costPP: number; // per person
  location: string;
  coords: GeoPoint;
  tags: string[];
}

interface CityData {
  coords: GeoPoint;
  currency: string;
  pois: POI[];
}

// A small curated bank of real places for popular destinations. Unknown
// destinations use a believable generic generator (see genericCity).
const CITIES: Record<string, CityData> = {
  tokyo: {
    coords: { lat: 35.6762, lng: 139.6503 },
    currency: "JPY",
    pois: [
      { title: "Senso-ji Temple", type: "attraction", description: "Tokyo's oldest temple in historic Asakusa, framed by the Kaminarimon gate.", durationMin: 90, costPP: 0, location: "Asakusa, Tokyo", coords: { lat: 35.7148, lng: 139.7967 }, tags: ["history", "architecture", "culture"] },
      { title: "teamLab Planets", type: "attraction", description: "Immersive digital art museum you walk through barefoot.", durationMin: 120, costPP: 25, location: "Toyosu, Tokyo", coords: { lat: 35.6494, lng: 139.7898 }, tags: ["art", "photography"] },
      { title: "Tsukiji Outer Market", type: "food", description: "Legendary street-food alleys — fresh sushi, tamagoyaki, and more.", durationMin: 90, costPP: 20, location: "Tsukiji, Tokyo", coords: { lat: 35.6655, lng: 139.7707 }, tags: ["food", "markets"] },
      { title: "Akihabara Electric Town", type: "shopping", description: "Neon paradise of anime, retro games, and gadget shops.", durationMin: 120, costPP: 15, location: "Akihabara, Tokyo", coords: { lat: 35.7022, lng: 139.7745 }, tags: ["anime", "shopping"] },
      { title: "Shibuya Crossing & Sky", type: "attraction", description: "The world's busiest crossing plus a rooftop view from Shibuya Sky.", durationMin: 90, costPP: 18, location: "Shibuya, Tokyo", coords: { lat: 35.6595, lng: 139.7005 }, tags: ["views", "photography"] },
      { title: "Ichiran Ramen", type: "food", description: "Rich tonkotsu ramen in focus-booth seating — a Tokyo rite of passage.", durationMin: 60, costPP: 12, location: "Shibuya, Tokyo", coords: { lat: 35.6614, lng: 139.7006 }, tags: ["food"] },
      { title: "Meiji Shrine", type: "nature", description: "Serene forest shrine dedicated to Emperor Meiji near Harajuku.", durationMin: 75, costPP: 0, location: "Shibuya, Tokyo", coords: { lat: 35.6764, lng: 139.6993 }, tags: ["nature", "history"] },
      { title: "Ghibli Museum", type: "hidden-gem", description: "Whimsical museum celebrating Studio Ghibli (book ahead!).", durationMin: 120, costPP: 10, location: "Mitaka, Tokyo", coords: { lat: 35.6962, lng: 139.5704 }, tags: ["anime", "art"] },
      { title: "Golden Gai", type: "nightlife", description: "Tiny atmospheric bars packed into six narrow lanes in Shinjuku.", durationMin: 120, costPP: 30, location: "Shinjuku, Tokyo", coords: { lat: 35.6938, lng: 139.7048 }, tags: ["nightlife"] },
      { title: "Blue Bottle Kiyosumi", type: "cafe", description: "Flagship specialty coffee roastery in a converted warehouse.", durationMin: 45, costPP: 8, location: "Kiyosumi, Tokyo", coords: { lat: 35.6810, lng: 139.8000 }, tags: ["coffee", "cafes"] },
    ],
  },
  paris: {
    coords: { lat: 48.8566, lng: 2.3522 },
    currency: "EUR",
    pois: [
      { title: "Eiffel Tower", type: "attraction", description: "Iconic iron landmark — book a summit ticket for sunset.", durationMin: 120, costPP: 29, location: "Champ de Mars, Paris", coords: { lat: 48.8584, lng: 2.2945 }, tags: ["views", "architecture"] },
      { title: "Louvre Museum", type: "attraction", description: "The world's most-visited museum, home to the Mona Lisa.", durationMin: 180, costPP: 22, location: "Rue de Rivoli, Paris", coords: { lat: 48.8606, lng: 2.3376 }, tags: ["art", "history", "museums"] },
      { title: "Le Marais Food Walk", type: "food", description: "Falafel, fromageries and patisseries through the historic Marais.", durationMin: 120, costPP: 25, location: "Le Marais, Paris", coords: { lat: 48.8590, lng: 2.3620 }, tags: ["food", "markets"] },
      { title: "Montmartre & Sacré-Cœur", type: "attraction", description: "Hilltop artists' quarter with sweeping city views.", durationMin: 120, costPP: 0, location: "Montmartre, Paris", coords: { lat: 48.8867, lng: 2.3431 }, tags: ["art", "views", "history"] },
      { title: "Musée d'Orsay", type: "attraction", description: "Impressionist masterpieces in a beautiful former railway station.", durationMin: 120, costPP: 16, location: "Rive Gauche, Paris", coords: { lat: 48.8600, lng: 2.3266 }, tags: ["art", "museums"] },
      { title: "Seine River Cruise", type: "attraction", description: "Glide past illuminated monuments after dark.", durationMin: 75, costPP: 17, location: "Port de la Bourdonnais, Paris", coords: { lat: 48.8608, lng: 2.2936 }, tags: ["views", "romance"] },
      { title: "Café de Flore", type: "cafe", description: "Storied Left Bank café once frequented by Sartre and de Beauvoir.", durationMin: 60, costPP: 12, location: "Saint-Germain, Paris", coords: { lat: 48.8542, lng: 2.3327 }, tags: ["coffee", "cafes"] },
      { title: "Canal Saint-Martin", type: "hidden-gem", description: "Leafy canal loved by locals for picnics and indie boutiques.", durationMin: 90, costPP: 5, location: "10th arr., Paris", coords: { lat: 48.8709, lng: 2.3674 }, tags: ["hidden gems", "nature"] },
    ],
  },
  "new york": {
    coords: { lat: 40.7128, lng: -74.006 },
    currency: "USD",
    pois: [
      { title: "Central Park", type: "nature", description: "843 acres of green — rent a bike or row a boat on the lake.", durationMin: 120, costPP: 0, location: "Manhattan, NYC", coords: { lat: 40.7829, lng: -73.9654 }, tags: ["nature", "family"] },
      { title: "The Met", type: "attraction", description: "Encyclopedic art museum on Museum Mile.", durationMin: 150, costPP: 30, location: "1000 5th Ave, NYC", coords: { lat: 40.7794, lng: -73.9632 }, tags: ["art", "museums"] },
      { title: "Top of the Rock", type: "attraction", description: "Best skyline view in the city — includes the Empire State.", durationMin: 75, costPP: 40, location: "Rockefeller Center, NYC", coords: { lat: 40.7593, lng: -73.9794 }, tags: ["views", "photography"] },
      { title: "Chelsea Market & High Line", type: "food", description: "Food hall feast then a stroll on the elevated park.", durationMin: 120, costPP: 25, location: "Chelsea, NYC", coords: { lat: 40.7425, lng: -74.006 }, tags: ["food", "markets"] },
      { title: "Brooklyn Bridge Walk", type: "attraction", description: "Walk from Manhattan to DUMBO for postcard views.", durationMin: 90, costPP: 0, location: "Brooklyn Bridge, NYC", coords: { lat: 40.7061, lng: -73.9969 }, tags: ["views", "photography"] },
      { title: "Broadway Show", type: "nightlife", description: "Catch a world-class musical in the Theater District.", durationMin: 150, costPP: 90, location: "Times Square, NYC", coords: { lat: 40.759, lng: -73.9845 }, tags: ["music", "nightlife"] },
      { title: "Katz's Delicatessen", type: "food", description: "Towering pastrami on rye since 1888.", durationMin: 60, costPP: 28, location: "Lower East Side, NYC", coords: { lat: 40.7223, lng: -73.9874 }, tags: ["food"] },
    ],
  },
  rome: {
    coords: { lat: 41.9028, lng: 12.4964 },
    currency: "EUR",
    pois: [
      { title: "Colosseum", type: "attraction", description: "The mighty amphitheater of ancient Rome — skip-the-line advised.", durationMin: 120, costPP: 18, location: "Piazza del Colosseo, Rome", coords: { lat: 41.8902, lng: 12.4922 }, tags: ["history", "architecture"] },
      { title: "Vatican Museums & Sistine Chapel", type: "attraction", description: "Michelangelo's ceiling and endless galleries.", durationMin: 180, costPP: 24, location: "Vatican City", coords: { lat: 41.9065, lng: 12.4536 }, tags: ["art", "history"] },
      { title: "Trastevere Food Crawl", type: "food", description: "Cacio e pepe, supplì and gelato through cobbled lanes.", durationMin: 120, costPP: 30, location: "Trastevere, Rome", coords: { lat: 41.889, lng: 12.4697 }, tags: ["food"] },
      { title: "Pantheon", type: "attraction", description: "Astonishing 2,000-year-old dome, free to enter.", durationMin: 45, costPP: 0, location: "Piazza della Rotonda, Rome", coords: { lat: 41.8986, lng: 12.4769 }, tags: ["history", "architecture"] },
      { title: "Trevi Fountain", type: "attraction", description: "Toss a coin at the Baroque masterpiece.", durationMin: 30, costPP: 0, location: "Trevi, Rome", coords: { lat: 41.9009, lng: 12.4833 }, tags: ["photography"] },
      { title: "Sant'Eustachio Il Caffè", type: "cafe", description: "Rome's most famous espresso, pulled since 1938.", durationMin: 40, costPP: 6, location: "Sant'Eustachio, Rome", coords: { lat: 41.8981, lng: 12.4747 }, tags: ["coffee"] },
    ],
  },
  barcelona: {
    coords: { lat: 41.3874, lng: 2.1686 },
    currency: "EUR",
    pois: [
      { title: "Sagrada Família", type: "attraction", description: "Gaudí's breathtaking unfinished basilica.", durationMin: 120, costPP: 26, location: "Eixample, Barcelona", coords: { lat: 41.4036, lng: 2.1744 }, tags: ["architecture", "art"] },
      { title: "Park Güell", type: "attraction", description: "Whimsical mosaic park with city and sea views.", durationMin: 120, costPP: 10, location: "Gràcia, Barcelona", coords: { lat: 41.4145, lng: 2.1527 }, tags: ["architecture", "views", "nature"] },
      { title: "La Boqueria Market", type: "food", description: "Riot of colour and tapas just off La Rambla.", durationMin: 90, costPP: 20, location: "La Rambla, Barcelona", coords: { lat: 41.3818, lng: 2.1717 }, tags: ["food", "markets"] },
      { title: "Gothic Quarter Walk", type: "attraction", description: "Medieval alleys, hidden squares and Roman ruins.", durationMin: 90, costPP: 0, location: "Ciutat Vella, Barcelona", coords: { lat: 41.3833, lng: 2.1777 }, tags: ["history", "architecture"] },
      { title: "Barceloneta Beach", type: "nature", description: "City beach for a swim and a seafood paella.", durationMin: 150, costPP: 25, location: "Barceloneta, Barcelona", coords: { lat: 41.3785, lng: 2.1925 }, tags: ["beaches", "food"] },
    ],
  },
  bali: {
    coords: { lat: -8.4095, lng: 115.1889 },
    currency: "IDR",
    pois: [
      { title: "Tegallalang Rice Terraces", type: "nature", description: "Emerald stepped paddies north of Ubud.", durationMin: 90, costPP: 3, location: "Tegallalang, Bali", coords: { lat: -8.4312, lng: 115.2777 }, tags: ["nature", "photography"] },
      { title: "Uluwatu Temple & Kecak", type: "attraction", description: "Clifftop sea temple with a fire-dance at sunset.", durationMin: 150, costPP: 12, location: "Uluwatu, Bali", coords: { lat: -8.8291, lng: 115.0849 }, tags: ["culture", "views"] },
      { title: "Ubud Monkey Forest", type: "nature", description: "Sacred sanctuary with mischievous macaques.", durationMin: 75, costPP: 6, location: "Ubud, Bali", coords: { lat: -8.5188, lng: 115.2582 }, tags: ["nature", "family"] },
      { title: "Warung Babi Guling", type: "food", description: "Balinese suckling pig — the island's signature feast.", durationMin: 60, costPP: 8, location: "Ubud, Bali", coords: { lat: -8.5069, lng: 115.2625 }, tags: ["food"] },
      { title: "Seminyak Beach Club", type: "nightlife", description: "Sunset cocktails with your toes in the sand.", durationMin: 150, costPP: 30, location: "Seminyak, Bali", coords: { lat: -8.6913, lng: 115.1571 }, tags: ["beaches", "nightlife"] },
    ],
  },
};

const CITY_ALIASES: Record<string, string> = {
  nyc: "new york",
  "new york city": "new york",
  manhattan: "new york",
};

function normalizeCity(destination: string): string {
  const key = destination.trim().toLowerCase();
  for (const city of Object.keys(CITIES)) {
    if (key.includes(city)) return city;
  }
  if (CITY_ALIASES[key]) return CITY_ALIASES[key];
  return "";
}

// Generic POI generator for destinations not in the curated bank.
function genericCity(destination: string): CityData {
  const name = destination.trim() || "Your Destination";
  const base: GeoPoint = { lat: 20, lng: 0 };
  const t = (dx: number, dy: number): GeoPoint => ({ lat: base.lat + dx, lng: base.lng + dy });
  const pois: POI[] = [
    { title: `${name} Old Town`, type: "attraction", description: `Wander the historic heart of ${name} on foot.`, durationMin: 120, costPP: 0, location: `Old Town, ${name}`, coords: t(0.01, 0.01), tags: ["history", "architecture"] },
    { title: `${name} Central Market`, type: "food", description: `Sample local specialties and street food at the main market.`, durationMin: 90, costPP: 15, location: `Central Market, ${name}`, coords: t(0.02, -0.01), tags: ["food", "markets"] },
    { title: `${name} National Museum`, type: "attraction", description: `The region's flagship art and history collection.`, durationMin: 120, costPP: 12, location: `Museum District, ${name}`, coords: t(-0.01, 0.02), tags: ["art", "museums", "history"] },
    { title: `${name} Viewpoint`, type: "attraction", description: `The best panorama over ${name} — bring a camera.`, durationMin: 75, costPP: 8, location: `Hilltop, ${name}`, coords: t(0.03, 0.02), tags: ["views", "photography"] },
    { title: `Riverside Park`, type: "nature", description: `Green space perfect for a relaxed stroll or picnic.`, durationMin: 90, costPP: 0, location: `Riverside, ${name}`, coords: t(-0.02, -0.02), tags: ["nature", "family"] },
    { title: `${name} Signature Dinner`, type: "food", description: `A celebrated local restaurant for an unforgettable meal.`, durationMin: 90, costPP: 35, location: `Downtown, ${name}`, coords: t(0.0, 0.03), tags: ["food"] },
    { title: `Specialty Coffee Roaster`, type: "cafe", description: `Third-wave coffee and pastries loved by locals.`, durationMin: 45, costPP: 6, location: `Arts Quarter, ${name}`, coords: t(0.015, -0.015), tags: ["coffee", "cafes"] },
    { title: `Hidden Courtyard Bar`, type: "nightlife", description: `A tucked-away spot for craft cocktails after dark.`, durationMin: 120, costPP: 25, location: `Old Town, ${name}`, coords: t(0.005, 0.005), tags: ["nightlife"] },
    { title: `Artisan Boutiques`, type: "shopping", description: `Independent shops for local design and souvenirs.`, durationMin: 90, costPP: 20, location: `Design District, ${name}`, coords: t(-0.015, 0.01), tags: ["shopping"] },
  ];
  return { coords: base, currency: "USD", pois };
}

const WEATHER = [
  { condition: "Sunny", emoji: "☀️", high: 27, low: 18 },
  { condition: "Partly Cloudy", emoji: "⛅", high: 24, low: 16 },
  { condition: "Clear", emoji: "🌤️", high: 26, low: 17 },
  { condition: "Light Rain", emoji: "🌦️", high: 21, low: 15 },
];

function scorePOI(poi: POI, interests: string[]): number {
  const lower = interests.map((i) => i.toLowerCase());
  let score = 1;
  for (const tag of poi.tags) {
    if (lower.some((i) => tag.includes(i) || i.includes(tag))) score += 3;
  }
  if (poi.type === "food" && lower.includes("food")) score += 2;
  return score;
}

const PACE_ACTIVITIES: Record<PlannerInput["pace"], number> = {
  chill: 3,
  moderate: 4,
  packed: 5,
};

const DAY_THEMES = [
  "Arrival & First Impressions",
  "Icons & Highlights",
  "Culture & Cuisine",
  "Hidden Gems & Local Life",
  "Nature & Views",
  "Markets & Neighborhoods",
  "Relax & Farewell",
];

export function generateItineraryOffline(input: PlannerInput): GeneratedItinerary {
  const cityKey = normalizeCity(input.destination);
  const city = cityKey ? CITIES[cityKey] : genericCity(input.destination);
  const numDays = daysBetween(input.startDate, input.endDate);
  const perDay = PACE_ACTIVITIES[input.pace] ?? 4;

  const ranked = [...city.pois].sort((a, b) => scorePOI(b, input.interests) - scorePOI(a, input.interests));
  // Repeat the pool if there aren't enough POIs for the trip length.
  const pool: POI[] = [];
  let i = 0;
  while (pool.length < numDays * perDay) {
    pool.push(ranked[i % ranked.length]);
    i++;
  }

  const daysList: GeneratedDay[] = [];
  let poolIdx = 0;
  for (let d = 0; d < numDays; d++) {
    const date = addDaysISO(input.startDate, d);
    const dayPois = pool.slice(poolIdx, poolIdx + perDay);
    poolIdx += perDay;

    let clock = "09:00";
    const activities = dayPois.map((poi, idx) => {
      const startTime = clock;
      clock = minutesToTime(clock, poi.durationMin + (idx < dayPois.length - 1 ? 45 : 0)); // + travel buffer
      return {
        title: poi.title,
        type: poi.type,
        description: poi.description,
        startTime,
        durationMin: poi.durationMin,
        cost: Math.round(poi.costPP * input.travelers),
        location: poi.location,
        coords: poi.coords,
      };
    });

    const weather = WEATHER[d % WEATHER.length];
    daysList.push({
      date,
      title: DAY_THEMES[d] ?? `Day ${d + 1} Explorations`,
      summary: `A ${input.pace} day mixing ${dayPois.map((p) => p.type).filter((v, k, a) => a.indexOf(v) === k).slice(0, 3).join(", ")} around ${input.destination}.`,
      weather,
      activities,
    });
  }

  return {
    title: `${numDays} Days in ${titleCase(input.destination)}`,
    destination: titleCase(input.destination),
    destinationCoords: city.coords,
    currency: input.currency || city.currency || "USD",
    daysList,
    packingList: generatePackingList(input),
    source: "offline",
  };
}

export function generatePackingList(input: PlannerInput): Array<{ label: string; category: string }> {
  const items: Array<{ label: string; category: string }> = [
    { label: "Passport / ID", category: "Essentials" },
    { label: "Phone + charger", category: "Essentials" },
    { label: "Travel adapter", category: "Essentials" },
    { label: "Credit/debit cards + some cash", category: "Essentials" },
    { label: "Comfortable walking shoes", category: "Clothing" },
    { label: "Reusable water bottle", category: "Essentials" },
    { label: "Day backpack", category: "Gear" },
    { label: "Sunscreen + sunglasses", category: "Health" },
    { label: "Basic first-aid + medications", category: "Health" },
  ];
  const lower = input.interests.map((i) => i.toLowerCase());
  if (lower.includes("hiking") || lower.includes("nature")) {
    items.push({ label: "Hiking shoes", category: "Gear" }, { label: "Rain jacket", category: "Clothing" });
  }
  if (lower.includes("beaches")) {
    items.push({ label: "Swimwear", category: "Clothing" }, { label: "Beach towel", category: "Gear" });
  }
  if (lower.includes("photography")) {
    items.push({ label: "Camera + spare batteries", category: "Gear" });
  }
  if (input.travelStyle === "luxury") {
    items.push({ label: "Smart outfit for fine dining", category: "Clothing" });
  }
  return items;
}

function titleCase(s: string): string {
  return s
    .trim()
    .split(/\s+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}
