import { redirect } from "next/navigation";
import { AccountHeading } from "@/components/account/account-shell";
import { ClassVideo } from "@/components/dashboard/class-video";
import { Notice } from "@/components/forms/fields";
import { getAccount } from "@/lib/auth/account";
import { schoolClassDays } from "@/lib/class-days-data";
import { classDayToday } from "@/lib/journey";
import { muxConfigured } from "@/lib/mux";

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
      {muxConfigured() ? (
        <ClassVideo />
      ) : (
        <Notice tone="error">
          The class video isn&rsquo;t ready yet. If it isn&rsquo;t here by class
          time, please call us.
        </Notice>
      )}
      <a
        href="/dashboard"
        className="justify-self-start text-[15px] font-semibold text-ink underline decoration-ink/30 underline-offset-4"
      >
        Back to your dashboard
      </a>
    </div>
  );
}
