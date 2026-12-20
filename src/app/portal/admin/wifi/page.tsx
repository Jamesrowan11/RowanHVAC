import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";
import { PageHeader, EmptyState, fmtDateTime } from "@/components/portal/ui";
import { WIFI_LEVELS, type WifiLevel } from "@/lib/wifi";

export default async function WifiAdminPage() {
  await requireRole("ADMIN");
  const sessions = await prisma.wifiSession.findMany({
    orderBy: { createdAt: "desc" },
    include: { user: { select: { name: true, email: true, active: true } } },
    take: 200,
  });
  const now = new Date();

  return (
    <>
      <PageHeader
        title="Wi-Fi Sign-Ins"
        subtitle="Staff who signed in on the company Wi-Fi (rowanheatingandair.com/wifi). Employees get 90 days, admins 1 year. Customers can't sign in. Deactivating a user stops them signing in again."
      />
      {sessions.length === 0 ? (
        <EmptyState>
          No Wi-Fi sign-ins yet. Set the Starlink Wi-Fi network&apos;s Landing Page to
          https://rowanheatingandair.com/wifi.
        </EmptyState>
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-navy-500">
              <tr>
                <th className="p-3">Person</th>
                <th className="p-3">Level</th>
                <th className="p-3">Signed in</th>
                <th className="p-3">Access until</th>
              </tr>
            </thead>
            <tbody>
              {sessions.map((s) => {
                const live = s.expiresAt > now && s.user.active;
                return (
                  <tr key={s.id} className="border-t border-navy-100">
                    <td className="p-3">
                      <div className="font-medium text-navy-900">{s.user.name}</div>
                      <div className="text-xs text-navy-400">{s.user.email}</div>
                    </td>
                    <td className="p-3">{WIFI_LEVELS[s.level as WifiLevel]?.label ?? s.level}</td>
                    <td className="p-3">{fmtDateTime(s.createdAt)}</td>
                    <td className="p-3">
                      {fmtDateTime(s.expiresAt)}{" "}
                      <span className={`badge ${live ? "bg-green-100 text-green-800" : "bg-navy-100 text-navy-500"}`}>
                        {live ? "Active" : "Ended"}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
