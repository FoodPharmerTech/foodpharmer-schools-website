import { roleLabel, statusLabel } from "@/content/registration";
import { answerCell, schoolAnswerColumns } from "@/lib/admin/answers";
import { dateTimeIST, toCsv } from "@/lib/admin/csv";
import { listPeople, listSchools, privateAnswers } from "@/lib/admin/data";
import { adminOrNull } from "@/lib/auth/account";

/** "Name" under the decision maker becomes "Decision maker: name". */
function columnName(q: { key: string; label: string; private?: boolean }) {
  const who = q.key.startsWith("dm")
    ? "Decision maker"
    : q.key.startsWith("co") && q.key !== "coordinator"
      ? "Coordinator"
      : null;
  return who ? `${who}: ${q.label.toLowerCase()}` : q.label;
}

/**
 * Spreadsheet downloads for the team: /admin/export/schools.csv and
 * /admin/export/people.csv. Columns for school answers follow the question
 * file, so a new question gets its own column automatically.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ file: string }> },
) {
  if (!(await adminOrNull()))
    return new Response("Please log in with a team account.", { status: 403 });
  const { file } = await params;
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
  }).format(new Date());

  let rows: (string | number | null)[][];
  if (file === "schools.csv") {
    const [schools, contacts] = await Promise.all([
      listSchools(),
      privateAnswers(),
    ]);
    const questions = schoolAnswerColumns();
    rows = [
      [
        "Registered (IST)",
        "School",
        "Area",
        "City",
        "State",
        "PIN code",
        "Stage",
        "People linked",
        ...questions.map(columnName),
        "Team notes",
      ],
      ...schools.map((s) => {
        const answers = { ...s.details, ...(contacts.get(s.id) ?? {}) };
        return [
          dateTimeIST(s.created_at),
          s.name,
          s.area,
          s.city,
          s.state,
          s.pincode,
          statusLabel(s.status),
          s.staffCount,
          ...questions.map((q) => answerCell(q, answers)),
          s.admin_notes ?? "",
        ];
      }),
    ];
  } else if (file === "people.csv") {
    const people = await listPeople();
    rows = [
      [
        "Signed up (IST)",
        "Name",
        "Role",
        "Email",
        "Mobile",
        "School",
        "School city",
        "School typed at sign-up",
        "Registered the school",
        "Number confirmed",
        "Account on",
      ],
      ...people.map((p) => [
        dateTimeIST(p.created_at),
        p.full_name,
        roleLabel(p.role) || p.role,
        p.email,
        p.phone,
        p.schools?.name ?? "",
        p.schools?.city ?? "",
        p.school_name_input ?? "",
        p.registered_school ? "Yes" : "No",
        p.phone_verified_at ? "Yes" : "No",
        p.is_active ? "Yes" : "No",
      ]),
    ];
  } else {
    return new Response("Not found", { status: 404 });
  }

  const name = `food-pharmer-${file.replace(".csv", "")}-${today}.csv`;
  return new Response(toCsv(rows), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${name}"`,
      "Cache-Control": "no-store",
    },
  });
}
