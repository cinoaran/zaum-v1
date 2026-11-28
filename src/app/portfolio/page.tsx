import type {Metadata} from "next";
import {PortfolioExplorer} from "@/components/portfolio-explorer";

export const metadata: Metadata = {
  title: "Leistungen",
  description:
    "Entdecken Sie die Leistungen von ZAUM Berlin in Arbeitsmedizin, Arbeitssicherheit, Reisemedizin und Verkehrsmedizin.",
  alternates: {canonical: "/portfolio"},
  openGraph: {
    title: "Leistungen | ZAUM Berlin",
    description:
      "Arbeitsmedizin, Arbeitssicherheit, Reisemedizin, Beratung und Verkehrsmedizin bei ZAUM Berlin.",
    url: "/portfolio",
    type: "website",
  },
};

export default function PortfolioPage() {
  return (
    <>
      <section className="bg-surface py-12 md:py-16">
        <div className="mx-auto w-full max-w-page px-6 text-center">
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-primary">
            ZAUM Berlin
          </p>
          <h1 className="font-heading text-3xl font-bold text-dark sm:text-4xl md:text-5xl">
            Unsere Leistungen
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base text-muted-foreground md:text-lg">
            Entdecken Sie unsere Angebote für Unternehmen und Privatpersonen –
            von der Arbeitsmedizin bis zur Verkehrsmedizin.
          </p>
        </div>
      </section>
      <section className="py-section">
        <div className="mx-auto w-full max-w-page px-6">
          <PortfolioExplorer />
        </div>
      </section>
    </>
  );
}
