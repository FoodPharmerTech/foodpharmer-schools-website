import Link from "next/link";
import { Suspense } from "react";
import {
  Card,
  Empty,
  PageTitle,
  SectionTitle,
  Tag,
} from "@/components/admin/admin-ui";
import { SampleCertificate } from "@/components/admin/certificate-actions";
import { FormSkeleton } from "@/components/account/signup-start";
import { dateTimeIST } from "@/lib/admin/csv";
import { requireAdmin } from "@/lib/auth/account";
import { allCertificateBatches } from "@/lib/certificates-data";
import { formatClassDate } from "@/lib/class-days";

export const metadata = { title: "Certificates" };

export default function CertificatesAdminPage() {
  return (
    <Suspense fallback={<FormSkeleton rows={4} />}>
      <Certificates />
    </Suspense>
  );
}

async function Certificates() {
  await requireAdmin();
  const batches = await allCertificateBatches();
  const total = batches.reduce((n, b) => n + b.student_count, 0);
  const schools = new Set(batches.map((b) => b.school_id)).size;

  return (
    <div className="grid gap-8">
      <PageTitle title="Certificates" actions={<SampleCertificate />}>
        Schools make their own once a class day is marked held. We only keep the
        numbers: students&rsquo; names never leave the teacher&rsquo;s device.
        Open a school to correct how many attended, or to stop its certificates.
      </PageTitle>
      <section>
        <SectionTitle>
          {total.toLocaleString("en-IN")} made by {schools}{" "}
          {schools === 1 ? "school" : "schools"}
        </SectionTitle>
        {batches.length ? (
          <Card className="p-0 sm:p-0">
            <ul className="divide-y divide-line">
              {batches.map((b) => (
                <li key={b.id}>
                  <Link
                    href={`/admin/schools/${b.school_id}`}
                    className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-5 py-4 hover:bg-cream/60"
                  >
                    <span className="min-w-0">
                      <span className="flex flex-wrap items-center gap-2 font-semibold text-ink">
                        {b.schools?.name ?? "School"}
                        {b.schools?.certificates_blocked && (
                          <Tag tone="off">Stopped</Tag>
                        )}
                      </span>
                      <span className="block text-sm text-ink-muted">
                        {b.class_days &&
                          `Class day ${formatClassDate(b.class_days.class_date)} · `}
                        Made {dateTimeIST(b.created_at)}
                        {b.profiles ? ` by ${b.profiles.full_name}` : ""}
                      </span>
                    </span>
                    <span className="font-semibold tabular-nums">
                      {b.student_count}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
        ) : (
          <Empty>No certificates have been made yet.</Empty>
        )}
      </section>
    </div>
  );
}
