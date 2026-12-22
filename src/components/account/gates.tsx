import { redirect } from "next/navigation";
import { FindSchool } from "@/components/account/find-school";
import { RegisterSchool } from "@/components/account/register-school";
import { roleLabel } from "@/content/registration";
import { getAccount } from "@/lib/auth/account";

/**
 * Server checks for account pages. They read the login cookie, so each is
 * rendered inside <Suspense> by its page.
 */

/** Sign-up and log-in pages: someone already signed in goes to their school. */
export async function SendSignedInToDashboard() {
  const account = await getAccount();
  if (account)
    redirect(account.accountType === "admin" ? "/admin" : "/dashboard");
  return null;
}

/** Step 2 needs a confirmed account that has no school yet. */
async function accountWithoutSchool() {
  const account = await getAccount();
  if (!account) redirect("/login");
  if (account.accountType === "admin") redirect("/admin");
  if (account.schoolId) redirect("/dashboard");
  return account;
}

export async function FindSchoolGate() {
  await accountWithoutSchool();
  return <FindSchool />;
}

export async function RegisterSchoolGate() {
  const account = await accountWithoutSchool();
  return (
    <RegisterSchool
      me={{
        name: account.name,
        role: roleLabel(account.role),
        phone: account.phone,
        email: account.email,
      }}
      schoolName={account.schoolNameInput}
    />
  );
}
