import fontkit from "@pdf-lib/fontkit";
import {
  PDFDocument,
  type PDFFont,
  type PDFImage,
  type PDFPage,
  degrees,
  rgb,
  setCharacterSpacing,
} from "pdf-lib";
import {
  type Student,
  certificateName,
  classLabel,
  printable,
  sortStudents,
} from "@/lib/certificates/students";

/**
 * Draws the "Label Detective" certificate (A4 landscape, one per student)
 * from Food Pharmer's build spec of 28 December 2026. Measurements are in
 * millimetres from the top left corner, like the spec. Runs in the teacher's
 * browser, so names never leave their device.
 *
 * The spec's rules to keep: the word "certified" is never used, there is no
 * QR code, and the signature is printed text.
 *
 * Revant's photo is drawn 120 mm tall instead of the spec's 150 mm, because
 * the file we have (700 px tall) looks soft any larger; the circle behind it
 * is smaller to match. With a sharper photo, set PHOTO_HEIGHT back to 150.
 */

export type CertificateFiles = {
  anton: ArrayBuffer;
  kaushan: ArrayBuffer;
  mona400: ArrayBuffer;
  mona700: ArrayBuffer;
  mona800: ArrayBuffer;
  /** PNG with a transparent background. */
  photo: ArrayBuffer;
};

export type CertificateDetails = {
  schoolName: string;
  /** PNG, or nothing. */
  logo?: ArrayBuffer | Uint8Array;
  /** The class day, YYYY-MM-DD. */
  date: string;
};

const PAGE = { w: 297, h: 210 };
const PHOTO_HEIGHT = 120;
const LEFT = 20.1;

const hex = (v: string) =>
  rgb(
    parseInt(v.slice(1, 3), 16) / 255,
    parseInt(v.slice(3, 5), 16) / 255,
    parseInt(v.slice(5, 7), 16) / 255,
  );
// The certificate's own print colours, from the spec.
const INK = hex("#0B0B0B");
const YELLOW = hex("#F8C110");
const GREY = hex("#5A5A5A");
const GREEN = hex("#3DBB5E");
const WHITE = hex("#FFFFFF");

const pt = (mm: number) => (mm * 72) / 25.4;
const width = (font: PDFFont, text: string, size: number) =>
  (font.widthOfTextAtSize(text, pt(size)) * 25.4) / 72;

type TextStyle = {
  font: PDFFont;
  size: number;
  color?: typeof INK;
  /** Extra space between letters. */
  spacing?: number;
};

/** Joined letters (ti, fi) are off: the PDF library spaces them wrongly. */
const embed = (doc: PDFDocument, fonts: ArrayBuffer[]) =>
  Promise.all(
    fonts.map((f) =>
      doc.embedFont(f, { features: { liga: false, clig: false } }),
    ),
  );

/** One line of text; y is the line it stands on. */
function text(
  page: PDFPage,
  value: string,
  x: number,
  y: number,
  { font, size, color = INK, spacing = 0 }: TextStyle,
) {
  if (spacing) page.pushOperators(setCharacterSpacing(pt(spacing)));
  page.drawText(value, {
    x: pt(x),
    y: pt(PAGE.h - y),
    size: pt(size),
    font,
    color,
  });
  if (spacing) page.pushOperators(setCharacterSpacing(0));
}

function box(
  page: PDFPage,
  at: { x: number; y: number; w: number; h: number; r?: number },
  style: { fill?: typeof INK; line?: typeof INK; lineWidth?: number },
) {
  const { x, y, w, h, r = 0 } = at;
  const p = (n: number) => pt(n).toFixed(3);
  // SVG paths are drawn downwards from the given point.
  const path = `M${p(r)} 0H${p(w - r)}Q${p(w)} 0 ${p(w)} ${p(r)}V${p(h - r)}Q${p(w)} ${p(h)} ${p(w - r)} ${p(h)}H${p(r)}Q0 ${p(h)} 0 ${p(h - r)}V${p(r)}Q0 0 ${p(r)} 0Z`;
  page.drawSvgPath(path, {
    x: pt(x),
    y: pt(PAGE.h - y),
    color: style.fill,
    borderColor: style.line,
    borderWidth: style.lineWidth ? pt(style.lineWidth) : undefined,
  });
}

function line(page: PDFPage, x1: number, x2: number, y: number, w: number) {
  page.drawLine({
    start: { x: pt(x1), y: pt(PAGE.h - y) },
    end: { x: pt(x2), y: pt(PAGE.h - y) },
    thickness: pt(w),
    color: INK,
  });
}

