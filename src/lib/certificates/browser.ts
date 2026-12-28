import type { CertificateFiles } from "@/lib/certificates/draw";
import { type ReadResult, studentsFromRows } from "@/lib/certificates/students";

/** Browser-only helpers for the certificate page. Nothing here uploads. */

const MB = 1024 * 1024;

/** Reads an Excel (.xlsx) or CSV list. The libraries load when needed. */
export async function readStudentFile(file: File): Promise<ReadResult> {
  const name = file.name.toLowerCase();
  if (file.size > 5 * MB)
    return {
      ok: false,
      error: "This file is too big. Please keep it to 5 MB.",
    };
  try {
    if (name.endsWith(".xlsx")) {
      const { readSheet } = await import("read-excel-file/browser");
      return studentsFromRows((await readSheet(file)) as unknown[][]);
    }
    if (name.endsWith(".csv")) {
      const { default: Papa } = await import("papaparse");
      const parsed = Papa.parse<string[]>(decode(await file.arrayBuffer()), {
        skipEmptyLines: "greedy",
      });
      return studentsFromRows(parsed.data);
    }
  } catch (e) {
    console.error("[certificates] couldn't read the file", e);
    return {
      ok: false,
      error:
        "We couldn't read this file. Please open it in Excel or Google Sheets, save it again as .xlsx or .csv, and retry.",
    };
  }
  return {
    ok: false,
    error: name.endsWith(".xls")
      ? "This is an older Excel file. Please open it and choose Save As, Excel Workbook (.xlsx)."
      : "Please choose an Excel (.xlsx) or CSV file.",
  };
}

/** CSVs saved by older Excel versions aren't UTF-8. */
function decode(bytes: ArrayBuffer) {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return new TextDecoder("windows-1252").decode(bytes);
  }
}

/**
 * The school's logo as a PNG no bigger than print needs (34 x 20 mm), with
 * phone photos turned the right way up.
 */
export async function readLogo(file: File): Promise<Uint8Array | null> {
  if (!["image/png", "image/jpeg"].includes(file.type) || file.size > 10 * MB)
    return null;
  try {
    const image = await createImageBitmap(file);
    const scale = Math.min(1, 800 / image.width, 480 / image.height);
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    canvas
      .getContext("2d")!
      .drawImage(image, 0, 0, canvas.width, canvas.height);
    image.close();
    const blob = await new Promise<Blob | null>((done) =>
      canvas.toBlob(done, "image/png"),
    );
    return blob && new Uint8Array(await blob.arrayBuffer());
  } catch {
    return null;
  }
}

let files: Promise<CertificateFiles> | undefined;

/** The certificate's fonts and photo, downloaded once. */
export function certificateFiles() {
  files ??= load().catch((e) => {
    files = undefined;
    throw e;
  });
  return files;
}

async function load(): Promise<CertificateFiles> {
  const get = async (name: string) => {
    const res = await fetch(`/certificates/${name}`);
    if (!res.ok) throw new Error(`${name}: ${res.status}`);
    return res.arrayBuffer();
  };
  const [anton, kaushan, mona400, mona700, mona800, photo] = await Promise.all([
    get("anton.ttf"),
    get("kaushan-script.ttf"),
    get("mona-sans-400.ttf"),
    get("mona-sans-700.ttf"),
    get("mona-sans-800.ttf"),
    get("revant.png"),
  ]);
  return { anton, kaushan, mona400, mona700, mona800, photo };
}

export function download(data: BlobPart, type: string, name: string) {
  const url = URL.createObjectURL(new Blob([data], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

/** Safe on every computer: letters, numbers and dashes. */
export const fileName = (...parts: string[]) =>
  parts
    .join("-")
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100);

export const SAMPLE_LIST =
  "Name,Class,Section\r\nAarav Sharma,5,A\r\nDiya Patel,5,B\r\n";
