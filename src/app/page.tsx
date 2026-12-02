import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import LandingPage from "@/components/landing/LandingPage";
import LandingPageV2 from "@/components/landing/v2/LandingPageV2";
import type { Metadata } from "next";
import { jsonLdText, landingJsonLd } from "@/lib/structured-data";

// One address for the landing: the earlier version (?v=1) and the language
// parameter (?lang=) are variants of "/".
export const metadata: Metadata = { alternates: { canonical: "/" } };

interface Props {
  searchParams: Promise<{ v?: string }>;
}

export default async function HomePage({ searchParams }: Props) {
  const session = await getServerSession(authOptions);

  if (session) {
    redirect("/documents");
  }

  const params = await searchParams;

  if (params.v === "1") {
    return <LandingPage />;
  }

  return (
    <>
      <LandingPageV2 />
      {/* Structured data from the page's own words (src/lib/structured-data.ts). */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdText(landingJsonLd()) }} />
    </>
  );
}
