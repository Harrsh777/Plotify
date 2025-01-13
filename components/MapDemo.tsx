"use client";
import { WorldMap } from "@/components/ui/map";

interface City {
  lat: number;
  lng: number;
  label: string;
}

// Each city is defined once and reused by the routes below
const CITIES = {
  fairbanks: { lat: 64.2008, lng: -149.4937, label: "Fairbanks" },
  losAngeles: { lat: 34.0522, lng: -118.2437, label: "Los Angeles" },
  brasilia: { lat: -15.7975, lng: -47.8919, label: "Brasília" },
  lisbon: { lat: 38.7223, lng: -9.1393, label: "Lisbon" },
  london: { lat: 51.5074, lng: -0.1278, label: "London" },
  newDelhi: { lat: 28.6139, lng: 77.209, label: "New Delhi" },
  vladivostok: { lat: 43.1332, lng: 131.9113, label: "Vladivostok" },
  nairobi: { lat: -1.2921, lng: 36.8219, label: "Nairobi" },
} satisfies Record<string, City>;

// Connections drawn on the map, as [from, to] pairs
const ROUTES: [City, City][] = [
  [CITIES.fairbanks, CITIES.losAngeles],
  [CITIES.fairbanks, CITIES.brasilia],
  [CITIES.brasilia, CITIES.lisbon],
  [CITIES.london, CITIES.newDelhi],
  [CITIES.newDelhi, CITIES.vladivostok],
  [CITIES.newDelhi, CITIES.nairobi],
];

const MAP_DOTS = ROUTES.map(([start, end]) => ({ start, end }));

const STATS = [
  { value: Object.keys(CITIES).length, label: "Cities" },
  { value: ROUTES.length, label: "Connections" },
  { value: 5, label: "Continents" },
];

export default function MapDemo() {
  return (
    <div className="py-40 bg-black w-full">
      <div className="max-w-7xl mx-auto text-center">
        <p className="font-bold text-xl md:text-4xl text-white">
          Global{" "}
          Network
        </p>
        <p className="text-sm md:text-lg text-gray-400 max-w-2xl mx-auto py-4">
          Connect with teams and clients worldwide. Our platform enables seamless
          collaboration across continents, bringing the world to your workspace.
        </p>

        {/* Quick stats derived from the map data */}
        <dl className="flex justify-center gap-8 md:gap-16 pt-4 pb-8">
          {STATS.map((stat) => (
            <div key={stat.label}>
              <dd className="text-2xl md:text-3xl font-bold text-white">{stat.value}</dd>
              <dt className="text-xs md:text-sm uppercase tracking-wide text-gray-500">
                {stat.label}
              </dt>
            </div>
          ))}
        </dl>
      </div>
      <WorldMap dots={MAP_DOTS} />
    </div>
  );
}
