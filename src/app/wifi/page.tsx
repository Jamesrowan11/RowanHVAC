import type { Metadata } from "next";
import { Logo } from "@/components/Logo";
import { wifiContext } from "@/lib/wifi";
import { WifiForm } from "./WifiForm";

export const metadata: Metadata = {
  title: "Wi-Fi Sign-In",
  robots: { index: false, follow: false },
};

// The Starlink router's landing page for the company Wi-Fi.
export default async function WifiPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const ctx = JSON.stringify(wifiContext(await searchParams));
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-navy-50 px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 flex justify-center">
          <Logo />
        </div>
        <div className="card p-8">
          <h1 className="text-xl font-bold text-navy-900">Rowan Wi-Fi</h1>
          <p className="mt-1 text-sm text-navy-500">
            For Rowan Heating &amp; Air staff. Sign in with your portal account to get online.
          </p>
          <div className="mt-6">
            <WifiForm ctx={ctx} />
          </div>
        </div>
      </div>
    </main>
  );
}
