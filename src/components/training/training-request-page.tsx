import { redirect } from "next/navigation";
import { AccountHeading, FormCard } from "@/components/account/account-shell";
import { TrainingForm } from "@/components/training/training-form";
import { getAccount } from "@/lib/auth/account";
import { splitIST } from "@/lib/training";
import { latestTraining } from "@/lib/training-data";

/** Page where school staff offer times. Reads cookies: render in Suspense. */
export async function TrainingRequestPage() {
  const account = await getAccount();
  if (!account) redirect("/login");
  if (account.accountType === "admin") redirect("/admin/training");
  if (!account.schoolId) redirect("/signup/school");

  const training = await latestTraining(account.schoolId);
  if (training && ["confirmed", "completed"].includes(training.status))
    redirect("/dashboard");
  const open =
    training && ["requested", "team_proposed"].includes(training.status)
      ? training
      : null;

  return (
    <div className="grid gap-8">
      <AccountHeading
        eyebrow="Teacher's Training Session"
        title="Choose times that suit you"
      >
        A 1-hour live session on Google Meet with Food Pharmer&rsquo;s trainer,
        for the teachers who will run the class. Our team confirms one of your
        times and sends the link.
      </AccountHeading>
      <FormCard>
        <TrainingForm
          initial={
            open
              ? {
                  slots: open.proposed_slots.map((s) => splitIST(s)),
                  teachers: open.teachers ? String(open.teachers) : "",
                  notes: open.notes ?? "",
                }
              : undefined
          }
        />
      </FormCard>
    </div>
  );
}
