import { lookUpPincode } from "@/lib/pincodes";
import { isPincode } from "@/lib/validate";

/** State, city and nearby PIN codes, to fill in and search school forms. */
export async function GET(
  _request: Request,
  ctx: RouteContext<"/api/pincode/[pincode]">,
) {
  const { pincode } = await ctx.params;
  if (!isPincode(pincode))
    return Response.json({ error: "invalid PIN code" }, { status: 400 });
  const place = lookUpPincode(pincode);
  if (!place)
    return Response.json({ error: "unknown PIN code" }, { status: 404 });
  return Response.json(place, {
    headers: { "Cache-Control": "public, max-age=86400" },
  });
}
