import { Suspense } from "react";
import {
  Card,
  Empty,
  PageTitle,
  SectionTitle,
} from "@/components/admin/admin-ui";
import { ClassDayItem, classDayState } from "@/components/admin/class-day-item";
import { FormSkeleton } from "@/components/account/signup-start";
import { requireAdmin } from "@/lib/auth/account";
import { allClassDays, type ClassDayWithSchool } from "@/lib/class-days-data";

export const metadata = { title: "Class days" };

export default function ClassDaysAdminPage() {
  return (
    <Suspense fallback={<FormSkeleton rows={4} />}>
      <ClassDayList />
    </Suspense>
  );
}

async function ClassDayList() {
  await requireAdmin();
  const all = await allClassDays();
  const by = (state: string) => all.filter((d) => classDayState(d) === state);
  const newestFirst = (list: ClassDayWithSchool[]) => [...list].reverse();
  const groups = [
    { title: "Today", items: by("today"), empty: "No class days today." },
    {
      title: "Date passed: was it held?",
      items: newestFirst(by("check")),
      empty: "Nothing to check.",
      hint: "Call the school, then mark the day held or change its date.",
    },
    {
      title: "Coming up",
      items: by("upcoming"),
      empty: "Nothing planned yet.",
    },
    { title: "Held", items: newestFirst(by("held")), empty: "None yet." },
    {
      title: "Cancelled",
      items: newestFirst(by("cancelled")),
      empty: "Nothing cancelled.",
    },
  ];

  return (
    <div className="grid gap-8">
      <PageTitle title="Class days">
        The days schools run the class. Schools choose them when they book their
        Teacher&rsquo;s Training Session; you can add, move or cancel any of
        them. A day is marked held by itself once the class video has been
        played (80% or more).
      </PageTitle>
      {groups.map((g) => (
        <section key={g.title}>
          <SectionTitle>
            {g.title} {g.items.length > 0 && `(${g.items.length})`}
          </SectionTitle>
          {g.hint && g.items.length > 0 && (
            <p className="-mt-1 mb-3 text-sm text-ink-muted">{g.hint}</p>
          )}
          {g.items.length ? (
            <Card className="p-0 sm:p-0">
              <ul className="divide-y divide-line">
                {g.items.map((d) => (
                  <li key={d.id}>
                    <ClassDayItem
                      day={d}
                      school={
                        d.schools
                          ? {
                              id: d.school_id,
                              name: d.schools.name,
                              city: d.schools.city,
                            }
                          : null
                      }
                    />
                  </li>
                ))}
              </ul>
            </Card>
          ) : (
            <Empty>{g.empty}</Empty>
          )}
        </section>
      ))}
    </div>
  );
}
