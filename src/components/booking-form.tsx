"use client";

import {useEffect, useState} from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Stethoscope,
} from "lucide-react";
import {format, parseISO, startOfDay} from "date-fns";
import {de} from "date-fns/locale";
import {Button, buttonVariants} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {Label} from "@/components/ui/label";
import {Slider} from "@/components/ui/slider";
import {cn} from "@/lib/utils";
import {
  languages,
  examinations,
  locations,
  slotTimes,
} from "@/lib/booking-data";
import {
  bookingDetailsSchema,
  bookingSelectionSchema,
  createBookingDaySchema,
  createBookingScheduleSchema,
  isSlotTaken,
  type BookingContactFields,
  type BookingMode,
  type BookingPayer,
} from "@/lib/schemas/booking-form";

const MIN_PARTICIPANTS = 5;
const MAX_PARTICIPANTS = 50;
const STEPS = ["Untersuchung", "Wunschtermin", "Ihre Angaben"] as const;

const selectClass =
  "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50";

export function BookingForm({
  initialMode = "einzel",
}: {
  initialMode?: BookingMode;
}) {
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [mode, setMode] = useState<BookingMode>(initialMode);
  const [examId, setExamId] = useState(examinations[0].id);
  const [locationId, setLocationId] = useState(
    initialMode === "einzel" ? "praxis" : "betrieb",
  );
  const [dateValue, setDateValue] = useState("");
  const [slot, setSlot] = useState<string>();
  const [today, setToday] = useState<Date>();
  const [payer, setPayer] = useState<BookingPayer>("selbst");
  const [form, setForm] = useState<BookingContactFields>({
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
  const scheduleSchema = createBookingScheduleSchema(today);
  const dateValid = createBookingDaySchema(today).safeParse(dateValue).success;
  const date = dateValid ? parseISO(dateValue) : undefined;
  const dateLabel = date ? format(date, "dd.MM.yyyy", {locale: de}) : "";

  const summary = `${mode === "einzel" ? "Einzeltermin" : `Gruppentermin (${participants} Personen)`} · ${exam.label} · ${location.label} · ${dateLabel} um ${slot ?? ""}`;
  const footer = `ab ${exam.price} € · ca. ${exam.minutes} Min.`;

  const availableLocations =
    mode === "einzel" ? ["praxis"] : ["betrieb", "praxis"];

  function clearError(key: string) {
    setErrors((current) => {
      const relatedKeys = Object.keys(current).filter(
        (errorKey) =>
          errorKey === key ||
          errorKey.startsWith(`${key}.`) ||
          key.startsWith(`${errorKey}.`),
      );
      if (relatedKeys.length === 0) return current;
      const next = {...current};
      for (const errorKey of relatedKeys) delete next[errorKey];
      return next;
    });
  }

  function validationAttributes(key: string) {
    return {
      "aria-invalid": Boolean(errors[key]),
      "aria-describedby": errors[key] ? `error-${key}` : undefined,
    };
  }

  function fieldError(key: string) {
    if (!errors[key]) return null;
    return (
      <p id={`error-${key}`} role="alert" className="text-sm text-destructive">
        {errors[key]}
      </p>
    );
  }

  function validateStep() {
    const result =
      step === 0
        ? bookingSelectionSchema.safeParse({
            mode,
            examId,
            locationId,
            participants,
          })
        : step === 1
          ? scheduleSchema.safeParse({dateValue, slot: slot ?? ""})
          : bookingDetailsSchema.safeParse({...form, mode, payer});

    if (!result.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of result.error.issues) {
        const key = issue.path.join(".");
        if (nextErrors[key] === undefined) nextErrors[key] = issue.message;
      }
      setErrors(nextErrors);
      return false;
    }

    setErrors({});
    return true;
  }

  function continueToNextStep() {
    if (!validateStep()) return;
    if (step === STEPS.length - 1) {
      setDone(true);
      return;
    }
    setStep((current) => current + 1);
  }

  function changeMode(next: BookingMode) {
    setMode(next);
    setLocationId(next === "einzel" ? "praxis" : "betrieb");
    setErrors({});
  }

  function clampParticipants(value: number) {
    if (!Number.isFinite(value)) return MIN_PARTICIPANTS;
    return Math.min(
      MAX_PARTICIPANTS,
      Math.max(MIN_PARTICIPANTS, Math.round(value)),
    );
  }

  function setField(key: keyof BookingContactFields, value: string) {
    setForm((p) => ({...p, [key]: value}));
    clearError(key);
  }

  if (done) {
    const rows: [string, string][] = [
      ["Terminart", mode === "einzel" ? "Einzeltermin" : "Gruppentermin"],
      ["Untersuchung", `${exam.label} (${footer})`],
      ["Durchführungsort", location.label],
      ["Wunschtermin", `${dateLabel}, ${slot} Uhr`],
      ["Name", `${form.firstName} ${form.lastName}`],
      ["Geburtsdatum", format(parseISO(form.birth), "dd.MM.yyyy")],
      ["E-Mail", form.email],
      ["Telefon", form.phone],
      ["Sprache", form.language],
      ...(mode === "einzel"
        ? ([
            ["Unternehmen", form.company],
            ["Ansprechpartner", form.contactPerson],
            ["Teilnehmende", String(participants)],
          ] as [string, string][])
        : []),
      [
        "Kostenübernahme",
        payer === "selbst"
          ? "Selbstzahler vor Ort"
          : "Arbeitgeber auf Rechnung",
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
            <div
              key={label}
              className="grid gap-1 py-2 sm:grid-cols-[12rem_1fr]"
            >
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
          <Link href="/" className={buttonVariants({variant: "ghost"})}>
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
              ["gruppe", "Gruppentermin"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={mode === id}
              onClick={() => changeMode(id)}
              className={cn(
                "rounded-full px-4 py-1.5 text-xs font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/5 cursor-pointer hover:border-primary hover:border-bs-accent-foreground",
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
                  i === step
                    ? "font-medium text-dark"
                    : "text-muted-foreground",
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
                  {...validationAttributes("examId")}
                  onChange={(e) => {
                    setExamId(e.target.value);
                    clearError("examId");
                  }}
                  className={selectClass}
                >
                  {examinations.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.label} · ab {e.price} € · ca. {e.minutes} Min.
                    </option>
                  ))}
                </select>
                {fieldError("examId")}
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
                        onClick={() => {
                          setLocationId(id);
                          clearError("locationId");
                        }}
                        className={cn(
                          "rounded-xl border-2 p-4 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                          on ? "border-primary bg-secondary" : "hover:bg-muted",
                        )}
                      >
                        <Stethoscope
                          className="size-4 text-primary"
                          aria-hidden
                        />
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
                {fieldError("locationId")}
              </fieldset>
              {mode === "gruppe" && (
                <div className="grid gap-2">
                  <Label htmlFor="participants">
                    3. Anzahl min {MIN_PARTICIPANTS} Personen.
                  </Label>
                  <div className="flex items-center gap-4">
                    <Slider
                      aria-label="Anzahl Personen"
                      min={MIN_PARTICIPANTS}
                      max={MAX_PARTICIPANTS}
                      step={1}
                      value={[participants]}
                      aria-invalid={Boolean(errors.participants)}
                      aria-describedby={
                        errors.participants ? "error-participants" : undefined
                      }
                      onValueChange={(v) => {
                        setParticipants(
                          clampParticipants(Array.isArray(v) ? v[0] : v),
                        );
                        clearError("participants");
                      }}
                      className="flex-1"
                    />
                    <Input
                      id="participants"
                      type="number"
                      inputMode="numeric"
                      min={MIN_PARTICIPANTS}
                      max={MAX_PARTICIPANTS}
                      value={participants}
                      {...validationAttributes("participants")}
                      onChange={(e) => {
                        setParticipants(
                          clampParticipants(e.target.valueAsNumber),
                        );
                        clearError("participants");
                      }}
                      className="w-fit font-extrabold text-center pl-7 tabular-nums"
                    />
                  </div>
                  {fieldError("participants")}
                </div>
              )}
            </div>
          )}

          {step === 1 && (
            <div className="grid gap-6 md:grid-cols-2">
              <div className="grid content-start gap-2">
                <Label htmlFor="date">
                  {mode === "gruppe" ? "4." : "3."} Wunschtag
                </Label>
                <Input
                  id="date"
                  type="date"
                  value={dateValue}
                  min={today ? format(today, "yyyy-MM-dd") : undefined}
                  {...validationAttributes("dateValue")}
                  onChange={(e) => {
                    setDateValue(e.target.value);
                    setSlot(undefined);
                    clearError("dateValue");
                    clearError("slot");
                  }}
                />
                <p
                  className={cn(
                    "text-xs",
                    dateValue && !dateValid
                      ? "text-destructive"
                      : "text-muted-foreground",
                  )}
                >
                  {dateValue && !dateValid
                    ? "Bitte einen zukünftigen Werktag (Mo–Fr) wählen."
                    : "Datum eingeben oder im Kalender auswählen."}
                </p>
                {fieldError("dateValue")}
              </div>
              <div className="grid content-start gap-2">
                <span className="text-sm font-medium">Uhrzeit auswählen</span>
                {dateValid && date ? (
                  <div
                    role="radiogroup"
                    aria-label="Verfügbare Uhrzeiten"
                    aria-invalid={Boolean(errors.slot)}
                    aria-describedby={errors.slot ? "error-slot" : undefined}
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
                          onClick={() => {
                            setSlot(time);
                            clearError("slot");
                          }}
                          className={cn(
                            "tabular-nums",
                            slot === time &&
                              "border-primary bg-primary/15 text-primary ring-1 ring-primary hover:bg-primary/20 hover:text-primary",
                            taken && "line-through",
                          )}
                        >
                          <Clock aria-hidden />
                          {time}
                          {slot === time && <Check aria-hidden />}
                        </Button>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground">
                    Bitte zuerst einen Wunschtag wählen.
                  </p>
                )}
                {fieldError("slot")}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="grid gap-5">
              <p className="text-sm text-muted-foreground">{summary}</p>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-1.5">
                  <Input
                    aria-label="Vorname"
                    placeholder="Vorname"
                    autoComplete="given-name"
                    required
                    value={form.firstName}
                    {...validationAttributes("firstName")}
                    onChange={(e) => setField("firstName", e.target.value)}
                  />
                  {fieldError("firstName")}
                </div>
                <div className="grid gap-1.5">
                  <Input
                    aria-label="Nachname"
                    placeholder="Nachname"
                    autoComplete="family-name"
                    required
                    value={form.lastName}
                    {...validationAttributes("lastName")}
                    onChange={(e) => setField("lastName", e.target.value)}
                  />
                  {fieldError("lastName")}
                </div>
                <div className="grid gap-1.5">
                  <Input
                    aria-label="Geburtsdatum"
                    title="Geburtsdatum"
                    type="date"
                    autoComplete="bday"
                    required
                    value={form.birth}
                    {...validationAttributes("birth")}
                    onChange={(e) => setField("birth", e.target.value)}
                  />
                  {fieldError("birth")}
                </div>
                <div className="grid gap-1.5">
                  <Input
                    aria-label="E-Mail-Adresse"
                    placeholder="E-Mail-Adresse"
                    type="email"
                    autoComplete="email"
                    required
                    value={form.email}
                    {...validationAttributes("email")}
                    onChange={(e) => setField("email", e.target.value)}
                  />
                  {fieldError("email")}
                </div>
                <div className="grid gap-1.5">
                  <Input
                    aria-label="Telefonnummer"
                    placeholder="Telefonnummer"
                    type="tel"
                    autoComplete="tel"
                    required
                    value={form.phone}
                    {...validationAttributes("phone")}
                    onChange={(e) => setField("phone", e.target.value)}
                  />
                  {fieldError("phone")}
                </div>
                <div className="grid gap-1.5">
                  <select
                    aria-label="Sprache"
                    value={form.language}
                    {...validationAttributes("language")}
                    onChange={(e) => setField("language", e.target.value)}
                    className={selectClass}
                  >
                    {languages.map((l) => (
                      <option key={l}>{l}</option>
                    ))}
                  </select>
                  {fieldError("language")}
                </div>
                {mode === "gruppe" && (
                  <>
                    <div className="grid gap-1.5">
                      <Input
                        aria-label="Unternehmen"
                        placeholder="Unternehmen"
                        autoComplete="organization"
                        required
                        value={form.company}
                        {...validationAttributes("company")}
                        onChange={(e) => setField("company", e.target.value)}
                      />
                      {fieldError("company")}
                    </div>
                    <div className="grid gap-1.5">
                      <Input
                        aria-label="Ansprechpartner"
                        placeholder="Ansprechpartner"
                        required
                        value={form.contactPerson}
                        {...validationAttributes("contactPerson")}
                        onChange={(e) =>
                          setField("contactPerson", e.target.value)
                        }
                      />
                      {fieldError("contactPerson")}
                    </div>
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
                      onClick={() => {
                        setPayer(id);
                        clearError("payer");
                      }}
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
                {fieldError("payer")}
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
              <Button
                variant="default"
                className="cursor-pointer hover:border-primary hover:border-bs-accent-foreground"
                onClick={() => {
                  setErrors({});
                  setStep(step - 1);
                }}
              >
                <ArrowLeft aria-hidden /> Zurück
              </Button>
            ) : (
              <span />
            )}
            {step === 0 && (
              <Button
                onClick={continueToNextStep}
                className="cursor-pointer hover:border-primary hover:border-bs-accent-foreground"
              >
                Weiter <ArrowRight aria-hidden />
              </Button>
            )}
            {step === 1 && (
              <Button
                onClick={continueToNextStep}
                className="cursor-pointer hover:border-primary hover:border-bs-accent-foreground"
              >
                Weiter <ArrowRight aria-hidden />
              </Button>
            )}
            {step === 2 && (
              <Button
                onClick={continueToNextStep}
                className="cursor-pointer hover:border-primary hover:border-bs-accent-foreground"
              >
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
