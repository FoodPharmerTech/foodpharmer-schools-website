import { Suspense } from "react";
import {
  Card,
  Empty,
  PageTitle,
  SectionTitle,
  TextLink,
} from "@/components/admin/admin-ui";
import { TrainingItem } from "@/components/admin/training-item";
import { FormSkeleton } from "@/components/account/signup-start";
import { requireAdmin } from "@/lib/auth/account";
import { googleConnection } from "@/lib/google";
import { allClassDays } from "@/lib/class-days-data";
import {
  allTrainings,
  isPostponed,
  type TrainingWithSchool,
} from "@/lib/training-data";

export const metadata = { title: "Training sessions" };

export default function TrainingPage() {
  return (
    <Suspense fallback={<FormSkeleton rows={4} />}>
      <TrainingList />
    </Suspense>
  );
}

const byStart = (a: TrainingWithSchool, b: TrainingWithSchool) =>
  a.confirmed_start! < b.confirmed_start! ? -1 : 1;

async function TrainingList() {
  await requireAdmin();
  const [all, google, classDays] = await Promise.all([
    allTrainings(),
    googleConnection().catch(() => null),
    allClassDays(),
  ]);
  const daysOf = (schoolId: string) =>
    classDays.filter((d) => d.school_id === schoolId);
  const confirmed = all.filter((t) => t.status === "confirmed");
  const groups = [
    {
      title: "Waiting for you",
      items: all.filter((t) =>
        ["requested", "team_proposed"].includes(t.status),
      ),
      empty: "No new requests.",
    },
    {
      title: "Booked",
      items: confirmed.filter((t) => !isPostponed(t)).sort(byStart),
      empty: "Nothing booked yet.",
    },
    {
      title: "Postponed",
      items: confirmed.filter(isPostponed).sort(byStart),
      empty: "No sessions have been moved.",
    },
    {
      title: "Done",
      items: all
        .filter((t) => t.status === "completed")
        .sort((a, b) => byStart(b, a)),
      empty: "No sessions done yet.",
    },
    {
      title: "Cancelled",
      items: all.filter((t) => t.status === "cancelled"),
      empty: "Nothing cancelled.",
    },
  ];

  return (
    <div className="grid gap-8">
      <PageTitle title="Teacher's Training Sessions">
        Schools offer times; confirm one, or set any time you&rsquo;ve agreed
        with them on the phone. You can change a booked time at any point and
        the school sees it straight away.
      </PageTitle>

      <p className="-mt-4 text-sm text-ink-muted">
        {google ? (
          <>
            Google Meet links and calendar invites are made automatically from{" "}
            <strong className="text-ink">{google.email}</strong>.
          </>
        ) : (
          <>
            Meet links are pasted by hand.{" "}
            <TextLink href="/admin/settings">Connect Google</TextLink> to make
            them automatically and email calendar invites.
          </>
        )}
      </p>

      {groups.map((g) => (
        <section key={g.title}>
          <SectionTitle>
            {g.title} {g.items.length > 0 && `(${g.items.length})`}
          </SectionTitle>
          {g.items.length ? (
            <Card className="p-0 sm:p-0">
              <ul className="divide-y divide-line">
                {g.items.map((t) => (
                  <li key={t.id}>
                    <TrainingItem
                      training={t}
                      google={Boolean(google)}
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
                      classDays={daysOf(t.school_id)}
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
