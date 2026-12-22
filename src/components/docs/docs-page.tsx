import { redirect } from "next/navigation";
import { AccountHeading } from "@/components/account/account-shell";
import { DocFolders } from "@/components/docs/doc-folders";
import { getAccount } from "@/lib/auth/account";
import { allDocs, docsUnlocked } from "@/lib/docs-data";
import { isDocFolder } from "@/lib/docs";

/** School documents. Reads cookies: render in Suspense. */
export async function DocsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const account = await getAccount();
  if (!account) redirect("/login");
  if (account.accountType === "admin") redirect("/admin/documents");
  if (!account.schoolId) redirect("/signup/school");
  if (!(await docsUnlocked(account.schoolId))) redirect("/dashboard");
  const [docs, { folder }] = await Promise.all([allDocs(), searchParams]);
  return (
    <div className="grid gap-8">
      <AccountHeading
        eyebrow="School documents"
        title="Everything for your class"
      >
        Print what you need before your class day. Open a folder to see its
        files.
      </AccountHeading>
      <DocFolders
        docs={docs}
        initial={isDocFolder(folder) ? folder : undefined}
      />
      <a
        href="/dashboard"
        className="justify-self-start text-[15px] font-semibold text-ink underline decoration-ink/30 underline-offset-4"
      >
        Back to your dashboard
      </a>
    </div>
  );
}
