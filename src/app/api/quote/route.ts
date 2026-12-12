import { NextResponse } from "next/server";
import { clientIpFromHeaders } from "@/lib/rateLimit";
import { saveQuote } from "@/lib/quote";

/**
 * Plain-HTML form endpoint for the quote form on the home page that's edited in
 * Rowan Copy (no JavaScript there). Saves the request like the portal's own form,
 * then sends the visitor back to the home page with a message.
 */
export const dynamic = "force-dynamic";

const SITE = (process.env.AUTH_URL || "https://rowanheatingandair.com").replace(/\/$/, "");

export async function POST(req: Request) {
  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.redirect(`${SITE}/?quote=error#contact`, 303);
  }
  // Spam trap: people never fill in the hidden company_url field.
  if (String(form.get("company_url") ?? "").trim() !== "") {
    return NextResponse.redirect(`${SITE}/?quote=sent#contact`, 303);
  }
  const result = await saveQuote(form, clientIpFromHeaders(req.headers));
  if (result.ok) return NextResponse.redirect(`${SITE}/?quote=sent#contact`, 303);
  const msg = result.fieldErrors ? Object.values(result.fieldErrors)[0] : result.error;
  return NextResponse.redirect(`${SITE}/?quote=error&msg=${encodeURIComponent(msg || "Please try again.")}#contact`, 303);
}
