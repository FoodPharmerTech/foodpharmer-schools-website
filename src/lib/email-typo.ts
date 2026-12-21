/** Email services many schools use. Others are left alone. */
const services = [
  "gmail.com",
  "yahoo.com",
  "yahoo.in",
  "yahoo.co.in",
  "hotmail.com",
  "outlook.com",
  "rediffmail.com",
  "icloud.com",
];

/** Real services that happen to look like one of the above. */
const real = new Set([
  "ymail.com",
  "mail.com",
  "email.com",
  "gmx.com",
  "yahoo.co",
  "yahoo.co.uk",
  "yahoo.co.id",
  "hotmail.co.uk",
  "hotmail.in",
  "outlook.in",
]);

/** True if one letter was missed, added, changed or swapped. */
function oneSlip(a: string, b: string) {
  if (a === b) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  const restA = a.slice(i);
  const restB = b.slice(i);
  return (
    restA.slice(1) === restB ||
    restA === restB.slice(1) ||
    restA.slice(1) === restB.slice(1) ||
    (restA.length > 1 &&
      restA[0] === restB[1] &&
      restA[1] === restB[0] &&
      restA.slice(2) === restB.slice(2))
  );
}

/** "asha@gmial.com" → "asha@gmail.com". Undefined if it looks fine. */
export function emailTypoFix(email: string) {
  const [name, domain, ...more] = email.trim().split("@");
  if (!name || !domain || more.length) return undefined;
  const typed = domain.toLowerCase();
  if (services.includes(typed) || real.has(typed)) return undefined;
  const meant = services.find((s) => oneSlip(typed, s));
  return meant && `${name}@${meant}`;
}
