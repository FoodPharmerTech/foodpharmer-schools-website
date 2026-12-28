import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PersonActions, SchoolEditor } from "@/components/admin/admin-forms";
import {
  Card,
  Empty,
  PageTitle,
  SectionTitle,
  StatusBadge,
  Tag,
} from "@/components/admin/admin-ui";
import { FormSkeleton } from "@/components/account/signup-start";
import { roleLabel } from "@/content/registration";
import { formatMobile, schoolAnswerGroups } from "@/lib/admin/answers";
import { dateIST, dateTimeIST } from "@/lib/admin/csv";
import { getSchool } from "@/lib/admin/data";
import { requireAdmin } from "@/lib/auth/account";
import { BookForSchool } from "@/components/admin/training-actions";
import { TrainingItem } from "@/components/admin/training-item";
import { latestTraining } from "@/lib/training-data";
import { googleConnection } from "@/lib/google";
import { schoolClassDays } from "@/lib/class-days-data";
import { ClassDayItem } from "@/components/admin/class-day-item";
import { AddClassDay } from "@/components/admin/class-day-actions";
import { SchoolCertificates } from "@/components/admin/school-certificates";
import { schoolCertificates } from "@/lib/certificates-data";
import { schoolPlace } from "@/lib/school-match";

export const metadata = { title: "School" };

export default function SchoolPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<FormSkeleton rows={5} />}>
      <School params={params} />
    </Suspense>
  );
}

async function School({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const school = await getSchool(id);
  if (!school) notFound();
  const [training, google, classDays, certificates] = await Promise.all([
    latestTraining(school.id),
    googleConnection().catch(() => null),
    schoolClassDays(school.id),
    schoolCertificates(school.id),
  ]);
  const trainingOpen =
    training &&
    ["requested", "team_proposed", "confirmed", "completed"].includes(
      training.status,
    );

  const groups = schoolAnswerGroups({ ...school.details, ...school.contacts });
  const registrant = school.staff.find((p) => p.id === school.created_by);

  return (
    <div className="grid gap-8">
      <div>
        <Link
          href="/admin/schools"
          className="mb-4 inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink"
        >
          <ArrowLeft aria-hidden className="size-4" /> All schools
        </Link>
        <PageTitle
          title={school.name}
          actions={<StatusBadge status={school.status} />}
        >
          {schoolPlace(school)}, {school.state}. Registered{" "}
          {dateTimeIST(school.created_at)}
          {registrant ? ` by ${registrant.full_name}` : ""}.
        </PageTitle>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_22rem] lg:items-start">
        <div className="grid gap-8">
          {groups.map((g) => (
            <section key={g.title}>
              <SectionTitle>{g.title}</SectionTitle>
              <Card>
                <dl className="grid gap-4 sm:grid-cols-2">
                  {g.answers.map((a) => (
                    <div
                      key={a.key}
                      className={
                        a.key === "notes" || a.value.length > 60
                          ? "sm:col-span-2"
                          : undefined
                      }
                    >
                      <dt className="text-sm text-ink-muted">{a.label}</dt>
                      <dd className="mt-0.5 break-words whitespace-pre-line text-ink">
                        {/^\+91 \d{5} \d{5}$/.test(a.value) ? (
                          <a
                            href={`tel:${a.value.replace(/\s/g, "")}`}
                            className="underline decoration-ink/30 underline-offset-4"
                          >
                            {a.value}
                          </a>
                        ) : a.value.includes("@") && !a.value.includes(" ") ? (
                          <a
                            href={`mailto:${a.value}`}
                            className="underline decoration-ink/30 underline-offset-4"
                          >
                            {a.value}
                          </a>
                        ) : (
                          a.value
                        )}
                      </dd>
                    </div>
                  ))}
                </dl>
              </Card>
            </section>
          ))}

          <section>
            <SectionTitle>People linked to this school</SectionTitle>
            {school.staff.length ? (
              <Card className="p-0 sm:p-0">
                <ul className="divide-y divide-line">
                  {school.staff.map((p) => (
                    <li key={p.id} className="grid gap-1.5 px-5 py-4">
                      <p className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold">{p.full_name}</span>
                        <span className="text-ink-muted">
                          {roleLabel(p.role) || p.role}
                        </span>
                        {p.registered_school && <Tag>Registered it</Tag>}
                        {!p.phone_verified_at && (
                          <Tag tone="warn">Email not confirmed</Tag>
                        )}
                        {!p.is_active && <Tag tone="off">Switched off</Tag>}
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
                        {p.joined_school_at && (
                          <span className="text-ink-muted">
                            Joined {dateIST(p.joined_school_at)}
                          </span>
                        )}
                      </p>
                      <PersonActions
                        id={p.id}
                        name={p.full_name}
                        schoolName={school.name}
                        active={p.is_active}
                      />
                    </li>
                  ))}
                </ul>
              </Card>
            ) : (
              <Empty>No one is linked to this school.</Empty>
            )}
          </section>
        </div>

        <aside className="order-first grid gap-8 lg:sticky lg:top-6 lg:order-none">
          <section>
            <SectionTitle>Teacher&rsquo;s Training Session</SectionTitle>
            {trainingOpen ? (
              <Card className="p-0 sm:p-0">
                <TrainingItem
                  training={training}
                  google={Boolean(google)}
                  classDays={classDays}
                />
              </Card>
            ) : (
              <Card className="grid gap-3">
                <p className="text-[15px] text-ink-soft">
                  {training?.status === "cancelled"
                    ? "The last booking was cancelled."
                    : "This school hasn't asked for a session yet."}
                </p>
                <BookForSchool schoolId={school.id} google={Boolean(google)} />
              </Card>
            )}
          </section>
          <section>
            <SectionTitle>Class days</SectionTitle>
            <Card className="grid gap-0 p-0 sm:p-0">
              {classDays.length > 0 && (
                <ul className="divide-y divide-line border-b border-line">
                  {classDays.map((d) => (
                    <li key={d.id}>
                      <ClassDayItem day={d} />
                    </li>
                  ))}
                </ul>
              )}
              <div className="grid gap-3 p-5">
                {classDays.length === 0 && (
                  <p className="text-[15px] text-ink-soft">
                    No class days yet.
                  </p>
                )}
                <AddClassDay schoolId={school.id} />
              </div>
            </Card>
          </section>
          <section>
            <SectionTitle>Certificates</SectionTitle>
            <Card className="p-0 sm:p-0">
              <SchoolCertificates schoolId={school.id} data={certificates} />
            </Card>
          </section>
          <section>
            <SectionTitle>Team</SectionTitle>
            <Card>
              <SchoolEditor
                key={school.status}
                id={school.id}
                status={school.status}
                notes={school.admin_notes ?? ""}
              />
            </Card>
          </section>
        </aside>
      </div>
    </div>
  );
}
