import { redirect } from "next/navigation";
import { AccountHeading } from "@/components/account/account-shell";
import { ClassDaysManager } from "@/components/class-days/class-days-manager";
import { getAccount } from "@/lib/auth/account";
import { schoolClassDays } from "@/lib/class-days-data";
import { formatSlot, todayIST } from "@/lib/training";
import { latestTraining } from "@/lib/training-data";

/** Where school staff manage class days. Reads cookies: render in Suspense. */
export async function ClassDaysPage() {
  const account = await getAccount();
  if (!account) redirect("/login");
  if (account.accountType === "admin") redirect("/admin/class-days");
  if (!account.schoolId) redirect("/signup/school");

  const [training, days] = await Promise.all([
    latestTraining(account.schoolId),
    schoolClassDays(account.schoolId),
  ]);
  if (
    !training?.confirmed_start ||
    !["confirmed", "completed"].includes(training.status)
  )
    redirect("/dashboard");
  const planned = days.filter((d) => d.status === "scheduled");

  return (
    <div className="grid gap-8">
      <AccountHeading eyebrow="Class days" title="Choose your class days">
        On a class day, your class watches the 30-minute video, then does 30
        minutes of activities. Choose a day after your Teacher&rsquo;s Training
        Session on {formatSlot(training.confirmed_start)}. If sections have
        their class on different days, add up to 5 days. You can change a day
        until the day before.
      </AccountHeading>
      <ClassDaysManager
        days={planned}
        trainingDate={todayIST(new Date(training.confirmed_start))}
      />
      <a
        href="/dashboard"
        className="justify-self-start text-[15px] font-semibold text-ink underline decoration-ink/30 underline-offset-4"
      >
        Back to your dashboard
      </a>
    </div>
  );
}
