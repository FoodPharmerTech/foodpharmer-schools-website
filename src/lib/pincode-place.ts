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

/**
 * What doesn't add up between a PIN code and the state and city typed next
 * to it, in words. Undefined if it fits, or if we can't tell.
 */
export async function placeMismatch(v: {
  pincode: string;
  state: string;
  city: string;
}): Promise<string | undefined> {
  try {
    const place = await fetchPincodePlace(v.pincode);
    if (!place) return undefined;
    if (place.state !== v.state)
      return `${v.pincode} is in ${place.state}, but you chose ${v.state}.`;
    const query = new URLSearchParams({ state: v.state, city: v.city });
    const res = await fetch(`/api/pincode/${v.pincode}?${query}`, {
      signal: AbortSignal.timeout(8_000),
    });
    const { cityFits } = (await res.json()) as { cityFits?: boolean };
    return cityFits === false
      ? `${v.pincode} is in or near ${place.city}, but you entered ${v.city}.`
      : undefined;
  } catch {
    return undefined;
  }
}
