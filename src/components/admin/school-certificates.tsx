import { Tag } from "@/components/admin/admin-ui";
import {
  AttendedEditor,
  BlockCertificates,
} from "@/components/admin/certificate-actions";
import { dateTimeIST } from "@/lib/admin/csv";
import type { SchoolCertificates as Data } from "@/lib/certificates-data";
import { formatClassDate } from "@/lib/class-days";

/** Certificates on a school's admin page: numbers only, never names. */
export function SchoolCertificates({
  schoolId,
  data,
}: {
  schoolId: string;
  data: Data;
}) {
  return (
    <div className="divide-y divide-line">
      {data.days.length === 0 && (
        <p className="p-5 text-[15px] text-ink-soft">
          Opens for the school once a class day is marked held.
        </p>
      )}
      {data.days.map((d) => (
        <div key={d.id} className="grid gap-3 p-5">
          <p>
            <span className="font-semibold">
              {formatClassDate(d.class_date)}
            </span>
            {d.label && <span className="text-ink-muted"> · {d.label}</span>}
            <span className="block text-[15px] text-ink-soft">
              {d.made
                ? `${d.made} ${d.made === 1 ? "certificate" : "certificates"} made${d.students_attended ? ` (the limit is ${2 * d.students_attended})` : ""}`
                : "No certificates made yet"}
            </span>
          </p>
          {d.batches.length > 0 && (
            <ul className="grid gap-1 text-sm text-ink-muted">
              {d.batches.map((b) => (
                <li key={b.created_at}>
                  {b.student_count} on {dateTimeIST(b.created_at)}
                  {b.by ? ` by ${b.by}` : ""}
                </li>
              ))}
            </ul>
          )}
          <AttendedEditor
            key={d.students_attended}
            dayId={d.id}
            attended={d.students_attended}
          />
        </div>
      ))}
      <div className="flex flex-wrap items-center gap-3 p-5">
        {data.blocked && <Tag tone="off">Stopped</Tag>}
        <BlockCertificates schoolId={schoolId} blocked={data.blocked} />
      </div>
    </div>
  );
}
