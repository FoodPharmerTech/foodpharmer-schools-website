import "server-only";
import type { Account } from "@/lib/auth/account";
import type { DocFolder } from "@/lib/docs";
import { createAdminClient } from "@/lib/supabase/admin";
import { latestTraining } from "@/lib/training-data";

export type SchoolDoc = {
  id: string;
  folder: DocFolder;
  title: string;
  file_name: string;
  size_bytes: number;
  created_at: string;
};

export const DOCS_BUCKET = "school-docs";

export async function allDocs(): Promise<SchoolDoc[]> {
  const { data, error } = await createAdminClient()
    .from("school_docs")
    .select("id, folder, title, file_name, size_bytes, created_at")
    .order("created_at");
  if (error) throw error;
  return (data ?? []) as SchoolDoc[];
}

/** Schools get the documents once their training is done. */
export async function docsUnlocked(schoolId: string) {
  const training = await latestTraining(schoolId);
  return training?.status === "completed";
}

/** Team accounts always; school staff after their training is done. */
export async function canDownloadDocs(account: Account | null) {
  if (!account) return false;
  if (account.accountType === "admin") return true;
  return account.schoolId ? docsUnlocked(account.schoolId) : false;
}
