import type {Metadata} from "next";
import {Suspense} from "react";
import {BookingForm} from "@/components/booking-form";

export const metadata: Metadata = {
  title: "Online-Termin buchen",
  description:
    "Online Einzel- oder Gruppentermin bei ZAUM Berlin wählen: Arbeits-, Umwelt- und Verkehrsmedizin, persönlich und digital. Jetzt unverbindlich anfragen.",
  alternates: {canonical: "/bookings"},
  openGraph: {
    title: "Online-Termin buchen | ZAUM Berlin",
    description:
      "Wählen Sie Ihren Wunschtermin für Einzel- oder Gruppenberatung – bequem online.",
    url: "/bookings",
    type: "website",
  },
};

type SearchParams = Promise<{[key: string]: string | string[] | undefined}>;

async function BookingFormWithMode({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const {type} = await searchParams;
  const initialMode = type === "gruppe" ? "gruppe" : "einzel";
  return <BookingForm key={initialMode} initialMode={initialMode} />;
}

function BookingFormSkeleton() {
  return (
    <div
      aria-hidden
      className="mx-auto w-full max-w-3xl animate-pulse overflow-hidden rounded-2xl border bg-card shadow-card"
    >
      <div className="flex items-start justify-between gap-4 border-b px-6 py-5 md:px-8">
        <div className="grid gap-3">
          <div className="h-3 w-28 rounded bg-muted" />
          <div className="h-5 w-36 rounded bg-muted" />
        </div>
        <div className="flex gap-2">
          <div className="h-7 w-24 rounded-full bg-muted" />
          <div className="h-7 w-28 rounded-full bg-muted" />
        </div>
      </div>
      <div className="px-6 py-6 md:px-8">
        <div className="grid grid-cols-3 gap-3">
          {[0, 1, 2].map((step) => (
            <div key={step} className="grid gap-2">
              <div className="h-1 rounded-full bg-muted" />
              <div className="h-3 w-20 rounded bg-muted" />
            </div>
          ))}
        </div>
        <div className="mt-8 min-h-64 space-y-6">
          <div className="grid gap-2">
            <div className="h-4 w-40 rounded bg-muted" />
            <div className="h-10 rounded-lg border bg-muted/50" />
          </div>
          <div className="grid gap-3">
            <div className="mb-1 h-4 w-36 rounded bg-muted" />
            <div className="grid gap-3 sm:grid-cols-3">
              {[0, 1, 2].map((location) => (
                <div
                  key={location}
                  className="grid gap-3 rounded-xl border-2 p-4"
                >
                  <div className="size-4 rounded bg-muted" />
                  <div className="grid gap-2">
                    <div className="h-4 w-24 rounded bg-muted" />
                    <div className="h-3 w-32 rounded bg-muted" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="mt-6 border-t pt-6">
          <div className="flex justify-end">
            <div className="h-10 w-24 rounded-lg bg-muted" />
          </div>
          <div className="mt-3 ml-auto h-3 w-28 rounded bg-muted" />
        </div>
      </div>
    </div>
  );
}

export default function BookingsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <>
      <section className="bg-surface py-12 md:py-16">
        <div className="mx-auto w-full max-w-page px-6 text-center">
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-primary">
            Einfach online buchen
          </p>
          <h1 className="font-heading text-3xl font-bold text-dark sm:text-4xl md:text-5xl">
            Ihr Termin. Ihr Weg.
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base text-muted-foreground md:text-lg">
            Wählen Sie Ihre Untersuchung und finden Sie den passenden Termin –
            unkompliziert und transparent.
          </p>
        </div>
      </section>
      <section className="py-section">
        <div className="mx-auto w-full max-w-page px-6">
          <Suspense fallback={<BookingFormSkeleton />}>
            <BookingFormWithMode searchParams={searchParams} />
          </Suspense>
        </div>
      </section>
    </>
  );
}
