import { Suspense } from "react";
import { EmailTest } from "@/components/admin/email-test";
import { GoogleDisconnect } from "@/components/admin/google-disconnect";
import { Card, PageTitle, SectionTitle } from "@/components/admin/admin-ui";
import { FormSkeleton } from "@/components/account/signup-start";
import { ClassVideo } from "@/components/dashboard/class-video";
import { buttonStyles } from "@/components/brand/button";
import { Notice } from "@/components/forms/fields";
import { dateTimeIST } from "@/lib/admin/csv";
import { requireAdmin } from "@/lib/auth/account";
import { emailConfigured } from "@/lib/email/send";
import { googleConfigured, googleConnection } from "@/lib/google";
import { LEVELS, formatClasses } from "@/lib/classes";
import { muxConfigured } from "@/lib/mux";

export const metadata = { title: "Settings" };

const messages: Record<string, { tone: "info" | "error"; text: string }> = {
  connected: {
    tone: "info",
    text: "Google is connected. New sessions get a Meet link and calendar invite automatically.",
  },
  cancelled: {
    tone: "error",
    text: "Google wasn't connected because access wasn't allowed. Please try again.",
  },
  "no-calendar": {
    tone: "error",
    text: "Google didn't give access to Calendar. Please try again and tick the box that allows Calendar access.",
  },
  failed: {
    tone: "error",
    text: "Something went wrong while connecting Google. Please try again.",
  },
  "missing-keys": {
    tone: "error",
    text: "The Google keys aren't set up on this site yet (GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_TOKEN_KEY).",
  },
};

export default function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ google?: string }>;
}) {
  return (
    <Suspense fallback={<FormSkeleton rows={3} />}>
      <Settings searchParams={searchParams} />
    </Suspense>
  );
}

async function Settings({
  searchParams,
}: {
  searchParams: Promise<{ google?: string }>;
}) {
  await requireAdmin();
  const { google: result } = await searchParams;
  const configured = googleConfigured();
  const connection = await googleConnection().catch(() => null);
  const message =
    result && !(result === "missing-keys" && !configured)
      ? messages[result]
      : undefined;

  return (
    <div className="grid gap-8">
      <PageTitle title="Settings" />
      <section>
        <SectionTitle>Google Meet and Calendar</SectionTitle>
        <Card className="grid gap-4">
          {message && <Notice tone={message.tone}>{message.text}</Notice>}
          {connection ? (
            <>
              <p className="text-[15px] text-ink-soft">
                Connected to{" "}
                <strong className="text-ink">{connection.email}</strong> since{" "}
                {dateTimeIST(connection.connected_at)}. When the team confirms a
                Teacher&rsquo;s Training Session, a Google Calendar event with a
                Meet link is made on this account and the school is emailed an
                invite. Changing the time or cancelling updates the invite.
              </p>
              <div className="flex flex-wrap gap-3">
                <a
                  href="/api/google/connect"
                  className={buttonStyles({ variant: "outline" })}
                >
                  Connect a different account
                </a>
                <GoogleDisconnect />
              </div>
            </>
          ) : (
            <>
              <p className="text-[15px] text-ink-soft">
                Connect Food Pharmer&rsquo;s Google account once. After that,
                confirming a Teacher&rsquo;s Training Session makes the Google
                Meet link and emails a calendar invite to the school
                automatically. Until then, the team pastes Meet links by hand.
              </p>
              {configured ? (
                <a
                  href="/api/google/connect"
                  className={buttonStyles({
                    variant: "mustard",
                    className: "justify-self-start",
                  })}
                >
                  Connect Google account
                </a>
              ) : (
                <Notice tone="error">
                  The Google keys aren&rsquo;t set up on this site yet. Add
                  GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET and GOOGLE_TOKEN_KEY,
                  then reload this page.
                </Notice>
              )}
            </>
          )}
        </Card>
      </section>
      <section>
        <SectionTitle>Emails to schools</SectionTitle>
        <Card className="grid gap-4">
          {emailConfigured() ? (
            <>
              <p className="text-[15px] text-ink-soft">
                Emails are sent from{" "}
                <strong className="break-all text-ink">
                  {process.env.EMAIL_FROM}
                </strong>
                : sign-up and login codes, booking received, documents ready,
                and reminders 1 day before each training and 2 days before each
                class day. Google Calendar tells schools when a training is
                confirmed, moved or cancelled; if Google isn&rsquo;t connected,
                we email them instead.
              </p>
              <EmailTest />
            </>
          ) : (
            <Notice tone="error">
              Emails aren&rsquo;t set up on this site yet, so nobody can sign up
              and schools aren&rsquo;t emailed. Add BREVO_API_KEY and
              EMAIL_FROM, then deploy again.
            </Notice>
          )}
        </Card>
      </section>
      <section>
        <SectionTitle>Class videos</SectionTitle>
        <Card className="grid gap-6">
          <p className="text-[15px] text-ink-soft">
            Schools play these on their class day, for the classes they booked.
            Playing one here is a preview and isn&rsquo;t counted.
          </p>
          {LEVELS.map((l) => (
            <div key={l.level} className="grid gap-3">
              <h3 className="font-semibold text-ink">
                {l.name}{" "}
                <span className="font-normal text-ink-muted">
                  · {formatClasses(l.classes)}
                </span>
              </h3>
              {muxConfigured(l.level) ? (
                <ClassVideo level={l.level} />
              ) : (
                <Notice tone="error">
                  This video isn&rsquo;t set up on this site yet. Add{" "}
                  {l.level === "junior"
                    ? "MUX_JUNIOR_PLAYBACK_ID"
                    : "MUX_SENIOR_PLAYBACK_ID"}
                  , MUX_SIGNING_KEY_ID and MUX_SIGNING_PRIVATE_KEY, then deploy
                  again.
                </Notice>
              )}
            </div>
          ))}
        </Card>
      </section>
    </div>
  );
}
