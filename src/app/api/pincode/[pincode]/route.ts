import { cityFitsPincode, lookUpPincode } from "@/lib/pincodes";
import { isPincode } from "@/lib/validate";

/**
 * State, city and nearby PIN codes, to fill in and search school forms.
 * With `?state=…&city=…` it also says whether that city fits the PIN code.
 */
export async function GET(
  request: Request,
  ctx: RouteContext<"/api/pincode/[pincode]">,
) {
  const { pincode } = await ctx.params;
  if (!isPincode(pincode))
    return Response.json({ error: "invalid PIN code" }, { status: 400 });
  const place = lookUpPincode(pincode);
  if (!place)
    return Response.json({ error: "unknown PIN code" }, { status: 404 });
  const { searchParams } = new URL(request.url);
  const state = searchParams.get("state");
  const city = searchParams.get("city");
  const cityFits =
    state && city ? cityFitsPincode(pincode, state, city) : undefined;
  return Response.json(
    { ...place, cityFits },
    {
      headers: { "Cache-Control": "public, max-age=86400" },
    },
  );
}
