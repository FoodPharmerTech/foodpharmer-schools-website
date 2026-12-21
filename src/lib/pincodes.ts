import "server-only";
import data from "@/data/pincodes.json";
import type { PincodePlace } from "@/lib/pincode-place";

/**
 * India's PIN codes with state, city or district, and a rough map point.
 *
 * Source: India Post's directory, via the npm package india-post-pincode
 * 1.0.0 (MIT). Only the data was kept. Clearly wrong states and map points
 * were removed, and districts renamed to the city people use (Mumbai
 * Suburban → Mumbai). Map points are averages, so "nearby" is approximate.
 */
type Pin = { code: string; place: number; at?: [lat: number, lng: number] };

let cached: Map<string, Pin> | undefined;

/** Unpacked on first use: "code,place,lat×1000,lng×1000;…" */
function allPins() {
  cached ??= new Map(
    data.pins.split(";").map((row) => {
      const [code, place, lat, lng] = row.split(",");
      return [
        code,
        {
          code,
          place: Number(place),
          at: lat ? [Number(lat) / 1000, Number(lng) / 1000] : undefined,
        },
      ];
    }),
  );
  return cached;
}

const NEARBY_KM = 10;

function km(a: [number, number], b: [number, number]) {
  const rad = Math.PI / 180;
  const y = (b[0] - a[0]) * rad;
  const x = (b[1] - a[1]) * rad * Math.cos(((a[0] + b[0]) / 2) * rad);
  return 6371 * Math.hypot(x, y);
}

const SAME_CITY_KM = 40;

/**
 * False only if the city is one we know and all of it is far from the PIN
 * code. Towns we have no PIN codes for get the benefit of the doubt.
 */
export function cityFitsPincode(code: string, state: string, city: string) {
  const pins = allPins();
  const pin = pins.get(code);
  const place = data.places.indexOf(`${state}|${city}`);
  if (!pin || !pin.at || place < 0 || pin.place === place) return true;
  const { at } = pin;
  const inCity = [...pins.values()].filter((p) => p.place === place && p.at);
  return (
    !inCity.length || inCity.some((p) => p.at && km(at, p.at) <= SAME_CITY_KM)
  );
}

/** Undefined if the PIN code isn't on India Post's list. */
export function lookUpPincode(code: string): PincodePlace | undefined {
  const pins = allPins();
  const pin = pins.get(code);
  if (!pin) return undefined;
  const [state, city] = data.places[pin.place].split("|");

  // Some map points are missing or off, so neighbouring numbers in the same
  // city count as nearby too. They go after those we can measure.
  const reach = pin.at ? 5 : 15;
  const nearby = [...pins.values()]
    .flatMap((p) => {
      if (p.code === code) return [];
      const away = pin.at && p.at ? km(pin.at, p.at) : Infinity;
      if (away <= NEARBY_KM) return [{ code: p.code, rank: away }];
      const gap = Math.abs(Number(p.code) - Number(code));
      return p.place === pin.place && gap <= reach
        ? [{ code: p.code, rank: NEARBY_KM + gap }]
        : [];
    })
    .sort((a, b) => a.rank - b.rank)
    .map((p) => p.code);

  return { state, city, nearby };
}
