"use client";

import { Download, Eye } from "lucide-react";
import { useState } from "react";
import { FolderArt } from "@/components/dashboard/art";
import { cn } from "@/lib/cn";
import {
  DOC_FOLDERS,
  type DocFolder,
  fileKind,
  fileSize,
  folderTone,
} from "@/lib/docs";

type Doc = {
  id: string;
  folder: DocFolder;
  title: string;
  file_name: string;
  size_bytes: number;
};

/** Three folders; opening one shows its files to view or download. */
export function DocFolders({
  docs,
  initial = "guidebook",
}: {
  docs: Doc[];
  initial?: DocFolder;
}) {
  const [open, setOpen] = useState<DocFolder>(initial);
  const current = DOC_FOLDERS.find((f) => f.key === open)!;
  const files = docs.filter((d) => d.folder === open);

  return (
    <div className="grid gap-6">
      <div
        role="tablist"
        aria-label="Folders"
        className="grid grid-cols-3 gap-3 sm:gap-4"
      >
        {DOC_FOLDERS.map((f) => {
          const count = docs.filter((d) => d.folder === f.key).length;
          const active = f.key === open;
          return (
            <button
              key={f.key}
              type="button"
              role="tab"
              id={`tab-${f.key}`}
              aria-selected={active}
              aria-controls="folder-panel"
              onClick={() => setOpen(f.key)}
              className={cn(
                "group grid justify-items-center gap-2 rounded-card border-2 px-2 pt-4 pb-3 text-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
                active
                  ? "border-ink bg-paper"
                  : "border-transparent hover:bg-paper",
              )}
            >
              <FolderArt
                tone={folderTone[f.key]}
                open={active}
                className="w-16 sm:w-24"
              />
              <span className="text-[15px] leading-tight font-semibold text-ink">
                {f.title}
              </span>
              <span className="text-xs text-ink-muted">
                {count === 1 ? "1 file" : `${count} files`}
              </span>
            </button>
          );
        })}
      </div>

      <section
        id="folder-panel"
        role="tabpanel"
        aria-labelledby={`tab-${open}`}
        key={open}
        className="rounded-card border border-line bg-paper motion-safe:animate-rise"
      >
        <header className="border-b border-line px-5 py-4">
          <h2 className="font-display text-2xl font-medium text-ink">
            {current.title}
          </h2>
          <p className="text-[15px] text-ink-soft">{current.body}</p>
        </header>
        {files.length ? (
          <ul className="divide-y divide-line">
            {files.map((d) => (
              <li
                key={d.id}
                className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-4"
              >
                <span className="grid h-12 w-10 shrink-0 place-items-end rounded-sm border border-line bg-cream pb-1.5 text-[10px] font-bold tracking-wide text-ink-soft [clip-path:polygon(0_0,70%_0,100%_22%,100%_100%,0_100%)]">
                  <span className="w-full text-center">
                    {fileKind(d.file_name)}
                  </span>
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold break-words text-ink">
                    {d.title}
                  </span>
                  <span className="text-sm text-ink-muted">
                    {fileSize(d.size_bytes)}
                  </span>
                </span>
                <span className="flex gap-2">
                  <a
                    href={`/api/docs/${d.id}?view=1`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-11 items-center gap-1.5 rounded-card border border-line px-3 text-sm font-semibold text-ink hover:border-ink"
                  >
                    <Eye aria-hidden className="size-4" /> Open
                  </a>
                  <a
                    href={`/api/docs/${d.id}`}
                    className="inline-flex h-11 items-center gap-1.5 rounded-card bg-ink px-3 text-sm font-semibold text-paper hover:bg-ink-soft"
                  >
                    <Download aria-hidden className="size-4" /> Download
                  </a>
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="px-5 py-8 text-[15px] text-ink-soft">
            We&rsquo;re adding the files for this folder. They&rsquo;ll be here
            well before your class day.
          </p>
        )}
      </section>
    </div>
  );
}
