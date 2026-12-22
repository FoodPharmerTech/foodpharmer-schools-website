/**
 * Builds a CSV file that opens cleanly in Excel and Google Sheets (UTF-8 with
 * a byte-order mark, so Hindi and other scripts show correctly).
 */
export function toCsv(rows: (string | number | null | undefined)[][]) {
  const cell = (raw: string | number | null | undefined) => {
    let v = raw == null ? "" : String(raw);
    // A cell starting with = + - @ would run as a formula in a spreadsheet.
    if (/^[=+\-@\t\r]/.test(v)) v = `'${v}`;
    return /[",\n\r]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
  };
  return "\uFEFF" + rows.map((r) => r.map(cell).join(",")).join("\r\n");
}

const istDate = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  day: "2-digit",
  month: "short",
  year: "numeric",
});
const istDateTime = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

/** "22 Dec 2026", in IST. */
export const dateIST = (iso: string | null | undefined) =>
  iso ? istDate.format(new Date(iso)) : "";

/** "22 Dec 2026, 11:49 am", in IST. */
export const dateTimeIST = (iso: string | null | undefined) =>
  iso ? istDateTime.format(new Date(iso)) : "";
