import { redirect } from "next/navigation";
import { AccountHeading } from "@/components/account/account-shell";
import { ClassVideo } from "@/components/dashboard/class-video";
import { Notice } from "@/components/forms/fields";
import { getAccount } from "@/lib/auth/account";
import { schoolClassDays } from "@/lib/class-days-data";
import { LEVELS, cleanClasses, formatClasses, levelsFor } from "@/lib/classes";
import { classDayToday } from "@/lib/journey";
import { muxConfigured } from "@/lib/mux";
import { todayIST } from "@/lib/training";

/** The class video, open only on a class day. Render in Suspense. */
export async function VideoPage() {
  const account = await getAccount();
  if (!account) redirect("/login");
  if (account.accountType === "admin") redirect("/admin");
  if (!account.schoolId) redirect("/signup/school");
  const days = await schoolClassDays(account.schoolId);
  if (!classDayToday(days)) redirect("/dashboard");
  const today = days.filter(
    (d) => d.status !== "cancelled" && d.class_date === todayIST(),
  );
  const open = new Set(today.flatMap((d) => levelsFor(d.classes)));
  const videos = LEVELS.filter((l) => open.has(l.level)).map((l) => {
    const booked = cleanClasses(today.flatMap((d) => d.classes)).filter((c) =>
      l.classes.includes(c),
    );
    return {
      ...l,
      ready: muxConfigured(l.level),
      forClasses: formatClasses(booked.length ? booked : l.classes),
    };
  });

  return (
    <div className="grid gap-8">
      <AccountHeading
        eyebrow="Class day"
        title={
          videos.length > 1 ? "Today's class videos" : "Today's class video"
        }
      >
        Play it full screen on the classroom projector or TV. It lasts 30
        minutes; then run the activities from the teacher guidebook.
      </AccountHeading>
      {videos.map((v) => (
        <section key={v.level} className="grid gap-4">
          <h2 className="font-display text-2xl font-medium text-ink">
            {v.name} <span className="text-ink-muted">· {v.forClasses}</span>
          </h2>
          {v.ready ? (
            <ClassVideo level={v.level} />
          ) : (
            <Notice tone="error">
              This class video isn&rsquo;t ready yet. If it isn&rsquo;t here by
              class time, please call us.
            </Notice>
          )}
        </section>
      ))}
      <a
        href="/dashboard"
        className="justify-self-start text-[15px] font-semibold text-ink underline decoration-ink/30 underline-offset-4"
      >
        Back to your dashboard
      </a>
    </div>
  );
}
