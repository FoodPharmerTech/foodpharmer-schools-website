import { redirect } from "next/navigation";
import { AccountHeading } from "@/components/account/account-shell";
import { getAccount } from "@/lib/auth/account";
import { schoolClassDays } from "@/lib/class-days-data";
import { classDayToday } from "@/lib/journey";

/** The class video, open only on a class day. Render in Suspense. */
export async function VideoPage() {
  const account = await getAccount();
  if (!account) redirect("/login");
  if (account.accountType === "admin") redirect("/admin");
  if (!account.schoolId) redirect("/signup/school");
  const days = await schoolClassDays(account.schoolId);
  if (!classDayToday(days)) redirect("/dashboard");

  return (
    <div className="grid gap-8">
      <AccountHeading eyebrow="Class day" title="Today's class video">
        Play it full screen on the classroom projector or TV. It lasts 30
        minutes; then run the activities from the teacher guidebook.
      </AccountHeading>
      <div className="grid min-h-64 place-items-center rounded-card bg-ink p-6 text-center text-paper sm:aspect-video sm:min-h-0">
        <div className="grid justify-items-center gap-4">
          <svg viewBox="0 0 64 64" aria-hidden className="size-16">
            <circle cx="32" cy="32" r="30" className="fill-mustard" />
            <path d="M26 21v22l18-11Z" className="fill-ink" />
          </svg>
          <p className="max-w-sm text-[17px] text-paper/85">
            The class video will play here. We&rsquo;re adding it now: if it
            isn&rsquo;t here by class time, please call us.
          </p>
        </div>
      </div>
      <a
        href="/dashboard"
        className="justify-self-start text-[15px] font-semibold text-ink underline decoration-ink/30 underline-offset-4"
      >
        Back to your dashboard
      </a>
    </div>
  );
}
