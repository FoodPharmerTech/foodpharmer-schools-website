import Link from "next/link";
import { ButtonLink } from "@/components/brand/button";
import {
  CertificateArt,
  FolderArt,
  ScreenArt,
} from "@/components/dashboard/art";
import { JourneyStep, type StepState } from "@/components/dashboard/journey";
import { formatClassDate, whenLabel } from "@/lib/class-days";
import { DOC_FOLDERS, folderTone } from "@/lib/docs";
import { nextClassDay } from "@/lib/journey";

/** Step 2: the three document folders, open once training is done. */
export function DocsStep({ state }: { state: StepState }) {
  const locked = state === "locked";
  return (
    <JourneyStep n={2} title="School documents" state={state}>
      <p>
        {locked
          ? "Opens after your Teacher's Training Session. Everything your teachers need to run the class, ready to print."
          : "Everything your teachers need to run the class, ready to print."}
      </p>
      <ul className="grid grid-cols-3 gap-2 sm:gap-3">
        {DOC_FOLDERS.map((f) => (
          <li key={f.key}>
            {locked ? (
              <span className="grid justify-items-center gap-1.5 rounded-card px-1 py-3 text-center">
                <FolderArt tone="muted" locked className="w-14 sm:w-16" />
                <span className="text-sm leading-tight text-ink-muted">
                  {f.title}
                </span>
              </span>
            ) : (
              <Link
                href={`/dashboard/documents?folder=${f.key}`}
                className="group grid justify-items-center gap-1.5 rounded-card px-1 py-3 text-center hover:bg-cream focus-visible:outline-2 focus-visible:outline-ink"
              >
                <FolderArt tone={folderTone[f.key]} className="w-14 sm:w-16" />
                <span className="text-sm leading-tight font-semibold text-ink">
                  {f.title}
                </span>
              </Link>
            )}
          </li>
        ))}
      </ul>
      {!locked && (
        <ButtonLink
          href="/dashboard/documents"
          variant={state === "current" ? "mustard" : "outline"}
          className="justify-self-start"
        >
          Open school documents
        </ButtonLink>
      )}
    </JourneyStep>
  );
}

/** Step 3: the class video, open on a class day. */
export function VideoStep({
  state,
  days,
}: {
  state: StepState;
  days: { class_date: string; status: string }[];
}) {
  const next = nextClassDay(days);
  return (
    <JourneyStep
      n={3}
      title="Class video"
      state={state}
      art={
        <ScreenArt
          locked={state === "locked"}
          live={state === "current"}
          className="w-full"
        />
      }
    >
      {state === "current" ? (
        <>
          <p>
            Today is your class day. Play the 30-minute video for your class,
            then run the activities from the teacher guidebook.
          </p>
          <ButtonLink
            href="/dashboard/video"
            variant="mustard"
            className="justify-self-start"
          >
            Watch the class video
          </ButtonLink>
        </>
      ) : state === "done" ? (
        <p>Your class has watched the video. Thank you for running it.</p>
      ) : (
        <p>
          The 30-minute video opens on your class day
          {next ? (
            <>
              :{" "}
              <span className="font-semibold text-ink">
                {formatClassDate(next)}
              </span>{" "}
              ({whenLabel(next).toLowerCase()}).
            </>
          ) : (
            "."
          )}
        </p>
      )}
    </JourneyStep>
  );
}

/** Step 4: certificates, open once a class day has taken place. */
export function CertificatesStep({
  state,
  blocked,
}: {
  state: StepState;
  blocked: boolean;
}) {
  const open = state !== "locked" && !blocked;
  return (
    <JourneyStep
      n={4}
      last
      title="Student certificates"
      state={state}
      art={<CertificateArt locked={!open} className="w-full" />}
    >
      <p>
        {blocked
          ? "Certificates are paused for your school. Please contact us."
          : state === "locked"
            ? "Opens after your class day: a Label Detective certificate for every student who attended."
            : state === "current"
              ? "Add your list of students and download a certificate for each one, ready to print."
              : "Your students' certificates have been made. You can open this again to correct a name."}
      </p>
      {open && (
        <ButtonLink
          href="/dashboard/certificates"
          variant={state === "current" ? "mustard" : "outline"}
          className="justify-self-start"
        >
          {state === "current" ? "Make certificates" : "Open certificates"}
        </ButtonLink>
      )}
    </JourneyStep>
  );
}
