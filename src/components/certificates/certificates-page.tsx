import { redirect } from "next/navigation";
import { recordCertificates } from "@/app/actions/certificates";
import { AccountHeading } from "@/components/account/account-shell";
import { CertificateMaker } from "@/components/certificates/certificate-maker";
import { Notice } from "@/components/forms/fields";
import { getAccount } from "@/lib/auth/account";
import { schoolCertificates } from "@/lib/certificates-data";

/** Certificates, open once a class day has taken place. Render in Suspense. */
export async function CertificatesPage() {
  const account = await getAccount();
  if (!account) redirect("/login");
  if (account.accountType === "admin") redirect("/admin/certificates");
  if (!account.schoolId) redirect("/signup/school");
  const { schoolName, blocked, days } = await schoolCertificates(
    account.schoolId,
  );
  if (!days.length && !blocked) redirect("/dashboard");

  return (
    <div>
      <AccountHeading eyebrow="After the class" title="Student certificates">
        Add your list of students and download a Label Detective certificate for
        each one, ready to print on A4.
      </AccountHeading>
      {blocked ? (
        <Notice tone="error">
          Certificates are paused for your school. Please contact us.
        </Notice>
      ) : (
        <CertificateMaker
          schoolName={schoolName}
          days={days.map(
            ({ id, class_date, label, students_attended, made }) => ({
              id,
              class_date,
              label,
              students_attended,
              made,
            }),
          )}
          record={recordCertificates}
        />
      )}
      <a
        href="/dashboard"
        className="mt-8 inline-block text-[15px] font-semibold text-ink underline decoration-ink/30 underline-offset-4"
      >
        Back to your dashboard
      </a>
    </div>
  );
}
