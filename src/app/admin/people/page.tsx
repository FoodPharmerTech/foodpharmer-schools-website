import { Download } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { PersonActions } from "@/components/admin/admin-forms";
import {
  Card,
  DownloadLink,
  Empty,
  FilterSelect,
  PageTitle,
  SearchBar,
  Tag,
} from "@/components/admin/admin-ui";
import { FormSkeleton } from "@/components/account/signup-start";
import { roleLabel } from "@/content/registration";
import { formatMobile } from "@/lib/admin/answers";
import { dateIST } from "@/lib/admin/csv";
import {
  type PeopleFilter,
  type SearchParams,
  listPeople,
  param,
} from "@/lib/admin/data";
import { requireAdmin } from "@/lib/auth/account";

export const metadata = { title: "People" };

const filters: { value: PeopleFilter; label: string; about: string }[] = [
  { value: "all", label: "Everyone", about: "Everyone who has signed up." },
  {
    value: "no-school",
    label: "No school yet",
    about:
      "Confirmed their number but didn't join or register a school. Worth a call.",
  },
  {
    value: "unconfirmed",
    label: "Didn't confirm number",
    about:
      "Started sign-up but never typed the WhatsApp code. They can't log in until they sign up again.",
  },
  {
    value: "off",
    label: "Switched off",
    about: "Accounts the team switched off. They can't log in.",
  },
];

export default function PeoplePage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  return (
    <Suspense fallback={<FormSkeleton rows={5} />}>
      <People searchParams={searchParams} />
    </Suspense>
  );
}

async function People({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  await requireAdmin();
  const sp = await searchParams;
  const q = param(sp, "q");
  const filter =
    filters.find((f) => f.value === param(sp, "show")) ?? filters[0];
  const people = await listPeople({ q, show: filter.value });

  return (
    <div>
      <PageTitle
        title="People"
        actions={
          <DownloadLink href="/admin/export/people.csv">
            <Download aria-hidden className="size-4" /> Download all (Excel)
          </DownloadLink>
        }
      >
        {filter.about} {people.length}{" "}
        {people.length === 1 ? "person" : "people"}
        {q ? (people.length === 1 ? " matches" : " match") : ""}.
      </PageTitle>

      <SearchBar
        action="/admin/people"
        q={q}
        placeholder="Name, email, mobile or school"
      >
        <FilterSelect
          name="show"
          label="Show"
          value={filter.value}
          options={filters}
        />
      </SearchBar>

      {people.length ? (
        <Card className="p-0 sm:p-0">
          <ul className="divide-y divide-line">
            {people.map((p) => (
              <li key={p.id} className="grid gap-1.5 px-5 py-4">
                <p className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold">{p.full_name}</span>
                  <span className="text-ink-muted">
                    {roleLabel(p.role) || p.role}
                  </span>
                  {!p.phone_verified_at && (
                    <Tag tone="warn">Number not confirmed</Tag>
                  )}
                  {!p.is_active && <Tag tone="off">Switched off</Tag>}
                </p>
                <p className="text-sm text-ink-soft">
                  {p.school_id && p.schools ? (
                    <Link
                      href={`/admin/schools/${p.school_id}`}
                      className="font-semibold text-ink underline decoration-ink/30 underline-offset-4"
                    >
                      {p.schools.name}, {p.schools.city}
                    </Link>
                  ) : (
                    <span>
                      No school yet
                      {p.school_name_input
                        ? ` (typed “${p.school_name_input}” at sign-up)`
                        : ""}
                    </span>
                  )}
                </p>
                <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-soft">
                  <a
                    href={`tel:+91${p.phone}`}
                    className="underline decoration-ink/30 underline-offset-4"
                  >
                    {formatMobile(p.phone)}
                  </a>
                  <a
                    href={`mailto:${p.email}`}
                    className="break-all underline decoration-ink/30 underline-offset-4"
                  >
                    {p.email}
                  </a>
                  <span className="text-ink-muted">
                    Signed up {dateIST(p.created_at)}
                  </span>
                </p>
                {p.phone_verified_at && (
                  <PersonActions
                    id={p.id}
                    name={p.full_name}
                    schoolName={p.school_id ? p.schools?.name : undefined}
                    active={p.is_active}
                  />
                )}
              </li>
            ))}
          </ul>
        </Card>
      ) : (
        <Empty>
          {q ? "No one matches. Try fewer words." : "No one here yet."}
        </Empty>
      )}
    </div>
  );
}
