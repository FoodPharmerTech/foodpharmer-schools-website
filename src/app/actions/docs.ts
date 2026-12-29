"use server";

import { reportProblem } from "@/lib/alerts";
import { refresh } from "next/cache";
import { adminOrNull } from "@/lib/auth/account";
import { DOC_MAX_BYTES, isDocFolder } from "@/lib/docs";
import { DOCS_BUCKET } from "@/lib/docs-data";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Team uploads to school documents. The browser sends the file straight to
 * storage with a one-time upload link from startDocUpload, then
 * finishDocUpload records it. Only team accounts can do either.
 */

export type DocResult = { ok: true } | { ok: false; error: string };
const NOT_TEAM = {
  ok: false as const,
  error: "Please log in with a team account.",
};

const safeName = (name: string) =>
  name
    .normalize("NFKD")
    .replace(/[^\w.\- ]+/g, "")
    .replace(/\s+/g, "-")
    .slice(-80) || "file";

export async function startDocUpload(input: {
  folder: string;
  fileName: string;
  size: number;
}): Promise<
  { ok: true; path: string; token: string } | { ok: false; error: string }
> {
  if (!(await adminOrNull())) return NOT_TEAM;
  if (!isDocFolder(input.folder))
    return { ok: false, error: "Please choose a folder." };
  if (!(input.size > 0) || input.size > DOC_MAX_BYTES)
    return { ok: false, error: "Files can be up to 50 MB." };
  const path = `${input.folder}/${crypto.randomUUID()}-${safeName(String(input.fileName))}`;
  const { data, error } = await createAdminClient()
    .storage.from(DOCS_BUCKET)
    .createSignedUploadUrl(path);
  if (error || !data) {
    reportProblem("startDocUpload", error);
    return { ok: false, error: "Couldn't start the upload. Please try again." };
  }
  return { ok: true, path: data.path, token: data.token };
}

export async function finishDocUpload(input: {
  folder: string;
  path: string;
  title: string;
  fileName: string;
  size: number;
  mime: string;
}): Promise<DocResult> {
  const me = await adminOrNull();
  if (!me) return NOT_TEAM;
  const path = String(input.path ?? "");
  if (!isDocFolder(input.folder) || !path.startsWith(`${input.folder}/`))
    return { ok: false, error: "Something went wrong. Please try again." };
  const db = createAdminClient();
  const name = path.slice(path.indexOf("/") + 1);
  const { data: found } = await db.storage
    .from(DOCS_BUCKET)
    .list(input.folder, { search: name });
  if (!found?.some((f) => f.name === name))
    return { ok: false, error: "The file didn't arrive. Please try again." };
  const fileName = String(input.fileName ?? "file").slice(0, 200);
  const title =
    String(input.title ?? "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 120) || fileName.replace(/\.[^.]+$/, "");
  const { error } = await db.from("school_docs").insert({
    folder: input.folder,
    title,
    file_path: path,
    file_name: fileName,
    size_bytes: Math.max(0, Math.round(Number(input.size) || 0)),
    mime: String(input.mime ?? "").slice(0, 120) || null,
    created_by: me.id,
  });
  if (error) {
    reportProblem("finishDocUpload", error);
    return { ok: false, error: "Couldn't save the file. Please try again." };
  }
  refresh();
  return { ok: true };
}

export async function deleteDoc(id: string): Promise<DocResult> {
  if (!(await adminOrNull())) return NOT_TEAM;
  const db = createAdminClient();
  const { data: row } = await db
    .from("school_docs")
    .select("id, file_path")
    .eq("id", String(id))
    .maybeSingle();
  if (!row) return { ok: false, error: "This file is already gone." };
  await db.storage.from(DOCS_BUCKET).remove([row.file_path]);
  const { error } = await db.from("school_docs").delete().eq("id", row.id);
  if (error)
    return { ok: false, error: "Couldn't delete it. Please try again." };
  refresh();
  return { ok: true };
}
