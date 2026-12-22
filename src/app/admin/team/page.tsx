import { Suspense } from "react";
import { ChangePassword } from "@/components/account/account-buttons";
import { FormSkeleton } from "@/components/account/signup-start";
import { AddTeamMember, PersonActions } from "@/components/admin/admin-forms";
import {
  Card,
  PageTitle,
  SectionTitle,
  Tag,
} from "@/components/admin/admin-ui";
import { formatMobile } from "@/lib/admin/answers";
import { dateIST } from "@/lib/admin/csv";
import { listTeam } from "@/lib/admin/data";
import { requireAdmin } from "@/lib/auth/account";

export const metadata = { title: "Team members" };

export default function TeamPage() {
  return (
    <Suspense fallback={<FormSkeleton rows={4} />}>
      <Team />
    </Suspense>
  );
}

async function Team() {
  const me = await requireAdmin();
  const team = await listTeam();

  return (
    <div className="grid gap-8">
      <PageTitle title="Team">
        Everyone here can see all schools, contacts and sign-ups.
      </PageTitle>

      <section>
        <SectionTitle>Team members</SectionTitle>
        <Card className="p-0 sm:p-0">
          <ul className="divide-y divide-line">
            {team.map((p) => (
              <li key={p.id} className="grid gap-1.5 px-5 py-4">
                <p className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold">{p.full_name}</span>
                  {p.id === me.id && <Tag>You</Tag>}
                  {!p.is_active && <Tag tone="off">Switched off</Tag>}
                </p>
                <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-soft">
                  <span>{formatMobile(p.phone)}</span>
                  <span className="break-all">{p.email}</span>
                  <span className="text-ink-muted">
                    Added {dateIST(p.created_at)}
                  </span>
                </p>
                <PersonActions
                  id={p.id}
                  name={p.full_name}
                  active={p.is_active}
                  isMe={p.id === me.id}
                />
              </li>
            ))}
          </ul>
        </Card>
      </section>

      <section>
        <SectionTitle>Add a team member</SectionTitle>
        <Card>
          <AddTeamMember />
        </Card>
      </section>

      <section>
        <SectionTitle>Your password</SectionTitle>
        <Card>
          <ChangePassword />
        </Card>
      </section>
    </div>
  );
}
