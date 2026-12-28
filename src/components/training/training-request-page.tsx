import { redirect } from "next/navigation";
import { AccountHeading, FormCard } from "@/components/account/account-shell";
import { TrainingForm } from "@/components/training/training-form";
import { getAccount } from "@/lib/auth/account";
import { splitIST } from "@/lib/training";
import { latestTraining } from "@/lib/training-data";
import { schoolClassDays } from "@/lib/class-days-data";

/** Page where school staff offer times. Reads cookies: render in Suspense. */
export async function TrainingRequestPage() {
  const account = await getAccount();
  if (!account) redirect("/login");
  if (account.accountType === "admin") redirect("/admin/training");
  if (!account.schoolId) redirect("/signup/school");

  const [training, classDays] = await Promise.all([
    latestTraining(account.schoolId),
    schoolClassDays(account.schoolId),
  ]);
  if (training && ["confirmed", "completed"].includes(training.status))
    redirect("/dashboard");
  const open =
    training && ["requested", "team_proposed"].includes(training.status)
      ? training
      : null;

  return (
    <div className="grid gap-8">
      <AccountHeading
        eyebrow="Book the programme"
        title="Book your training and class day"
      >
        Choose both now so your school&rsquo;s place is fixed. First, a 1-hour
        live Teacher&rsquo;s Training Session on Google Meet for the teachers
        who will run the class; our team confirms one of your times and sends
        the link. Then the class day itself, after the training.
      </AccountHeading>
      <FormCard>
        <TrainingForm
          initial={
            open
              ? {
                  slots: open.proposed_slots.map((s) => splitIST(s)),
                  teachers: open.teachers ? String(open.teachers) : "",
                  notes: open.notes ?? "",
                  days: classDays
                    .filter((d) => d.status === "scheduled")
                    .map((d) => ({
                      date: d.class_date,
                      label: d.label ?? "",
                      classes: d.classes,
                    })),
                }
              : undefined
          }
        />
      </FormCard>
    </div>
  );
}
