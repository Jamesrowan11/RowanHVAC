import type { Metadata } from "next";
import "./globals.css";
import { COMPANY, SEO_KEYWORDS } from "@/lib/company";

const SITE_URL = process.env.AUTH_URL || "https://rowanheatingandair.com";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default:
      "Rowan Heating & Air Conditioning | HVAC in Washington, DC, Howard & Carroll County",
    template: "%s | Rowan Heating & Air Conditioning",
  },
  description:
    "Family-owned since 1958: honest, dependable heating and cooling for Washington, DC, Howard County and Carroll County. We service all makes and install Bosch and Goodman systems.",
  keywords: SEO_KEYWORDS,
  authors: [{ name: COMPANY.name }],
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: COMPANY.name,
    title:
      "Rowan Heating & Air Conditioning | HVAC in Washington, DC, Howard & Carroll County",
    description:
      "Reliable heating & cooling for Washington, DC, Howard County and Carroll County. Family-owned since 1958.",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Rowan Heating & Air Conditioning",
    description:
      "Family-owned HVAC serving Washington, DC, Howard County and Carroll County since 1958.",
  },
  robots: { index: true, follow: true },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "HVACBusiness",
  name: COMPANY.name,
  foundingDate: COMPANY.foundingDate,
  telephone: COMPANY.phone,
  email: COMPANY.email,
  url: SITE_URL,
  description:
    "Family-owned heating and air conditioning company serving Washington, DC, Howard County and Carroll County, Maryland since 1958.",
  address: {
    "@type": "PostalAddress",
    postOfficeBoxNumber: "109",
    addressLocality: COMPANY.address.city,
    addressRegion: COMPANY.address.state,
    postalCode: COMPANY.address.zip,
    addressCountry: "US",
  },
  areaServed: [
    "Washington, DC",
    "Howard County, MD",
    "Carroll County, MD",
  ],
  openingHoursSpecification: {
    "@type": "OpeningHoursSpecification",
    dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
    opens: "09:00",
    closes: "17:00",
  },
  brand: ["Bosch", "Goodman"],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
