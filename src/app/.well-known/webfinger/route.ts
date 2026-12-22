/**
 * WebFinger for Tailscale's custom OIDC sign-in: tells Tailscale that people
 * with @rowanheatingandair.com emails sign in through Zoho (the OIDC issuer).
 * Tailscale asks for /.well-known/webfinger?resource=acct:<email>.
 * WEBFINGER_OIDC_ISSUER overrides the issuer (e.g. https://accounts.zoho.eu).
 */
export const dynamic = "force-dynamic";

const DOMAIN = "rowanheatingandair.com";
const ISSUER_REL = "http://openid.net/specs/connect/1.0/issuer";

export function GET(req: Request) {
  const url = new URL(req.url);
  const resource = (url.searchParams.get("resource") ?? "").trim().toLowerCase();
  const m = /^acct:([a-z0-9._%+-]+)@([a-z0-9.-]+)$/.exec(resource);
  const headers = {
    "Content-Type": "application/jrd+json",
    "Access-Control-Allow-Origin": "*",
    "Cache-Control": "public, max-age=300",
  };
  // Only answer for this domain's addresses (or no resource at all).
  if (resource && (!m || m[2] !== DOMAIN)) {
    return new Response(JSON.stringify({ error: "unknown resource" }), { status: 404, headers });
  }
  const rels = url.searchParams.getAll("rel");
  const issuer = process.env.WEBFINGER_OIDC_ISSUER || "https://accounts.zoho.com";
  const links = rels.length && !rels.includes(ISSUER_REL) ? [] : [{ rel: ISSUER_REL, href: issuer }];
  return new Response(
    JSON.stringify({ subject: m ? `acct:${m[1]}@${DOMAIN}` : `acct:admin@${DOMAIN}`, links }),
    { status: 200, headers },
  );
}
