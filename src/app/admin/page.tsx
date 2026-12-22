import { Suspense } from "react";
import {
  Card,
  Empty,
  PageTitle,
  SectionTitle,
  StatusBadge,
  TextLink,
} from "@/components/admin/admin-ui";
import { FormSkeleton } from "@/components/account/signup-start";
import { LogOutButton } from "@/components/account/account-buttons";
import { schoolStatuses } from "@/content/registration";
import { dateIST } from "@/lib/admin/csv";
import { listSchools, overview } from "@/lib/admin/data";
import { requireAdmin } from "@/lib/auth/account";
import { allTrainings } from "@/lib/training-data";
import { allClassDays, needsChecking } from "@/lib/class-days-data";
import { todayIST } from "@/lib/training";
import { ArrowRight } from "lucide-react";
import { schoolPlace } from "@/lib/school-match";
import Link from "next/link";

export const metadata = { title: "Overview" };

export default function AdminHome() {
  return (
    <Suspense fallback={<FormSkeleton rows={4} />}>
      <Overview />
    </Suspense>
  );
}

async function Overview() {
  const me = await requireAdmin();
  const [stats, schools, trainings, classDays] = await Promise.all([
    overview(),
    listSchools(),
    allTrainings(),
    allClassDays(),
  ]);
  const today = todayIST();
  const classToday = classDays.filter(
    (d) => d.status === "scheduled" && d.class_date === today,
  ).length;
  const toCheck = classDays.filter((d) => needsChecking(d, today)).length;
  const waiting = trainings.filter((t) => t.status === "requested").length;
  const noLink = trainings.filter(
    (t) => t.status === "confirmed" && !t.meet_link,
  ).length;
  const recent = schools.slice(0, 6);

  const tiles = [
    {
      label: "Schools registered",
      value: stats.schools,
      note: `${stats.schoolsThisWeek} this week`,
      href: "/admin/schools",
    },
    {
      label: "Staff accounts",
      value: stats.staff,
      note: `${stats.staffThisWeek} this week`,
      href: "/admin/people",
    },
    {
      label: "Signed up, no school yet",
      value: stats.noSchool,
      note: "Worth a call",
      href: "/admin/people?show=no-school",
    },
    {
      label: "Didn't confirm their number",
      value: stats.unconfirmed,
      note: "Started sign-up, stopped",
      href: "/admin/people?show=unconfirmed",
    },
  ];

  return (
    <div className="grid gap-8">
      <PageTitle title={`Hello, ${me.name.split(" ")[0]}`}>
        Everything schools have sent us, in one place.
      </PageTitle>

      {(waiting > 0 || noLink > 0) && (
        <Link
          href="/admin/training"
          className="flex items-center justify-between gap-4 rounded-card border-2 border-mustard bg-mustard-wash px-5 py-4 font-semibold text-ink hover:bg-mustard/30"
        >
          <span>
            {[
              waiting > 0 &&
                `${waiting} training ${waiting === 1 ? "request is" : "requests are"} waiting for you`,
              noLink > 0 &&
                `${noLink} booked ${noLink === 1 ? "session needs" : "sessions need"} a Meet link`,
            ]
              .filter(Boolean)
              .join(" · ")}
          </span>
          <ArrowRight aria-hidden className="size-5 shrink-0" />
        </Link>
      )}

      {(classToday > 0 || toCheck > 0) && (
        <Link
          href="/admin/class-days"
          className="flex items-center justify-between gap-4 rounded-card border-2 border-mustard bg-mustard-wash px-5 py-4 font-semibold text-ink hover:bg-mustard/30"
        >
          <span>
            {[
              classToday > 0 &&
                `${classToday} class ${classToday === 1 ? "day is" : "days are"} today`,
              toCheck > 0 &&
                `${toCheck} class ${toCheck === 1 ? "day has" : "days have"} passed: check if held`,
            ]
              .filter(Boolean)
              .join(" · ")}
          </span>
          <ArrowRight aria-hidden className="size-5 shrink-0" />
        </Link>
      )}

      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {tiles.map((t) => (
          <li key={t.label}>
            <Link
              href={t.href}
              className="block h-full rounded-card border border-line bg-paper p-4 transition-colors hover:border-ink/40 sm:p-5"
            >
              <p className="font-display text-4xl font-medium tabular-nums">
                {t.value}
              </p>
              <p className="mt-1 text-[15px] font-semibold text-ink">
                {t.label}
              </p>
              <p className="mt-0.5 text-sm text-ink-muted">{t.note}</p>
            </Link>
          </li>
        ))}
      </ul>

      <section>
        <SectionTitle>Schools by stage</SectionTitle>
        <Card className="p-0 sm:p-0">
          <ul className="divide-y divide-line">
            {schoolStatuses.map((s) => (
              <li key={s.value}>
                <Link
                  href={`/admin/schools?status=${s.value}`}
                  className="flex items-center justify-between gap-4 px-5 py-3 hover:bg-cream/60"
                >
                  <StatusBadge status={s.value} />
                  <span className="font-semibold tabular-nums">
                    {stats.byStatus.get(s.value) ?? 0}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      </section>

      <section>
        <div className="mb-3 flex items-baseline justify-between gap-4">
          <SectionTitle>Newest schools</SectionTitle>
          {schools.length > recent.length && (
            <TextLink href="/admin/schools">See all</TextLink>
          )}
        </div>
        {recent.length ? (
          <Card className="p-0 sm:p-0">
            <ul className="divide-y divide-line">
              {recent.map((s) => (
                <li key={s.id}>
                  <Link
                    href={`/admin/schools/${s.id}`}
                    className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-5 py-4 hover:bg-cream/60"
                  >
                    <span className="min-w-0">
                      <span className="block font-semibold text-ink">
                        {s.name}
                      </span>
                      <span className="block text-sm text-ink-muted">
                        {schoolPlace(s)} · {dateIST(s.created_at)}
                      </span>
                    </span>
                    <StatusBadge status={s.status} />
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
        ) : (
          <Empty>No schools have registered yet.</Empty>
        )}
      </section>

      <LogOutButton />
    </div>
  );
}
