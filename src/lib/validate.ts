/** Small form checks shared by sign-up, login and registration. */

export const isEmail = (v: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());

/** Indian mobile: 10 digits starting 6–9. */
export const isIndianMobile = (v: string) => /^[6-9]\d{9}$/.test(v);

/** Indian PIN code: 6 digits, never starting with 0. */
export const isPincode = (v: string) => /^[1-9]\d{5}$/.test(v);

/** At least two letters in any script, so "." or "123" isn't a school. */
export const isSchoolName = (v: string) => /\p{L}.*\p{L}/u.test(v);

/** Only a minimum length, no "1 capital, 1 symbol" rules (by design). */
export const PASSWORD_MIN = 8;

export type Errors<K extends string> = Partial<Record<K, string>>;

export const hasErrors = (e: Record<string, string | undefined>) =>
  Object.values(e).some(Boolean);
