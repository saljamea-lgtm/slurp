export function googleMapsSearchUrl(name, address) {
  const query = encodeURIComponent(`${name}, ${address}`);
  return `https://www.google.com/maps/search/?api=1&query=${query}`;
}

export const STATUS_LABELS = {
  active: "Active",
  unverified: "Unverified",
  upcoming: "Upcoming",
};

export const KIND_LABELS = {
  "coffee-focused": "Coffee-focused",
  "bakery-cafe": "Bakery café",
  restaurant: "Restaurant",
  market: "Market",
  other: "Other",
};

export const KIND_OPTIONS = [
  { value: "coffee-focused", label: "Coffee shop" },
  { value: "bakery-cafe", label: "Café / bakery" },
  { value: "restaurant", label: "Restaurant" },
  { value: "market", label: "Market" },
  { value: "other", label: "Other" },
];

export const COFFEE_OPTION_CHOICES = [
  { value: "cappuccino", label: "Cappuccino" },
  { value: "single-origin", label: "Single-origin pour-over" },
  { value: "espresso", label: "Espresso" },
  { value: "drip", label: "Drip coffee" },
  { value: "cold-brew", label: "Cold brew" },
  { value: "other", label: "Other" },
];
