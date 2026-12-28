/* ==========================================================================
   SAHYADRI Global Travel Intelligence Engine
   What it does: computes Haversine distances, 7 transport mode estimates,
     multi-currency formatting, and sample trip budgets with savings tips.
   How to use: import GLOBAL_HUBS, CURRENCIES, TIERS, formatMoney,
     evaluateTransportModes, or computeRouteBudget in Planner/Globe/VisitorInfo.
   How to change: edit hubs, FX rates, or daily INR costs directly below.
   ========================================================================== */

// Preset cities shown on the 3D Globe & departure selector.
// costIndex scales daily stay/food/activity estimates (1.0 = baseline).
export const GLOBAL_HUBS = [
  { id: "hub_sangamner", name: "Sangamner, India", shortName: "Sangamner", country: "India", currency: "INR", lat: 19.5678, lng: 74.2115, isCoastal: false, costIndex: 0.72, tag: "Maharashtra Heritage Origin" },
  { id: "hub_mumbai", name: "Mumbai, India", shortName: "Mumbai", country: "India", currency: "INR", lat: 19.076, lng: 72.8777, isCoastal: true, costIndex: 0.95, tag: "Gateway of India & Konkan" },
  { id: "hub_jaipur", name: "Jaipur, India", shortName: "Jaipur", country: "India", currency: "INR", lat: 26.9124, lng: 75.7873, isCoastal: false, costIndex: 0.8, tag: "Pink City & Forts" },
  { id: "hub_tokyo", name: "Tokyo, Japan", shortName: "Tokyo", country: "Japan", currency: "JPY", lat: 35.6762, lng: 139.6503, isCoastal: true, costIndex: 1.75, tag: "Tradition & Skylines" },
  { id: "hub_kyoto", name: "Kyoto, Japan", shortName: "Kyoto", country: "Japan", currency: "JPY", lat: 35.0116, lng: 135.7681, isCoastal: false, costIndex: 1.55, tag: "Temples & Gardens" },
  { id: "hub_paris", name: "Paris, France", shortName: "Paris", country: "France", currency: "EUR", lat: 48.8566, lng: 2.3522, isCoastal: false, costIndex: 1.9, tag: "Art, Boulevards & Cuisine" },
  { id: "hub_rome", name: "Rome, Italy", shortName: "Rome", country: "Italy", currency: "EUR", lat: 41.9028, lng: 12.4964, isCoastal: false, costIndex: 1.65, tag: "Classical Heritage" },
  { id: "hub_london", name: "London, United Kingdom", shortName: "London", country: "United Kingdom", currency: "GBP", lat: 51.5072, lng: -0.1276, isCoastal: true, costIndex: 2.05, tag: "History & Museums" },
  { id: "hub_newyork", name: "New York, USA", shortName: "New York", country: "United States", currency: "USD", lat: 40.7128, lng: -74.006, isCoastal: true, costIndex: 2.2, tag: "Culture & Architecture" },
  { id: "hub_bali", name: "Bali, Indonesia", shortName: "Bali", country: "Indonesia", currency: "IDR", lat: -8.3405, lng: 115.092, isCoastal: true, costIndex: 0.85, tag: "Island Temples & Terraces" },
  { id: "hub_bangkok", name: "Bangkok, Thailand", shortName: "Bangkok", country: "Thailand", currency: "THB", lat: 13.7563, lng: 100.5018, isCoastal: true, costIndex: 0.9, tag: "Grand Palaces & Street Food" },
  { id: "hub_cairo", name: "Cairo, Egypt", shortName: "Cairo", country: "Egypt", currency: "USD", lat: 30.0444, lng: 31.2357, isCoastal: false, costIndex: 0.78, tag: "Ancient Pyramids & Nile" },
  { id: "hub_sydney", name: "Sydney, Australia", shortName: "Sydney", country: "Australia", currency: "USD", lat: -33.8688, lng: 151.2093, isCoastal: true, costIndex: 1.85, tag: "Harbour & Coastline" },
  { id: "hub_rio", name: "Rio de Janeiro, Brazil", shortName: "Rio", country: "Brazil", currency: "USD", lat: -22.9068, lng: -43.1729, isCoastal: true, costIndex: 1.15, tag: "Coastal Peaks & Rhythm" }
];

// Approximate indicative conversion rates relative to 1 INR (for planning estimates only)
export const CURRENCIES = {
  INR: { symbol: "₹", rateFromINR: 1, label: "INR (₹)" },
  USD: { symbol: "$", rateFromINR: 0.0119, label: "USD ($)" },
  EUR: { symbol: "€", rateFromINR: 0.011, label: "EUR (€)" },
  GBP: { symbol: "£", rateFromINR: 0.0094, label: "GBP (£)" },
  JPY: { symbol: "¥", rateFromINR: 1.82, label: "JPY (¥)" },
  THB: { symbol: "฿", rateFromINR: 0.41, label: "THB (฿)" },
  IDR: { symbol: "Rp ", rateFromINR: 190, label: "IDR (Rp)" }
};

