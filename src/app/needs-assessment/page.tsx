import type {Metadata} from "next";
import {NeedsCalculator} from "@/components/needs-calculator";

export const metadata: Metadata = {
  title: "Betreuungsbedarf berechnen",
  description:
    "Betriebsärztlichen und sicherheitstechnischen Betreuungsbedarf Ihres Unternehmens in Berlin berechnen – schnell, kostenlos und unverbindlich.",
  alternates: {canonical: "/needs-assessment"},
  openGraph: {
    title: "Betreuungsbedarf berechnen | ZAUM Berlin",
    description:
      "Ermitteln Sie in wenigen Schritten den Betreuungsbedarf Ihres Unternehmens.",
    url: "/needs-assessment",
    type: "website",
  },
};

export default function NeedsAssessmentPage() {
  return (
    <>
      <section className="bg-surface py-12 md:py-16">
        <div className="mx-auto w-full max-w-page px-6 text-center">
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-primary">
            Für Unternehmen · DGUV Vorschrift 2
          </p>
          <h1 className="font-heading text-3xl font-bold text-dark sm:text-4xl md:text-5xl">
            Betreuungsbedarf berechnen
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base text-muted-foreground md:text-lg">
            Erhalten Sie eine erste Orientierung zur Grundbetreuungszeit nach
            Anlage 1.
          </p>
          <p className="mx-auto mt-4 max-w-2xl text-base text-muted-foreground md:text-lg">
            Die individuelle Bewertung erfolgt im persönlichen Gespräch.
          </p>
        </div>
      </section>
      <section className="py-section">
        <div className="mx-auto w-full max-w-page px-6">
          <NeedsCalculator />
        </div>
      </section>
    </>
  );
}
