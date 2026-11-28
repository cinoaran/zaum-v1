"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, Stethoscope } from "lucide-react";
import { format, getDay, parseISO, startOfDay } from "date-fns";
import { de } from "date-fns/locale";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";
import {
  examinations,
  locations,
  slotTimes,
  weekdays,
} from "@/lib/booking-data";

type Mode = "einzel" | "sammel";
type Payer = "selbst" | "arbeitgeber";

const MIN_PARTICIPANTS = 2;
const MAX_PARTICIPANTS = 50;
const STEPS = ["Untersuchung", "Wunschtermin", "Ihre Angaben"] as const;
const languages = ["Deutsch", "English", "Türkçe", "Русский", "العربية"];

// Platzhalter-Verfügbarkeit, bis eine echte Terminverwaltung angebunden ist.
function isSlotTaken(date: Date, slot: string) {
  const seed = date.getDate() + Number(slot.slice(0, 2)) + Number(slot.slice(3));
  return seed % 4 === 0;
}

const selectClass =
  "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50";

export function BookingForm({ initialMode = "einzel" }: { initialMode?: Mode }) {
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);
  const [mode, setMode] = useState<Mode>(initialMode);
  const [examId, setExamId] = useState(examinations[0].id);
  const [locationId, setLocationId] = useState(
    initialMode === "sammel" ? "betrieb" : "praxis",
  );
  const [dateValue, setDateValue] = useState("");
  const [slot, setSlot] = useState<string>();
  const [today, setToday] = useState<Date>();
  const [payer, setPayer] = useState<Payer>("selbst");
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    birth: "",
    email: "",
    phone: "",
    language: languages[0],
    company: "",
    contactPerson: "",
  });
  const [participants, setParticipants] = useState(5);

  // "Heute" erst im Browser bestimmen, damit die Seite statisch vorgerendert werden kann.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setToday(startOfDay(new Date()));
  }, []);

  const exam = examinations.find((e) => e.id === examId) ?? examinations[0];
  const location = locations[locationId];
  const date = dateValue ? parseISO(dateValue) : undefined;
  const dateValid =
    !!date &&
    !Number.isNaN(date.getTime()) &&
    (!today || date >= today) &&
    weekdays.includes(getDay(date));
  const dateLabel =
    date && dateValid ? format(date, "dd.MM.yyyy", { locale: de }) : "";
  const dateError = dateValue && !dateValid;

  const detailsValid =
    form.firstName.trim() &&
    form.lastName.trim() &&
    form.birth &&
    /\S+@\S+\.\S+/.test(form.email) &&
    form.phone.trim() &&
    (mode === "einzel" ||
      form.company.trim() &&
      form.contactPerson.trim());

  const summary = `${mode === "einzel" ? "Einzeltermin" : `Sammelbuchung (${participants} Personen)`} · ${exam.label} · ${location.label} · ${dateLabel} um ${slot ?? ""}`;
  const footer = `ab ${exam.price} € · ca. ${exam.minutes} Min.`;

  const availableLocations =
    mode === "einzel" ? ["praxis"] : ["betrieb", "praxis"];

  function changeMode(next: Mode) {
    setMode(next);
    setLocationId(next === "einzel" ? "praxis" : "betrieb");
  }

  function clampParticipants(value: number) {
    if (!Number.isFinite(value)) return MIN_PARTICIPANTS;
    return Math.min(MAX_PARTICIPANTS, Math.max(MIN_PARTICIPANTS, Math.round(value)));
  }

  function setField(key: keyof typeof form, value: string) {
    setForm((p) => ({ ...p, [key]: value }));
  }

  if (done) {
    const rows: [string, string][] = [
      ["Terminart", mode === "einzel" ? "Einzeltermin" : "Sammelbuchung"],
      ["Untersuchung", `${exam.label} (${footer})`],
      ["Durchführungsort", location.label],
      ["Wunschtermin", `${dateLabel}, ${slot} Uhr`],
      ["Name", `${form.firstName} ${form.lastName}`],
      ["Geburtsdatum", format(parseISO(form.birth), "dd.MM.yyyy")],
      ["E-Mail", form.email],
      ["Telefon", form.phone],
      ["Sprache", form.language],
      ...(mode === "sammel"
        ? ([
            ["Unternehmen", form.company],
            ["Ansprechpartner", form.contactPerson],
            ["Teilnehmende", String(participants)],
          ] as [string, string][])
        : []),
      [
        "Kostenübernahme",
        payer === "selbst" ? "Selbstzahler vor Ort" : "Arbeitgeber auf Rechnung",
      ],
    ];
    return (
      <div className="mx-auto w-full max-w-3xl rounded-2xl border bg-card p-6 shadow-card md:p-8">
        <div className="flex items-center gap-3">
          <CheckCircle2 className="size-10 text-primary" aria-hidden />
          <h2 className="font-heading text-xl font-semibold text-dark">
            Vielen Dank für Ihre Terminanfrage
          </h2>
        </div>
        <p className="mt-3 text-sm text-muted-foreground">
          Der Termin gilt erst nach persönlicher Bestätigung als verbindlich.
          Wir melden uns per E-Mail bei Ihnen.
        </p>
        <dl className="mt-5 divide-y text-sm">
          {rows.map(([label, value]) => (
            <div key={label} className="grid gap-1 py-2 sm:grid-cols-[12rem_1fr]">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="font-medium text-dark">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button variant="outline" onClick={() => setDone(false)}>
            <ArrowLeft aria-hidden />
            Angaben ändern
          </Button>
          <Link href="/" className={buttonVariants({ variant: "ghost" })}>
            Zur Startseite
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl overflow-hidden rounded-2xl border bg-card shadow-card">
      <div className="flex items-start justify-between gap-4 border-b px-6 py-5 md:px-8">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-primary">
            Terminassistent
          </p>
          <h2 className="mt-1 text-lg font-semibold text-dark">
            Schritt {step + 1} von {STEPS.length}
          </h2>
        </div>
        <div role="radiogroup" aria-label="Terminart" className="flex gap-2">
          {(
            [
              ["einzel", "Einzeltermin"],
              ["sammel", "Sammelbuchung"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={mode === id}
              onClick={() => changeMode(id)}
              className={cn(
                "rounded-full px-4 py-1.5 text-xs font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                mode === id
                  ? "bg-dark text-dark-foreground"
                  : "bg-muted text-muted-foreground hover:bg-muted/70",
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="px-6 py-6 md:px-8">
        <ol className="grid grid-cols-3 gap-3">
          {STEPS.map((label, i) => (
            <li key={label}>
              <div
                className={cn(
                  "h-1 rounded-full",
                  i <= step ? "bg-primary" : "bg-muted",
                )}
              />
              <span
                className={cn(
                  "mt-2 block text-xs",
                  i === step ? "font-medium text-dark" : "text-muted-foreground",
                )}
              >
                {label}
              </span>
            </li>
          ))}
        </ol>

        <div className="mt-8 min-h-64">
          {step === 0 && (
            <div className="grid gap-6">
              <div className="grid gap-2">
                <Label htmlFor="exam">1. Untersuchungsart</Label>
                <select
                  id="exam"
                  value={examId}
                  onChange={(e) => setExamId(e.target.value)}
                  className={selectClass}
                >
                  {examinations.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.label} · ab {e.price} € · ca. {e.minutes} Min.
                    </option>
                  ))}
                </select>
              </div>
              <fieldset className="grid gap-2">
                <legend className="mb-1 text-sm font-medium">
                  2. Durchführungsort
                </legend>
                <div className="grid gap-3 sm:grid-cols-3">
                  {availableLocations.map((id) => {
                    const l = locations[id];
                    const on = id === locationId;
                    return (
                      <button
                        key={id}
                        type="button"
                        role="radio"
                        aria-checked={on}
                        onClick={() => setLocationId(id)}
                        className={cn(
                          "rounded-xl border-2 p-4 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                          on ? "border-primary bg-secondary" : "hover:bg-muted",
                        )}
                      >
                        <Stethoscope className="size-4 text-primary" aria-hidden />
                        <span className="mt-3 block text-sm font-semibold text-dark">
                          {l.label}
                        </span>
                        <span className="block text-xs text-muted-foreground">
                          {l.hint}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>
              {mode === "sammel" && (
                <div className="grid gap-2">
                  <Label htmlFor="participants">3. Anzahl Personen</Label>
                  <div className="flex items-center gap-4">
                    <Slider
                      aria-label="Anzahl Personen"
                      min={MIN_PARTICIPANTS}
                      max={MAX_PARTICIPANTS}
                      step={1}
                      value={[participants]}
                      onValueChange={(v) =>
                        setParticipants(clampParticipants(Array.isArray(v) ? v[0] : v))
                      }
                      className="flex-1"
                    />
                    <Input
                      id="participants"
                      type="number"
                      inputMode="numeric"
                      min={MIN_PARTICIPANTS}
                      max={MAX_PARTICIPANTS}
                      value={participants}
                      onChange={(e) =>
                        setParticipants(clampParticipants(e.target.valueAsNumber))
                      }
                      className="w-24 text-right tabular-nums"
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {step === 1 && (
            <div className="grid gap-6 md:grid-cols-2">
              <div className="grid content-start gap-2">
                <Label htmlFor="date">
                  {mode === "sammel" ? "4." : "3."} Wunschtag
                </Label>
                <Input
                  id="date"
                  type="date"
                  value={dateValue}
                  min={today ? format(today, "yyyy-MM-dd") : undefined}
                  onChange={(e) => {
                    setDateValue(e.target.value);
                    setSlot(undefined);
                  }}
                />
                <p
                  className={cn(
                    "text-xs",
                    dateError ? "text-destructive" : "text-muted-foreground",
                  )}
                >
                  {dateError
                    ? "Bitte einen zukünftigen Werktag (Mo–Fr) wählen."
                    : "Datum eingeben oder im Kalender auswählen."}
                </p>
              </div>
              <div className="grid content-start gap-2">
                <span className="text-sm font-medium">Uhrzeit auswählen</span>
                {dateValid && date ? (
                  <div
                    role="radiogroup"
                    aria-label="Verfügbare Uhrzeiten"
                    className="grid grid-cols-2 gap-2"
                  >
                    {slotTimes.map((time) => {
                      const taken = isSlotTaken(date, time);
                      return (
                        <Button
                          key={time}
                          type="button"
                          role="radio"
                          aria-checked={slot === time}
                          disabled={taken}
                          variant="outline"
                          onClick={() => setSlot(time)}
                          className={cn(
                            "tabular-nums",
                            slot === time && "border-primary bg-secondary",
                            taken && "line-through",
                          )}
                        >
                          <Clock aria-hidden />
                          {time}
                        </Button>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground">
                    Bitte zuerst einen Wunschtag wählen.
                  </p>
                )}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="grid gap-5">
              <p className="text-sm text-muted-foreground">{summary}</p>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  aria-label="Vorname"
                  placeholder="Vorname"
                  autoComplete="given-name"
                  value={form.firstName}
                  onChange={(e) => setField("firstName", e.target.value)}
                />
                <Input
                  aria-label="Nachname"
                  placeholder="Nachname"
                  autoComplete="family-name"
                  value={form.lastName}
                  onChange={(e) => setField("lastName", e.target.value)}
                />
                <Input
                  aria-label="Geburtsdatum"
                  title="Geburtsdatum"
                  type="date"
                  autoComplete="bday"
                  value={form.birth}
                  onChange={(e) => setField("birth", e.target.value)}
                />
                <Input
                  aria-label="E-Mail-Adresse"
                  placeholder="E-Mail-Adresse"
                  type="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={(e) => setField("email", e.target.value)}
                />
                <Input
                  aria-label="Telefonnummer"
                  placeholder="Telefonnummer"
                  type="tel"
                  autoComplete="tel"
                  value={form.phone}
                  onChange={(e) => setField("phone", e.target.value)}
                />
                <select
                  aria-label="Sprache"
                  value={form.language}
                  onChange={(e) => setField("language", e.target.value)}
                  className={selectClass}
                >
                  {languages.map((l) => (
                    <option key={l}>{l}</option>
                  ))}
                </select>
                {mode === "sammel" && (
                  <>
                    <Input
                      aria-label="Unternehmen"
                      placeholder="Unternehmen"
                      autoComplete="organization"
                      value={form.company}
                      onChange={(e) => setField("company", e.target.value)}
                    />
                    <Input
                      aria-label="Ansprechpartner"
                      placeholder="Ansprechpartner"
                      required
                      value={form.contactPerson}
                      onChange={(e) => setField("contactPerson", e.target.value)}
                    />
                  </>
                )}
              </div>

              <fieldset className="grid gap-2">
                <legend className="mb-1 text-sm font-medium">
                  Kostenübernahme
                </legend>
                <div className="grid gap-3 sm:grid-cols-2">
                  {(
                    [
                      ["selbst", "Selbstzahler vor Ort"],
                      ["arbeitgeber", "Arbeitgeber auf Rechnung"],
                    ] as const
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      role="radio"
                      aria-checked={payer === id}
                      onClick={() => setPayer(id)}
                      className={cn(
                        "flex items-center gap-2 rounded-lg border px-4 py-2.5 text-left text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                        payer === id
                          ? "border-primary bg-secondary"
                          : "hover:bg-muted",
                      )}
                    >
                      <span
                        className={cn(
                          "size-3 rounded-full border",
                          payer === id
                            ? "border-primary bg-primary"
                            : "border-muted-foreground",
                        )}
                      />
                      {label}
                    </button>
                  ))}
                </div>
              </fieldset>

              <p className="rounded-lg bg-muted p-4 text-xs text-secondary-foreground">
                Ihre Daten nutzen wir ausschließlich zur Bearbeitung Ihrer
                Terminanfrage. Der Termin gilt erst nach persönlicher
                Bestätigung als verbindlich.{" "}
                <Link href="/datenschutz" className="underline">
                  Datenschutzerklärung
                </Link>
              </p>
            </div>
          )}
        </div>

        <div className="mt-6 border-t pt-6">
          <div className="flex items-center justify-between">
            {step > 0 ? (
              <Button variant="ghost" onClick={() => setStep(step - 1)}>
                Zurück
              </Button>
            ) : (
              <span />
            )}
            {step === 0 && (
              <Button onClick={() => setStep(1)}>
                Weiter <ArrowRight aria-hidden />
              </Button>
            )}
            {step === 1 && (
              <Button
                disabled={!dateValid || !slot}
                onClick={() => setStep(2)}
              >
                Weiter <ArrowRight aria-hidden />
              </Button>
            )}
            {step === 2 && (
              <Button disabled={!detailsValid} onClick={() => setDone(true)}>
                Terminanfrage senden <ArrowRight aria-hidden />
              </Button>
            )}
          </div>
          <p className="mt-2 text-right text-xs text-muted-foreground">
            {footer}
          </p>
        </div>
      </div>
    </div>
  );
}