/** Splits text into lines no wider than max. */
function wrap(value: string, font: PDFFont, size: number, max: number) {
  const lines: string[] = [];
  for (const word of value.split(" ")) {
    const last = lines.at(-1);
    if (last !== undefined && width(font, `${last} ${word}`, size) <= max)
      lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  return lines;
}

/** At most two lines, making the letters smaller only if it must. */
function twoLines(value: string, font: PDFFont, size: number, max: number) {
  for (let s = size; ; s -= 0.2) {
    const lines = wrap(value, font, s, max);
    const fits =
      lines.length <= 2 && lines.every((l) => width(font, l, s) <= max);
    if (fits || s <= 1.6) return { lines, size: s };
  }
}

const longDate = new Intl.DateTimeFormat("en-IN", {
  timeZone: "UTC",
  day: "numeric",
  month: "long",
  year: "numeric",
});
/** "21 December 2026", the same in every browser. */
export function certificateDate(date: string) {
  const parts = longDate.formatToParts(new Date(`${date}T00:00:00Z`));
  const get = (type: string) => parts.find((p) => p.type === type)?.value;
  return `${get("day")} ${get("month")} ${get("year")}`;
}

/** Everything that is the same on every certificate. */
async function template(files: CertificateFiles) {
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  const [anton, mona400, mona700, mona800] = await embed(doc, [
    files.anton,
    files.mona400,
    files.mona700,
    files.mona800,
  ]);
  const photo = await doc.embedPng(files.photo);
  const page = doc.addPage([pt(PAGE.w), pt(PAGE.h)]);

  // Frames: black, then a thin yellow one inside it.
  box(
    page,
    { x: 7.8, y: 7.8, w: PAGE.w - 15.6, h: PAGE.h - 15.6, r: 2.6 },
    { line: INK, lineWidth: 1.6 },
  );
  box(
    page,
    { x: 10.25, y: 10.25, w: PAGE.w - 20.5, h: PAGE.h - 20.5, r: 1.8 },
    { line: YELLOW, lineWidth: 0.5 },
  );

  // Revant in front of a yellow circle, over the frame's corner.
  const scale = PHOTO_HEIGHT / 150;
  const photoWidth = (PHOTO_HEIGHT * photo.width) / photo.height;
  const photoX = 292 - photoWidth;
  const r = (165 / 2) * scale;
  const cx = photoX + photoWidth / 2 + 4 * scale;
  const cy = PAGE.h - PHOTO_HEIGHT + 26 * scale + r;
  page.drawCircle({
    x: pt(cx),
    y: pt(PAGE.h - cy),
    size: pt(r),
    color: YELLOW,
  });
  page.drawCircle({
    x: pt(cx),
    y: pt(PAGE.h - cy),
    size: pt(r - 16 * scale),
    borderColor: INK,
    borderOpacity: 0.5,
    borderWidth: pt(0.5),
    borderDashArray: [pt(2), pt(1.8)],
  });
  page.drawImage(photo, {
    x: pt(photoX),
    y: 0,
    width: pt(photoWidth),
    height: pt(PHOTO_HEIGHT),
  });

  // "Label Padhega India" badge, until the official logo exists.
  const badge = { x: 245.3, y: 15, w: 34.6, h: 24.6 };
  box(page, { ...badge, r: 2.4 }, { fill: INK });
  (
    [
      ["LABEL", 23.5, YELLOW],
      ["PADHEGA", 30.5, WHITE],
      ["INDIA", 37.4, GREEN],
    ] as const
  ).forEach(([word, y, color]) => {
    const size = 7.2;
    const spacing = 0.4;
    const w = width(anton, word, size) + spacing * (word.length - 1);
    const x = badge.x + (badge.w - w) / 2;
    text(page, word, x, y, { font: anton, size, color, spacing });
  });

  // Tag, with wide letter spacing.
  box(page, { x: LEFT, y: 43.5, w: 73.2, h: 7.3, r: 1.1 }, { fill: INK });
  const tag = "FOOD PHARMER SAYS";
  const tagSize = 4.4;
  text(page, tag, 22.2, 48.8, {
    font: mona800,
    size: tagSize,
    color: YELLOW,
    spacing: (68.6 - width(mona800, tag, tagSize)) / (tag.length - 1),
  });

  // Heading.
  box(page, { x: LEFT, y: 78.9, w: 110, h: 10.3 }, { fill: YELLOW });
  const heading = { font: anton, size: 16.9, spacing: 0.35 };
  text(page, "YOU ARE A", LEFT, 68.6, heading);
  text(page, "LABEL DETECTIVE", 21, 85.7, heading);

  text(page, "This certificate of completion is presented to", LEFT, 98.6, {
    font: mona400,
    size: 4.3,
    color: GREY,
  });

  // Signature: printed text, no signature image.
  line(page, LEFT, 66, 182.8, 0.3);
  text(page, "Revant Himatsingka", LEFT, 188.2, { font: mona700, size: 3.7 });
  text(page, "Food Pharmer", LEFT, 192.7, { font: mona400, size: 3.3 });

  return doc.save();
}

const BODY = [
  "for attending and completing Food Pharmer's Health Day Class, and",
  "learning to read food labels and see through marketing tricks. A true",
  "Label Detective checks the back of the pack, not the front!",
];

/**
 * One PDF with a certificate for each student, by class, section and name.
 * `sample` prints SAMPLE across it, for checking before making the real ones.
 */
export async function drawCertificates(
  files: CertificateFiles,
  details: CertificateDetails,
  students: Omit<Student, "id">[],
  opts: { sample?: boolean; onProgress?: (done: number) => void } = {},
): Promise<Uint8Array<ArrayBuffer>> {
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  doc.setTitle("Label Detective certificates");
  doc.setAuthor("Food Pharmer");
  // The fixed part is stored once and reused, so 500 certificates are
  // barely bigger than one.
  const [base] = await doc.embedPdf(await template(files));
  const [kaushan, mona400, mona700] = await embed(doc, [
    files.kaushan,
    files.mona400,
    files.mona700,
  ]);
  const logo = details.logo ? await doc.embedPng(details.logo) : undefined;
  const school = printable(details.schoolName);
  const date = certificateDate(details.date);

  let done = 0;
  for (const student of sortStudents(students)) {
    const page = doc.addPage([pt(PAGE.w), pt(PAGE.h)]);
    page.drawPage(base);
    drawSchool(page, school, mona700, logo);

    // Student's name: as big as fits on one line.
    const name = certificateName(student.name);
    let size = 15;
    while (size > 3 && width(kaushan, name, size) > 148) size -= 0.5;
    text(page, name, LEFT + 1, 115.6, { font: kaushan, size });
    line(page, LEFT, LEFT + 150, 120.6, 0.3);

    // Class and school, then the wording below it.
    const under = [classLabel(student), school].filter(Boolean).join(" · ");
    const cls = twoLines(under, mona700, 4.6, 150);
    cls.lines.forEach((l, i) =>
      text(page, l, LEFT, 128.7 + i * 5.8, { font: mona700, size: cls.size }),
    );
    const push = (cls.lines.length - 1) * 5.8;
    BODY.forEach((l, i) =>
      text(page, l, LEFT, 138.8 + push + i * 6.2, { font: mona400, size: 4.2 }),
    );

    text(page, date, LEFT, 176.5, { font: mona700, size: 3.3 });

    if (opts.sample)
      page.drawText("SAMPLE", {
        x: pt(70),
        y: pt(45),
        size: pt(48),
        font: mona700,
        color: GREY,
        opacity: 0.22,
        rotate: degrees(28),
      });

    done++;
    if (done % 25 === 0) {
      opts.onProgress?.(done);
      // Let the page repaint, so it doesn't look frozen.
      await new Promise((r) => setTimeout(r));
    }
  }
  return new Uint8Array(await doc.save());
}

/** Top left: the school's logo if there is one, and its name beside it. */
function drawSchool(
  page: PDFPage,
  school: string,
  font: PDFFont,
  logo?: PDFImage,
) {
  const slot = { x: 17, y: 16, w: 34, h: 20 };
  let x = slot.x;
  let middle = 18.3;
  if (logo) {
    const fit = Math.min(slot.w / logo.width, slot.h / logo.height);
    const w = logo.width * fit;
    const h = logo.height * fit;
    middle = slot.y + slot.h / 2;
    page.drawImage(logo, {
      x: pt(x),
      y: pt(PAGE.h - middle - h / 2),
      width: pt(w),
      height: pt(h),
    });
    x += w + 4;
  }
  const { lines, size } = twoLines(school, font, 4.2, 120);
  const step = size * 1.3;
  lines.forEach((l, i) =>
    text(
      page,
      l,
      x,
      middle + size * 0.36 + (i - (lines.length - 1) / 2) * step,
      { font, size },
    ),
  );
}
