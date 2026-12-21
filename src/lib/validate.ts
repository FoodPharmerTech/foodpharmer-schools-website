/** Small form checks shared by sign-up, login and registration. */

export const isEmail = (v: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());

/** Indian mobile: 10 digits starting 6–9. */
export const isIndianMobile = (v: string) => /^[6-9]\d{9}$/.test(v);

/**
 * The 10 digits of a mobile typed, pasted or autofilled in any usual way:
 * "+91 98765 43210", "919876543210", "098765-43210".
 *
 * Real numbers can start with 91 too, so without a "+" the 91 only goes
 * once 12 digits are in. At 11 all are kept, and fail the 10-digit check:
 * better to ask than to save the wrong number.
 */
export function mobileDigits(typed: string) {
  const digits = typed.replace(/\D/g, "").replace(/^0+/, "");
  const hasCode =
    digits.startsWith("91") &&
    (digits.length >= 12 || typed.trim().startsWith("+"));
  if (hasCode) return digits.slice(2, 12);
  return digits.slice(0, digits.startsWith("91") ? 11 : 10);
}

/** Indian PIN code: 6 digits, never starting with 0. */
export const isPincode = (v: string) => /^[1-9]\d{5}$/.test(v);

/** At least two letters in any script, so "." or "123" isn't a school. */
export const isSchoolName = (v: string) => /\p{L}.*\p{L}/u.test(v);

/** Only a minimum length, no "1 capital, 1 symbol" rules (by design). */
export const PASSWORD_MIN = 8;

export type Errors<K extends string> = Partial<Record<K, string>>;

export const hasErrors = (e: Record<string, string | undefined>) =>
  Object.values(e).some(Boolean);
