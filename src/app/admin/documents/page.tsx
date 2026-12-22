import { Suspense } from "react";
import { Card, PageTitle } from "@/components/admin/admin-ui";
import { DeleteDoc, DocUpload } from "@/components/admin/doc-upload";
import { FormSkeleton } from "@/components/account/signup-start";
import { FolderArt } from "@/components/dashboard/art";
import { requireAdmin } from "@/lib/auth/account";
import { DOC_FOLDERS, fileKind, fileSize, folderTone } from "@/lib/docs";
import { allDocs } from "@/lib/docs-data";

export const metadata = { title: "School documents" };

export default function DocumentsAdminPage() {
  return (
    <Suspense fallback={<FormSkeleton rows={4} />}>
      <DocList />
    </Suspense>
  );
}

async function DocList() {
  await requireAdmin();
  const docs = await allDocs();
  return (
    <div className="grid gap-8">
      <PageTitle title="School documents">
        Files every school can download once their Teacher&rsquo;s Training
        Session is marked done. Uploads show to schools straight away.
      </PageTitle>
      {DOC_FOLDERS.map((f) => {
        const files = docs.filter((d) => d.folder === f.key);
        return (
          <section key={f.key}>
            <div className="mb-3 flex items-center gap-3">
              <FolderArt tone={folderTone[f.key]} className="w-11" />
              <div>
                <h2 className="font-display text-xl font-medium text-ink">
                  {f.title}{" "}
                  <span className="font-sans text-base font-normal text-ink-muted">
                    ({files.length})
                  </span>
                </h2>
                <p className="text-sm text-ink-muted">{f.body}</p>
              </div>
            </div>
            <Card className="p-0 sm:p-0">
              {files.length > 0 && (
                <ul className="divide-y divide-line border-b border-line">
                  {files.map((d) => (
                    <li
                      key={d.id}
                      className="flex flex-wrap items-center justify-between gap-3 px-5 py-3"
                    >
                      <span className="min-w-0">
                        <a
                          href={`/api/docs/${d.id}?view=1`}
                          target="_blank"
                          rel="noreferrer"
                          className="font-semibold break-words text-ink underline decoration-ink/20 underline-offset-4 hover:decoration-ink"
                        >
                          {d.title}
                        </a>
                        <span className="block text-sm text-ink-muted">
                          {fileKind(d.file_name)}, {fileSize(d.size_bytes)}
                        </span>
                      </span>
                      <DeleteDoc id={d.id} title={d.title} />
                    </li>
                  ))}
                </ul>
              )}
              <DocUpload folder={f.key} />
            </Card>
          </section>
        );
      })}
    </div>
  );
}
