import { Suspense } from "react";
import {
  Card,
  Empty,
  PageTitle,
  SectionTitle,
} from "@/components/admin/admin-ui";
import { TrainingItem } from "@/components/admin/training-item";
import { FormSkeleton } from "@/components/account/signup-start";
import { requireAdmin } from "@/lib/auth/account";
import { allTrainings, type TrainingWithSchool } from "@/lib/training-data";

export const metadata = { title: "Training" };

export default function TrainingPage() {
  return (
    <Suspense fallback={<FormSkeleton rows={4} />}>
      <TrainingList />
    </Suspense>
  );
}

async function TrainingList() {
  await requireAdmin();
  const all = await allTrainings();
  const by = (s: string) => all.filter((t) => t.status === s);
  const booked = by("confirmed").sort((a, b) =>
    a.confirmed_start! < b.confirmed_start! ? -1 : 1,
  );
  const done = by("completed").sort((a, b) =>
    a.confirmed_start! > b.confirmed_start! ? -1 : 1,
  );

  return (
    <div className="grid gap-8">
      <PageTitle title="Teacher training">
        Schools offer times; confirm one and add the Google Meet link. The
        school sees it on their dashboard straight away.
      </PageTitle>

      <Group
        title="Waiting for you"
        items={by("requested")}
        empty="No new requests."
      />
      <Group title="Booked" items={booked} empty="Nothing booked yet." />
      <Group
        title="Waiting for the school"
        items={by("team_proposed")}
        hideEmpty
      />

      {(done.length > 0 || by("cancelled").length > 0) && (
        <details className="group">
          <summary className="cursor-pointer eyebrow text-ink-muted">
            Done and cancelled ({done.length + by("cancelled").length})
          </summary>
          <div className="mt-4 grid gap-8">
            <Group title="Done" items={done} hideEmpty />
            <Group title="Cancelled" items={by("cancelled")} hideEmpty />
          </div>
        </details>
      )}
    </div>
  );
}

function Group({
  title,
  items,
  empty,
  hideEmpty,
}: {
  title: string;
  items: TrainingWithSchool[];
  empty?: string;
  hideEmpty?: boolean;
}) {
  if (!items.length && hideEmpty) return null;
  return (
    <section>
      <SectionTitle>
        {title} {items.length > 0 && `(${items.length})`}
      </SectionTitle>
      {items.length ? (
        <Card className="p-0 sm:p-0">
          <ul className="divide-y divide-line">
            {items.map((t) => (
              <li key={t.id}>
                <TrainingItem
                  training={t}
                  school={
                    t.schools
                      ? {
                          id: t.school_id,
                          name: t.schools.name,
                          city: t.schools.city,
                        }
                      : null
                  }
                  requestedBy={t.profiles?.full_name}
                />
              </li>
            ))}
          </ul>
        </Card>
      ) : (
        <Empty>{empty}</Empty>
      )}
    </section>
  );
}
