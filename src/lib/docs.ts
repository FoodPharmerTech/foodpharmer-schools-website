/** School documents: the three folders, shared by the browser and server. */
export const DOC_FOLDERS = [
  {
    key: "guidebook",
    title: "Teacher guidebook",
    body: "How to run the class, minute by minute.",
  },
  {
    key: "worksheets",
    title: "Worksheets",
    body: "Print one for each student for the activities.",
  },
  {
    key: "mission",
    title: "Take-home mission",
    body: "A label-reading task students do with their family.",
  },
] as const;

export type DocFolder = (typeof DOC_FOLDERS)[number]["key"];
export const isDocFolder = (v: unknown): v is DocFolder =>
  DOC_FOLDERS.some((f) => f.key === v);

/** Folder colours in the drawings (brand tokens). */
export const folderTone = {
  guidebook: "mustard",
  worksheets: "leaf",
  mission: "turmeric",
} as const satisfies Record<DocFolder, "mustard" | "leaf" | "turmeric">;

export const DOC_MAX_BYTES = 50 * 1024 * 1024;
export const DOC_TYPES =
  ".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.png,.jpg,.jpeg,.zip";

export function fileSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

/** "PDF", "DOCX"… from a file name. */
export const fileKind = (name: string) =>
  (name.split(".").pop() ?? "file").toUpperCase().slice(0, 4);
