import { Check, Lock } from "lucide-react";
import { redirect } from "next/navigation";
import { AccountHeading, FormCard } from "@/components/account/account-shell";
import {
  ChangePassword,
  LogOutButton,
} from "@/components/account/account-buttons";
import { ButtonLink } from "@/components/brand/button";
import { TrainingCard } from "@/components/training/training-card";
import { ClassDaysCard } from "@/components/class-days/class-days-card";
import { roleLabel, schoolLeaderRoles } from "@/content/registration";
import { getAccount } from "@/lib/auth/account";
import { schoolPlace } from "@/lib/school-match";
import { createAdminClient } from "@/lib/supabase/admin";
import { latestTraining } from "@/lib/training-data";
import { schoolClassDays } from "@/lib/class-days-data";

const laterSteps = [
  {
    title: "Share the parent QR code",
    body: "Families scan it to watch the video at home.",
  },
];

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
  const school = account.schoolId
    ? (
        await db
          .from("schools")
          .select("name, area, city, pincode")
          .eq("id", account.schoolId)
          .single()
      ).data
    : null;

  const isLeader = schoolLeaderRoles.includes(account.role);
  const staff =
    school && isLeader
      ? ((
          await db
            .from("profiles")
            .select("id, full_name, role, joined_school_at")
            .eq("school_id", account.schoolId!)
            .neq("id", account.id)
            .not("phone_verified_at", "is", null)
            .order("joined_school_at", { ascending: false })
        ).data ?? [])
      : [];

  const [training, classDays] = school
    ? await Promise.all([
        latestTraining(account.schoolId!),
        schoolClassDays(account.schoolId!),
      ])
    : [null, []];
  const trainingBooked = Boolean(
    training?.confirmed_start &&
    ["confirmed", "completed"].includes(training.status),
  );
  const firstName = account.name.split(" ")[0];

  return (
    <div className="grid gap-8">
      <AccountHeading eyebrow="Your school" title={`Welcome, ${firstName}`}>
        {school
          ? account.registeredSchool
            ? `${school.name} is registered. Our team will call you to confirm the details.`
            : `You've joined ${school.name}.`
          : "You're logged in."}
      </AccountHeading>

      {school ? (
        <FormCard>
          <div className="flex items-start gap-4">
            <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-leaf text-paper">
              <Check aria-hidden className="size-5" />
            </span>
            <div>
              <p className="font-display text-2xl font-medium">{school.name}</p>
              <p className="text-ink-muted">{schoolPlace(school)}</p>
            </div>
          </div>
        </FormCard>
      ) : (
        <FormCard className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[17px] text-ink-soft">
            Your account isn&rsquo;t linked to a school yet.
          </p>
          <ButtonLink href="/signup/school" variant="mustard">
            Find or register your school
          </ButtonLink>
        </FormCard>
      )}

      {school && isLeader && (
        <section aria-labelledby="staff-joined">
          <h2 id="staff-joined" className="mb-4 eyebrow text-ink-muted">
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

      {school && (
        <section aria-labelledby="next-steps">
          <h2 id="next-steps" className="mb-4 eyebrow text-ink-muted">
            What happens next
          </h2>
          <ol className="grid gap-3">
            <li>
              <TrainingCard training={training} />
            </li>
            <li>
              <ClassDaysCard days={classDays} trainingBooked={trainingBooked} />
            </li>
            {laterSteps.map((s, i) => (
              <li
                key={s.title}
                className="flex items-start gap-4 rounded-card border border-line bg-paper p-5"
              >
                <span className="font-sans text-sm text-mustard-ink tabular-nums">
                  0{i + 3}
                </span>
                <div className="flex-1">
                  <p className="font-semibold text-ink">{s.title}</p>
                  <p className="mt-1 text-[15px] text-ink-soft">{s.body}</p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs text-ink-muted">
                  <Lock aria-hidden className="size-3.5" /> Soon
                </span>
              </li>
            ))}
          </ol>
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
