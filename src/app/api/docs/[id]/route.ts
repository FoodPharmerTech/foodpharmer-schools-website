import { getAccount } from "@/lib/auth/account";
import { DOCS_BUCKET, canDownloadDocs } from "@/lib/docs-data";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Downloads a school document: checks the person may have it, then sends
 * them to a link that works for one minute. `?view=1` opens it in the
 * browser instead of downloading.
 */
export async function GET(
  request: Request,
  ctx: RouteContext<"/api/docs/[id]">,
) {
  const { id } = await ctx.params;
  const account = await getAccount();
  if (!(await canDownloadDocs(account)))
    return new Response("Not available yet.", { status: 403 });
  if (!/^[0-9a-f-]{36}$/i.test(id))
    return new Response("Not found.", { status: 404 });
  const db = createAdminClient();
  const { data: doc } = await db
    .from("school_docs")
    .select("file_path, file_name")
    .eq("id", id)
    .maybeSingle();
  if (!doc) return new Response("Not found.", { status: 404 });
  const view = new URL(request.url).searchParams.has("view");
  const { data, error } = await db.storage
    .from(DOCS_BUCKET)
    .createSignedUrl(
      doc.file_path,
      60,
      view ? {} : { download: doc.file_name },
    );
  if (error || !data)
    return new Response("Couldn't open the file. Please try again.", {
      status: 500,
    });
  return Response.redirect(data.signedUrl, 302);
}
