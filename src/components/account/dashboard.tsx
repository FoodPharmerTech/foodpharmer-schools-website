import { School } from "lucide-react";
import { redirect } from "next/navigation";
import { FormCard } from "@/components/account/account-shell";
import {
  CertificatesStep,
  DocsStep,
  VideoStep,
} from "@/components/dashboard/steps";
import { JourneyProgress } from "@/components/dashboard/journey";
import { greeting, journeyStates, nextAction } from "@/lib/journey";
import {
  ChangePassword,
  LogOutButton,
} from "@/components/account/account-buttons";
import { ButtonLink } from "@/components/brand/button";
import { TrainingCard } from "@/components/training/training-card";
import { roleLabel, schoolLeaderRoles } from "@/content/registration";
import { getAccount } from "@/lib/auth/account";
import { schoolPlace } from "@/lib/school-match";
import { createAdminClient } from "@/lib/supabase/admin";
import { latestTraining } from "@/lib/training-data";
import { schoolClassDays } from "@/lib/class-days-data";
import { schoolCertificates } from "@/lib/certificates-data";

const joinedOn = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  day: "numeric",
  month: "short",
  year: "numeric",
});

/**
 * First version of the school dashboard: confirms sign-up worked and shows
 * what comes next. School leaders also see who from their school has joined
 * (names and roles only, never contact details). Reads cookies, so it must
 * render inside <Suspense>.
 */
export async function Dashboard() {
  const account = await getAccount();
  if (!account) redirect("/login");
  if (account.accountType === "admin") redirect("/admin");

  const db = createAdminClient();
  const schoolId = account.schoolId;
  const isLeader = schoolLeaderRoles.includes(account.role);
  // Everything at once: one round trip to the database, not four.
  const [school, staff, training, classDays, certificates] = schoolId
    ? await Promise.all([
        db
          .from("schools")
          .select("name, area, city, pincode, status")
          .eq("id", schoolId)
          .single()
          .then((r) => r.data),
        isLeader
          ? db
              .from("profiles")
              .select("id, full_name, role, joined_school_at")
              .eq("school_id", schoolId)
              .neq("id", account.id)
              .not("phone_verified_at", "is", null)
              .order("joined_school_at", { ascending: false })
              .then((r) => r.data ?? [])
          : Promise.resolve([]),
        latestTraining(schoolId),
        schoolClassDays(schoolId),
        schoolCertificates(schoolId),
      ])
    : [null, [], null, [], { blocked: false, days: [] }];
  const firstName = account.name.split(" ")[0];
  const status = school?.status;
  const steps = journeyStates(training, classDays, certificates);
  const nextLine = nextAction(steps, training, classDays);

  return (
    <div className="grid gap-8">
      <header className="grid gap-5">
        <div className="grid gap-2">
          <h1 className="font-display text-[clamp(2rem,5.5vw,2.9rem)] leading-[1.08] font-medium tracking-[-0.015em] text-balance">
            {greeting()}, {firstName}
          </h1>
          {school ? (
            <p className="flex flex-wrap items-center gap-x-2 text-[17px] text-ink-soft">
              <School aria-hidden className="size-4.5 text-ink-muted" />
              <span className="font-semibold text-ink">{school.name}</span>
              <span className="text-ink-muted">{schoolPlace(school)}</span>
            </p>
          ) : (
            <p className="text-[17px] text-ink-soft">You&rsquo;re logged in.</p>
          )}
          {school && account.registeredSchool && status === "registered" && (
            <p className="text-[15px] text-ink-muted">
              Your school is registered. Our team will call you to confirm the
              details.
            </p>
          )}
        </div>
        {school && <JourneyProgress states={steps} next={nextLine} />}
      </header>

      {!school && (
        <FormCard className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[17px] text-ink-soft">
            Your account isn&rsquo;t linked to a school yet.
          </p>
          <ButtonLink href="/signup/school" variant="mustard">
            Find or register your school
          </ButtonLink>
        </FormCard>
      )}

      {school && (
        <section aria-labelledby="journey">
          <h2 id="journey" className="sr-only">
            Your steps
          </h2>
          <ol className="grid">
            <TrainingCard
              training={training}
              classDays={classDays}
              state={steps[0]}
            />
            <DocsStep state={steps[1]} />
            <VideoStep state={steps[2]} days={classDays} />
            <CertificatesStep state={steps[3]} blocked={certificates.blocked} />
          </ol>
        </section>
      )}

      {school && isLeader && (
        <section aria-labelledby="staff-joined">
          <h2
            id="staff-joined"
            className="mb-3 font-display text-xl font-medium text-ink"
          >
            Staff who have joined
          </h2>
          {staff.length ? (
            <ul className="divide-y divide-line rounded-card border border-line bg-paper">
              {staff.map((p) => (
                <li
                  key={p.id}
                  className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-5 py-4"
                >
                  <span>
                    <span className="font-semibold text-ink">
                      {p.full_name}
                    </span>
                    <span className="text-ink-muted">
                      {" "}
                      · {roleLabel(p.role)}
                    </span>
                  </span>
                  {p.joined_school_at && (
                    <span className="text-sm text-ink-muted">
                      Joined {joinedOn.format(new Date(p.joined_school_at))}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p className="rounded-card border border-line bg-paper px-5 py-4 text-[15px] text-ink-soft">
              No one else from your school has joined yet. When colleagues sign
              up and choose your school, they&rsquo;ll appear here.
            </p>
          )}
          {staff.length > 0 && (
            <p className="mt-3 text-sm text-ink-muted">
              Don&rsquo;t know someone here? Tell us and we&rsquo;ll remove
              them.
            </p>
          )}
        </section>
      )}

      <details className="rounded-card border border-line bg-paper p-5 [&[open]>summary]:mb-4">
        <summary className="cursor-pointer font-semibold text-ink">
          Change your password
        </summary>
        <ChangePassword />
      </details>

      <LogOutButton />
    </div>
  );
}
