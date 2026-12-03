import type { Metadata } from "next";
import Link from "next/link";
import CtaBand from "@/components/CtaBand";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <>
      <div style={{ background: "var(--navy)", color: "#fff" }}>
        <header className="section" style={{ paddingTop: 76, paddingBottom: 76 }}>
          <div className="eyebrow" style={{ marginBottom: 20 }}>
            [ 404 ]
          </div>
          <h1 className="h1" style={{ marginBottom: 22, maxWidth: 820 }}>
            We couldn&apos;t find that page.
          </h1>
          <p style={{ fontSize: 19, lineHeight: 1.65, color: "var(--text-on-navy)", margin: "0 0 32px", maxWidth: 640 }}>
            The page may have moved when we rebuilt the site. Try one of these instead.
          </p>
          <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
            <Link href="/" className="btn btnBlue">
              Home →
            </Link>
            <Link href="/services" className="btn btnOutlineNavy">
              Services
            </Link>
            <Link href="/insights" className="btn btnOutlineNavy">
              Insights
            </Link>
          </div>
        </header>
      </div>
      <CtaBand heading="Looking for a Walmart or Sam's Club broker?" buttonLabel="Get in touch →" />
    </>
  );
}
