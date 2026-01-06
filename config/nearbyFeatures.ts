export interface NearbyFeature {
  value: string;
  label: string;
  description: string;
}

export const nearbyFeatureOptions: NearbyFeature[] = [
  {
    value: "schools",
    label: "Schools Nearby",
    description: "Close proximity to reputable educational institutions"
  },
  {
    value: "hospitals",
    label: "Hospitals & Clinics",
    description: "Easy access to healthcare facilities and medical centers"
  },
  {
    value: "shopping",
    label: "Shopping Malls",
    description: "Convenient access to shopping centers and retail outlets"
  },
  {
    value: "metro",
    label: "Metro Station",
    description: "Well-connected with public transportation and metro lines"
  },
  {
    value: "parks",
    label: "Parks & Recreation",
    description: "Nearby green spaces and recreational facilities"
  },
  {
    value: "restaurants",
    label: "Restaurants & Cafes",
    description: "Dining options and food establishments in the vicinity"
  },
  {
    value: "banks",
    label: "Banks & ATMs",
    description: "Financial institutions and banking services nearby"
  },
  {
    value: "gym",
    label: "Gym & Fitness Centers",
    description: "Access to fitness and wellness facilities"
  },
  {
    value: "cinema",
    label: "Cinema & Entertainment",
    description: "Entertainment venues and movie theaters close by"
  },
  {
    value: "highway",
    label: "Highway Access",
    description: "Easy connectivity to major highways and expressways"
  },
  {
    value: "airport",
    label: "Airport Proximity",
    description: "Convenient distance from the airport"
  },
  {
    value: "beach",
    label: "Beach Access",
    description: "Close to beaches and waterfront areas"
  }
] as const;

