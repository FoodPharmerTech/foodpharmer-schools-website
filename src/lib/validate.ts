/** Small form checks shared by sign-up, login and registration. */

export const isEmail = (v: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());

/** Indian mobile: 10 digits starting 6–9. */
export const isIndianMobile = (v: string) => /^[6-9]\d{9}$/.test(v);

/** Only a minimum length, no "1 capital, 1 symbol" rules (by design). */
export const PASSWORD_MIN = 8;

export type Errors<K extends string> = Partial<Record<K, string>>;

export const hasErrors = (e: Record<string, string | undefined>) =>
  Object.values(e).some(Boolean);
