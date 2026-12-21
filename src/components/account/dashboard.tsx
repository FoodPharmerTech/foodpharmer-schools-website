"use client";

import { Check, Lock } from "lucide-react";
import { useRouter } from "next/navigation";
import { AccountHeading, FormCard } from "@/components/account/account-shell";
import { FormSkeleton } from "@/components/account/signup-start";
import { Button, ButtonLink } from "@/components/brand/button";
import { schoolPlace } from "@/lib/school-match";
import { clearSignupDraft, useSignupDraft } from "@/lib/signup-draft";

const nextSteps = [
  {
    title: "Book teacher training",
    body: "Pick a few times that suit you for the 1-hour online session. Our team confirms one and sends a Google Meet link.",
  },
  {
    title: "Choose your class day",
    body: "Pick the day the class watches the 30-minute video, then does 30 minutes of activities.",
  },
  {
    title: "Share the parent QR code",
    body: "Families scan it to watch the video at home.",
  },
];

/**
 * First version of the school dashboard: confirms sign-up worked and shows
 * what comes next. Training, class day and QR arrive in later phases.
 */
export function Dashboard() {
  const router = useRouter();
  const draft = useSignupDraft();
  if (draft === undefined) return <FormSkeleton rows={3} />;

  const firstName = draft.account?.name.split(" ")[0];
  const joined = draft.joined;

  return (
    <div className="grid gap-8">
      <AccountHeading
        eyebrow="Your school"
        title={firstName ? `Welcome, ${firstName}` : "Welcome"}
      >
        {joined
          ? joined.registeredNew
            ? `${joined.schoolName} is registered. Our team will call you to confirm the details.`
            : `You've joined ${joined.schoolName}. Your principal has been told.`
          : "You're logged in."}
      </AccountHeading>

      {joined ? (
        <FormCard>
          <div className="flex items-start gap-4">
            <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-leaf text-paper">
              <Check aria-hidden className="size-5" />
            </span>
            <div>
              <p className="font-display text-2xl font-medium">
                {joined.schoolName}
              </p>
              <p className="text-ink-muted">{schoolPlace(joined)}</p>
            </div>
          </div>
        </FormCard>
      ) : (
        <FormCard className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[17px] text-ink-soft">
            Your account isn&rsquo;t linked to a school yet.
          </p>
          <ButtonLink href="/signup/school" variant="mustard">
            Find or register your school
          </ButtonLink>
        </FormCard>
      )}

      <section aria-labelledby="next-steps">
        <h2 id="next-steps" className="mb-4 eyebrow text-ink-muted">
          What happens next
        </h2>
        <ol className="grid gap-3">
          {nextSteps.map((s, i) => (
            <li
              key={s.title}
              className="flex items-start gap-4 rounded-card border border-line bg-paper p-5"
            >
              <span className="font-sans text-sm text-mustard-ink tabular-nums">
                0{i + 1}
              </span>
              <div className="flex-1">
                <p className="font-semibold text-ink">{s.title}</p>
                <p className="mt-1 text-[15px] text-ink-soft">{s.body}</p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs text-ink-muted">
                <Lock aria-hidden className="size-3.5" /> Soon
              </span>
            </li>
          ))}
        </ol>
      </section>

      <Button
        variant="link"
        className="justify-self-start"
        onClick={() => {
          // TODO(backend): Supabase signOut.
          clearSignupDraft();
          router.push("/");
        }}
      >
        Log out
      </Button>
    </div>
  );
}
