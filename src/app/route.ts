/**
 * rowanheatingandair.com/ : the home page Theresa edits in Rowan Copy
 * (rowancopy.com, "Rowan Heating & Air" in her account). Whatever she publishes
 * there shows here within about a minute. The portal, login and everything else
 * stay in this app. If Rowan Copy can't be reached, the built-in page
 * (src/app/classic/page.tsx) is shown instead.
 */
export const dynamic = "force-dynamic";

const RC_PAGE = process.env.RC_HOME_URL || "https://rowancopy.com/s/rowan-heating-air";
const RC_SLUG = (RC_PAGE.match(/\/s\/([a-z0-9-]+)/) || [])[1] || "rowan-heating-air";

function escapeHtml(s: string) {
  return s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c] as string);
}

function banner(url: URL): string {
  const q = url.searchParams.get("quote");
  if (q === "sent") {
    return '<div role="status" style="position:fixed;left:50%;top:16px;transform:translateX(-50%);z-index:2147483647;max-width:92vw;background:#14532d;color:#fff;padding:14px 20px;border-radius:12px;font:600 15px/1.4 system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.25)">Thank you! We received your request. A member of the Rowan family will reach out soon.</div>';
  }
  if (q === "error") {
    const msg = escapeHtml((url.searchParams.get("msg") || "Please check the form and try again.").slice(0, 200));
    return '<div role="alert" style="position:fixed;left:50%;top:16px;transform:translateX(-50%);z-index:2147483647;max-width:92vw;background:#991b1b;color:#fff;padding:14px 20px;border-radius:12px;font:600 15px/1.4 system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.25)">' + msg + " Or call us at 410-531-0008.</div>";
  }
  return "";
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  let html = "";
  try {
    const res = await fetch(RC_PAGE, {
      headers: { "User-Agent": "RowanHVAC-site monitor" }, // "monitor": not counted as a visit
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(8000),
    });
    const text = await res.text();
    if (res.ok && /<html/i.test(text) && /Rowan/i.test(text)) html = text;
  } catch (e) {
    console.error("[home] Rowan Copy page unavailable:", (e as Error).message);
  }

  if (!html) {
    // Fall back to the built-in page.
    try {
      const port = process.env.PORT || "3000";
      const res = await fetch(`http://127.0.0.1:${port}/classic`, { cache: "no-store", signal: AbortSignal.timeout(8000) });
      return new Response(await res.text(), { status: 200, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
    } catch {
      return Response.redirect(new URL("/classic", url), 302);
    }
  }

  // Count the real visit in Theresa's Rowan Copy dashboard, and show the quote message.
  const extra =
    banner(url) +
    `<img src="https://rowancopy.com/v.php?s=${RC_SLUG}" alt="" width="1" height="1" style="position:absolute;width:1px;height:1px;opacity:0;pointer-events:none" referrerpolicy="origin">`;
  const at = html.toLowerCase().lastIndexOf("</body>");
  html = at === -1 ? html + extra : html.slice(0, at) + extra + html.slice(at);
  return new Response(html, {
    status: 200,
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=60", "X-Robots-Tag": "all" },
  });
}
