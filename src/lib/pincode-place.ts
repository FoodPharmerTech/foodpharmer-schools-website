export type PincodePlace = {
  state: string;
  /** City, town or district. Empty if we only know the state. */
  city: string;
  /** Other PIN codes close by, nearest first. */
  nearby: string[];
};

const seen = new Map<string, PincodePlace | null>();

/**
 * Where a PIN code is. Null if it isn't on the list; throws if the lookup
 * itself failed (no internet), so the two aren't confused.
 */
export async function fetchPincodePlace(
  pincode: string,
): Promise<PincodePlace | null> {
  const known = seen.get(pincode);
  if (known !== undefined) return known;
  const res = await fetch(`/api/pincode/${pincode}`, {
    signal: AbortSignal.timeout(8_000),
  });
  if (!res.ok && res.status !== 404)
    throw new Error(`PIN code lookup failed: ${res.status}`);
  const place = res.ok ? ((await res.json()) as PincodePlace) : null;
  seen.set(pincode, place);
  return place;
}
