export const nearbyFeatureOptions = [
  {
    value: "metro",
    label: "Near Metro Station",
    description: "easy access to metro connectivity for daily commuters",
  },
  {
    value: "mall",
    label: "Close to Shopping Malls",
    description: "premium retail hubs and entertainment zones just minutes away",
  },
  {
    value: "mainRoad",
    label: "On Main Road",
    description: "direct frontage on a main road for effortless accessibility",
  },
  {
    value: "school",
    label: "Schools Nearby",
    description: "renowned schools and colleges within a short drive",
  },
  {
    value: "hospital",
    label: "Hospitals Nearby",
    description: "multi-specialty hospitals and clinics close at hand",
  },
  {
    value: "itHub",
    label: "Near IT/Business Hub",
    description: "quick commute to corporate and technology hubs",
  },
  {
    value: "park",
    label: "Facing Park/Greenery",
    description: "serene park views and abundant green spaces",
  },
  {
    value: "airport",
    label: "Airport Connectivity",
    description: "swift connectivity to the airport for frequent flyers",
  },
  {
    value: "market",
    label: "Local Market Access",
    description: "vibrant markets and daily conveniences within walking distance",
  },
  {
    value: "publicTransport",
    label: "Public Transport Friendly",
    description: "multiple bus stops and ride-hailing options around the corner",
  },
  {
    value: "sports",
    label: "Sports/Recreation Clubs",
    description: "premium clubs and fitness centers in the vicinity",
  },
  {
    value: "security",
    label: "High-Security Locality",
    description: "well-guarded neighborhood with gated communities nearby",
  },
  {
    value: "lake",
    label: "Near Lake/Waterfront",
    description: "scenic water bodies that elevate everyday living",
  },
  {
    value: "cafes",
    label: "Cafes & Dining",
    description: "trendy cafes and dining spots surrounding the property",
  },
  {
    value: "futureInfra",
    label: "Upcoming Infrastructure",
    description: "benefits from upcoming infrastructure and civic projects",
  },
] as const;

export type NearbyFeatureValue = (typeof nearbyFeatureOptions)[number]["value"];




