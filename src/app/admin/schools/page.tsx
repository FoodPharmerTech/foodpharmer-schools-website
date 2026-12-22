import { Download } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import {
  Card,
  DownloadLink,
  Empty,
  FilterSelect,
  PageTitle,
  SearchBar,
  StatusBadge,
} from "@/components/admin/admin-ui";
import { FormSkeleton } from "@/components/account/signup-start";
import { schoolStatuses } from "@/content/registration";
import { dateIST } from "@/lib/admin/csv";
import { type SearchParams, listSchools, param } from "@/lib/admin/data";
import { requireAdmin } from "@/lib/auth/account";
import { schoolPlace } from "@/lib/school-match";

export const metadata = { title: "Schools" };

export default function SchoolsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  return (
    <Suspense fallback={<FormSkeleton rows={5} />}>
      <Schools searchParams={searchParams} />
    </Suspense>
  );
}

async function Schools({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  await requireAdmin();
  const sp = await searchParams;
  const q = param(sp, "q");
  const status = schoolStatuses.some((s) => s.value === param(sp, "status"))
    ? param(sp, "status")
    : "";
  const schools = await listSchools({ q, status });
  const filtered = Boolean(q || status);

  return (
    <div>
      <PageTitle
        title="Schools"
        actions={
          <DownloadLink href="/admin/export/schools.csv">
            <Download aria-hidden className="size-4" /> Download all (Excel)
          </DownloadLink>
        }
      >
        {schools.length} {schools.length === 1 ? "school" : "schools"}
        {filtered
          ? schools.length === 1
            ? " matches"
            : " match"
          : " registered"}
        . Tap one to see its details and contacts.
      </PageTitle>

      <SearchBar
        action="/admin/schools"
        q={q}
        placeholder="School, city, area, state or PIN code"
      >
        <FilterSelect
          name="status"
          label="Stage"
          value={status}
          options={[{ value: "", label: "Every stage" }, ...schoolStatuses]}
        />
      </SearchBar>

      {schools.length ? (
        <Card className="p-0 sm:p-0">
          <ul className="divide-y divide-line">
            {schools.map((s) => (
              <li key={s.id}>
                <Link
                  href={`/admin/schools/${s.id}`}
                  className="grid gap-1 px-5 py-4 hover:bg-cream/60 sm:grid-cols-[1fr_auto] sm:items-center sm:gap-x-6"
                >
                  <span className="min-w-0">
                    <span className="block font-semibold text-ink">
                      {s.name}
                    </span>
                    <span className="block text-sm text-ink-muted">
                      {schoolPlace(s)}, {s.state}
                    </span>
                  </span>
                  <span className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-muted sm:justify-end">
                    <span>
                      {s.staffCount} {s.staffCount === 1 ? "person" : "people"}
                    </span>
                    <span>{dateIST(s.created_at)}</span>
                    <StatusBadge status={s.status} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      ) : (
        <Empty>
          {filtered
            ? "No schools match. Try fewer words, or every stage."
            : "No schools have registered yet."}
        </Empty>
      )}
    </div>
  );
}
