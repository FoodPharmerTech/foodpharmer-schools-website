import type { Metadata } from "next";
import {
  AccountHeading,
  AccountShell,
} from "@/components/account/account-shell";
import { ButtonLink } from "@/components/brand/button";
import { MissingLabel } from "@/components/site/missing-label";
import { site } from "@/config/site";

export const metadata: Metadata = { title: "Page not found" };

/** Any address that doesn't exist, and `notFound()` anywhere on the site. */
export default function NotFound() {
  return (
    <AccountShell width="wide">
      <div className="grid items-center gap-10 sm:grid-cols-2 sm:gap-14">
        <div>
          <AccountHeading title="We can’t find this page">
            The link may be old, or the address may have a typing mistake.
          </AccountHeading>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href="/">Go to the home page</ButtonLink>
            <ButtonLink href={site.routes.signup} variant="outline">
              Register your school
            </ButtonLink>
          </div>
        </div>
        <MissingLabel className="mx-auto w-full max-w-72 rotate-2" />
      </div>
    </AccountShell>
  );
}