// Travel tiers used by the Budget Optimizer (sample daily INR costs before costIndex).
export const TIERS = {
  budget: { id: "budget", label: "Backpacker", stayINR: 1100, foodINR: 550, activityINR: 350, flightMult: 0.9 },
  comfort: { id: "comfort", label: "Comfort", stayINR: 3400, foodINR: 1300, activityINR: 850, flightMult: 1.0 },
  heritage: { id: "heritage", label: "Boutique / Heritage", stayINR: 7800, foodINR: 2600, activityINR: 1700, flightMult: 1.35 }
};

// Converts an INR amount into the selected display currency (e.g. formatMoney(5000, "USD")).
export function formatMoney(amountINR, currencyCode = "INR") {
  const cur = CURRENCIES[currencyCode] || CURRENCIES.INR;
  const val = amountINR * cur.rateFromINR;
  const decimals = val < 10 && currencyCode !== "INR" && currencyCode !== "JPY" ? 2 : 0;
  return `${cur.symbol}${val.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  })}`;
}

export function haversineKm(a, b) {
  if (!a || !b) return 0;
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return 2 * R * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

export function formatDuration(hours) {
  if (hours < 1) return `${Math.max(10, Math.round(hours * 60))} min`;
  if (hours < 48) {
    const h = Math.floor(hours);
    const m = Math.round((hours - h) * 60);
    return m >= 10 ? `${h}h ${m}m` : `${h}h`;
  }
  return `${(hours / 24).toFixed(1)} days`;
}

/**
 * Evaluates all 7 requested transport modes honestly based on great-circle distance.
 * Clearly labelled as sample planning estimates — never claims live schedules/fares.
 */
export function evaluateTransportModes(origin, destination) {
  const km = Math.round(haversineKm(origin, destination));
  const roadKm = Math.round(km * 1.24); // typical road detour factor
  const bothCoastal = Boolean(origin?.isCoastal && destination?.isCoastal);

  return [
    {
      id: "flight",
      name: "Flights",
      status: km >= 260 ? "recommended" : km >= 90 ? "possible" : "unlikely",
      distanceLabel: `${km.toLocaleString()} km air`,
      duration: formatDuration(km / 760 + 2.2),
      sampleCostINR: km < 80 ? 0 : Math.round(2800 + km * 4.4),
      note: km >= 260 ? "Fastest option for long regional or international legs." : "Usually slower door-to-door than road or rail under 260 km."
    },
    {
      id: "train",
      name: "Trains",
      status: km >= 35 && km <= 1600 ? (km <= 900 ? "recommended" : "possible") : km < 35 ? "possible" : "unlikely",
      distanceLabel: `${Math.round(km * 1.15).toLocaleString()} km rail`,
      duration: formatDuration(km / 78 + 0.6),
      sampleCostINR: km > 2400 ? 0 : Math.round(180 + km * 1.55),
      note: km <= 900 ? "Lower emissions and strong city-centre connectivity." : "Long multi-day overland rail; confirm cross-border links."
    },
    {
      id: "bus",
      name: "Buses",
      status: km >= 15 && km <= 900 ? "possible" : "unlikely",
      distanceLabel: `${roadKm.toLocaleString()} km road`,
      duration: formatDuration(roadKm / 52 + 0.5),
      sampleCostINR: km > 1400 ? 0 : Math.round(140 + roadKm * 1.2),
      note: km <= 450 ? "Often the most budget-friendly regional connection." : "Long coach journey — break into overnight stages."
    },
    {
      id: "car",
      name: "Cars",
      status: km <= 1200 ? (km <= 350 ? "recommended" : "possible") : "unlikely",
      distanceLabel: `${roadKm.toLocaleString()} km drive`,
      duration: formatDuration(roadKm / 62),
      sampleCostINR: km > 2000 ? 0 : Math.round(roadKm * 8.5),
      note: "Flexible for scenic stops and rural detours (fuel + tolls estimate)."
    },
    {
      id: "taxi",
      name: "Taxis",
      status: km <= 180 ? "possible" : "unlikely",
      distanceLabel: `${roadKm.toLocaleString()} km road`,
      duration: formatDuration(roadKm / 58),
      sampleCostINR: km > 350 ? 0 : Math.round(250 + roadKm * 16),
      note: "Convenient point-to-point for airport transfers and short hops."
    },
    {
      id: "walking",
      name: "Walking",
      status: km <= 12 ? "recommended" : "unlikely",
      distanceLabel: `${roadKm.toLocaleString()} km path`,
      duration: formatDuration(roadKm / 4.8),
      sampleCostINR: 0,
      note: km <= 12 ? "Zero-cost way to experience historic quarters up close." : "Practical only for local neighbourhoods inside your destination."
    },
    {
      id: "ferry",
      name: "Ferries",
      status: bothCoastal && km <= 1500 ? "possible" : "unlikely",
      distanceLabel: bothCoastal ? `~${km.toLocaleString()} km sea` : "No direct coast",
      duration: bothCoastal ? formatDuration(km / 34 + 1) : "—",
      sampleCostINR: bothCoastal && km <= 1800 ? Math.round(900 + km * 3.1) : 0,
      note: bothCoastal ? "Available on select coastal/island corridors — confirm ports locally." : "Requires coastal ports; check nearby ferry terminals if exploring islands."
    }
  ];
}

/**
 * Computes complete sample trip budget & actionable budget-optimization suggestions.
 */
export function computeRouteBudget({ origin, stops, days, travellers, tierId, preferredMode = "auto", targetBudgetINR = 0 }) {
  const tier = TIERS[tierId] || TIERS.comfort;
  const chain = [origin, ...stops].filter(Boolean);
  let totalKm = 0;
  for (let i = 0; i < chain.length - 1; i++) {
    totalKm += haversineKm(chain[i], chain[i + 1]);
  }
  totalKm = Math.round(totalKm);

  const avgCostIndex = stops.length
    ? stops.reduce((sum, s) => sum + (s.costIndex || 1.0), 0) / stops.length
    : 1.0;

  let transitPerPersonINR = 0;
  let chosenModeLabel = "Auto (Smart Mix)";
  for (let i = 0; i < chain.length - 1; i++) {
    const legKm = haversineKm(chain[i], chain[i + 1]);
    if (preferredMode === "train" && legKm <= 1600) {
      transitPerPersonINR += 180 + legKm * 1.55;
      chosenModeLabel = "Trains preferred";
    } else if (preferredMode === "bus" && legKm <= 900) {
      transitPerPersonINR += 140 + legKm * 1.2;
      chosenModeLabel = "Buses preferred";
    } else if (preferredMode === "car" && legKm <= 1200) {
      transitPerPersonINR += (legKm * 1.24 * 8.5) / Math.max(1, travellers);
      chosenModeLabel = "Shared Car";
    } else {
      // Smart mix: rail/bus for short legs, flight for long legs
      if (legKm < 60) transitPerPersonINR += 280;
      else if (legKm < 450) transitPerPersonINR += 180 + legKm * 1.55;
      else transitPerPersonINR += (2800 + legKm * 4.4) * tier.flightMult;
    }
  }

  const nights = Math.max(0, days - 1);
  const rooms = Math.ceil(travellers / 2);
  const stayTotalINR = Math.round(nights * rooms * tier.stayINR * avgCostIndex);
  const foodTotalINR = Math.round(days * travellers * tier.foodINR * avgCostIndex);
  const activityTotalINR = Math.round(days * travellers * tier.activityINR * avgCostIndex);
  const transitTotalINR = Math.round(transitPerPersonINR * travellers);
  const totalINR = stayTotalINR + foodTotalINR + activityTotalINR + transitTotalINR;

  // Smart optimization tips
  const suggestions = [];
  if (tierId !== "budget") {
    const lowerTier = tierId === "heritage" ? TIERS.comfort : TIERS.budget;
    const lowerStay = Math.round(nights * rooms * lowerTier.stayINR * avgCostIndex);
    const lowerFood = Math.round(days * travellers * lowerTier.foodINR * avgCostIndex);
    const savings = stayTotalINR + foodTotalINR - (lowerStay + lowerFood);
    if (savings > 0) {
      suggestions.push({
        id: "step-tier",
        action: { tierId: lowerTier.id },
        label: `Switch to ${lowerTier.label} stays & dining`,
        savingsINR: savings
      });
    }
  }
  if (preferredMode !== "train" && totalKm > 60 && totalKm <= 1400) {
    suggestions.push({
      id: "use-train",
      action: { preferredMode: "train" },
      label: "Prefer trains on regional legs",
      savingsINR: Math.round(transitTotalINR * 0.35)
    });
  }
  if (days > 2 && stops.length <= days - 1) {
    const oneNightSave = Math.round(rooms * tier.stayINR * avgCostIndex + travellers * tier.foodINR * avgCostIndex);
    suggestions.push({
      id: "trim-day",
      action: { days: days - 1 },
      label: `Trim trip from ${days} to ${days - 1} days`,
      savingsINR: oneNightSave
    });
  }

  const overByINR = targetBudgetINR > 0 ? totalINR - targetBudgetINR : 0;

  return {
    totalKm,
    chosenModeLabel,
    stayTotalINR,
    foodTotalINR,
    activityTotalINR,
    transitTotalINR,
    totalINR,
    perPersonINR: Math.round(totalINR / Math.max(1, travellers)),
    overByINR,
    suggestions
  };
}
