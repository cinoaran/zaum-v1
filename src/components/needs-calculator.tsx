"use client";

import {useMemo, useState} from "react";
import Link from "next/link";
import {ArrowLeft, ArrowRight, Check, Clock} from "lucide-react";
import {Button, buttonVariants} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {Label} from "@/components/ui/label";
import {Slider} from "@/components/ui/slider";
import {cn} from "@/lib/utils";
import {
  needsCalculatorActivitySchema,
  needsCalculatorContactSchema,
  needsCalculatorEmployeeSchema,
  type NeedsCalculatorContact,
} from "@/lib/needs-calculator-schema";
import {
  activities,
  branches,
  groupHours,
  workTimeClasses,
} from "@/lib/needs-data";

const MAX_PER_CLASS = 1000;
const SLIDER_MAX = 250;
const STEPS = ["Beschäftigte", "Tätigkeiten", "Kontaktdaten"] as const;

const numberFormat = new Intl.NumberFormat("de-DE", {
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

function clampCount(value: number) {
  if (!Number.isFinite(value)) return 0;
  return Math.min(MAX_PER_CLASS, Math.max(0, Math.round(value)));
}

const emptyContact: NeedsCalculatorContact = {
  company: "",
  address: "",
  person: "",
  email: "",
  phone: "",
  bg: "",
  wz: "",
  start: "",
};

const contactFields: {
  key: keyof NeedsCalculatorContact;
  label: string;
  type?: string;
  required?: boolean;
}[] = [
  {key: "company", label: "Unternehmensname", required: true},
  {key: "address", label: "Adresse / Standorte", required: true},
  {key: "person", label: "Ansprechpartner", required: true},
  {key: "email", label: "E-Mail", type: "email", required: true},
  {key: "phone", label: "Telefon", type: "tel", required: true},
  {key: "bg", label: "Berufsgenossenschaft"},
  {key: "wz", label: "WZ-Code (optional)"},
  {key: "start", label: "Gewünschter Beginn", type: "month"},
];

export function NeedsCalculator() {
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [branchId, setBranchId] = useState(branches[0].id);
  const [counts, setCounts] = useState<Record<string, number>>({
    full: 0,
    part: 0,
    mini: 0,
  });
  const [model, setModel] = useState<"regel" | "unternehmer">("regel");
  const [selected, setSelected] = useState<string[]>([]);
  const [ownRoom, setOwnRoom] = useState<boolean | null>(null);
  const [contact, setContact] = useState<NeedsCalculatorContact>(emptyContact);

  const branch = branches.find((b) => b.id === branchId) ?? branches[0];
  const perPerson = groupHours[branch.group];
  const weighted = workTimeClasses.reduce(
    (sum, c) => sum + counts[c.id] * c.factor,
    0,
  );
  const total = weighted * perPerson;
  const gCodes = useMemo(
    () =>
      Array.from(
        new Set(
          activities.filter((a) => selected.includes(a.id)).flatMap((a) => a.g),
        ),
      ).sort((a, b) => a.localeCompare(b, "de", {numeric: true})),
    [selected],
  );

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

  function validateStep() {
    const result =
      step === 0
        ? needsCalculatorEmployeeSchema.safeParse({branchId, counts, model})
        : step === 1
          ? needsCalculatorActivitySchema.safeParse({selected, ownRoom})
          : needsCalculatorContactSchema.safeParse(contact);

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

  function toggleActivity(id: string) {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }

  if (done) {
    const rows: [string, string][] = [
      ["Branche", `${branch.label} (Gruppe ${branch.group})`],
      ...workTimeClasses.map((c): [string, string] => [
        `Beschäftigte ${c.label}`,
        String(counts[c.id]),
      ]),
      ["Gewichtete Beschäftigte", numberFormat.format(weighted)],
      ["Grundbetreuungszeit", `${numberFormat.format(total)} Std. / Jahr`],
      [
        "Betreuungsform",
        model === "regel" ? "Regelbetreuung" : "Unternehmermodell",
      ],
      [
        "Tätigkeiten",
        selected.length
          ? activities
              .filter((a) => selected.includes(a.id))
              .map((a) => a.label)
              .join(", ")
          : "–",
      ],
      ["Vorsorge-Anhaltspunkte", gCodes.length ? gCodes.join(", ") : "–"],
      [
        "Eigener Untersuchungsraum",
        ownRoom === null ? "–" : ownRoom ? "Ja" : "Nein",
      ],
      ["Unternehmen", contact.company],
      ["Adresse / Standorte", contact.address],
      ["Ansprechpartner", contact.person],
      ["E-Mail", contact.email],
      ["Telefon", contact.phone],
      ["Berufsgenossenschaft", contact.bg || "–"],
      ["WZ-Code", contact.wz || "–"],
      ["Gewünschter Beginn", contact.start || "–"],
    ];
    return (
      <div className="mx-auto w-full max-w-3xl rounded-2xl border bg-card p-6 shadow-card md:p-8">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <Check className="size-5" aria-hidden />
          </span>
          <h2 className="font-heading text-xl font-semibold text-dark">
            Vielen Dank – Ihre Angaben im Überblick
          </h2>
        </div>
        <dl className="mt-6 divide-y text-sm">
          {rows.map(([label, value]) => (
            <div
              key={label}
              className="grid gap-1 py-2 sm:grid-cols-[14rem_1fr]"
            >
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="font-medium text-dark">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-xs text-muted-foreground">
          Unverbindliche Erstberechnung nach DGUV Vorschrift 2, Anlage 1. Die
          betriebsspezifische Betreuung kommt hinzu.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button
            variant="default"
            className="cursor-pointer hover:border-primary hover:border-bs-accent-foreground"
            onClick={() => setDone(false)}
          >
            <ArrowLeft aria-hidden />
            Angaben ändern
          </Button>
          <Link href="/bookings" className={buttonVariants()}>
            Diese Angaben bestätigen
            <ArrowRight aria-hidden />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-5xl overflow-hidden rounded-2xl border bg-card shadow-card">
      <div className="flex items-start justify-between gap-4 px-6 pt-6 md:px-8">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-primary">
            DGUV V2 · Anlage 1
          </p>
          <h2 className="mt-1 text-lg font-semibold text-dark">
            Schritt {step + 1} von {STEPS.length}
          </h2>
        </div>
        <span className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">
          Gruppe {branch.group} · {numberFormat.format(perPerson)} Std.
        </span>
      </div>

      <ol className="mt-4 grid grid-cols-3 gap-3 border-b px-6 pb-4 md:px-8">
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

      <div className="grid gap-6 p-6 md:p-8 lg:grid-cols-[1fr_17rem]">
        <div className="flex min-w-0 flex-col gap-8">
          {step === 0 && (
            <>
              <div className="grid gap-2">
                <Label htmlFor="branch">Branche &amp; Gefahrengruppe</Label>
                <select
                  id="branch"
                  value={branchId}
                  aria-invalid={Boolean(errors.branchId)}
                  aria-describedby={
                    errors.branchId ? "error-branchId" : undefined
                  }
                  onChange={(e) => {
                    setBranchId(e.target.value);
                    clearError("branchId");
                  }}
                  className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  {branches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.label}
                    </option>
                  ))}
                </select>
                {errors.branchId && (
                  <p
                    id="error-branchId"
                    role="alert"
                    className="text-sm text-destructive"
                  >
                    {errors.branchId}
                  </p>
                )}
                <p className="text-xs text-muted-foreground">
                  Schnelle Orientierung; die endgültige Einstufung erfolgt
                  anhand Ihrer tatsächlichen Tätigkeiten.
                </p>
                <div className="flex flex-wrap gap-2">
                  {([1, 2, 3] as const).map((g) => (
                    <span
                      key={g}
                      className={cn(
                        "rounded-full border px-3 py-1 text-xs font-medium",
                        g === branch.group
                          ? "border-dark bg-dark text-dark-foreground"
                          : "text-muted-foreground",
                      )}
                    >
                      Gruppe {g} · {numberFormat.format(groupHours[g])} Std.
                    </span>
                  ))}
                </div>
              </div>

              <fieldset
                className="grid gap-3"
                aria-invalid={Boolean(errors.counts)}
                aria-describedby={errors.counts ? "error-counts" : undefined}
              >
                <legend className="mb-1 text-sm font-medium">
                  Beschäftigte nach Wochenarbeitszeit
                </legend>
                {workTimeClasses.map((c) => {
                  const countError = errors[`counts.${c.id}`];
                  return (
                    <div
                      key={c.id}
                      className="grid gap-3 rounded-xl border p-4 sm:grid-cols-[11rem_1fr_5rem] sm:items-center"
                    >
                      <Label htmlFor={`count-${c.id}`} className="text-sm">
                        {c.label}{" "}
                        {/* <span className="text-xs text-muted-foreground">
                        (Faktor {c.factor})
                      </span> */}
                      </Label>
                      <Slider
                        aria-label={`Beschäftigte ${c.label}`}
                        min={0}
                        max={SLIDER_MAX}
                        step={1}
                        value={[Math.min(counts[c.id], SLIDER_MAX)]}
                        onValueChange={(v) => {
                          setCounts((p) => ({
                            ...p,
                            [c.id]: clampCount(Array.isArray(v) ? v[0] : v),
                          }));
                          clearError(`counts.${c.id}`);
                        }}
                      />
                      <Input
                        id={`count-${c.id}`}
                        type="number"
                        inputMode="numeric"
                        min={0}
                        max={MAX_PER_CLASS}
                        value={counts[c.id]}
                        aria-invalid={Boolean(countError)}
                        aria-describedby={
                          countError ? `error-count-${c.id}` : undefined
                        }
                        onChange={(e) => {
                          setCounts((p) => ({
                            ...p,
                            [c.id]: clampCount(e.target.valueAsNumber),
                          }));
                          clearError(`counts.${c.id}`);
                        }}
                        className="text-right tabular-nums"
                      />
                      {countError && (
                        <p
                          id={`error-count-${c.id}`}
                          role="alert"
                          className="text-sm text-destructive sm:col-span-3"
                        >
                          {countError}
                        </p>
                      )}
                    </div>
                  );
                })}
                {errors.counts && (
                  <p
                    id="error-counts"
                    role="alert"
                    className="text-sm text-destructive"
                  >
                    {errors.counts}
                  </p>
                )}
              </fieldset>

              <fieldset className="grid gap-3">
                <legend className="mb-1 text-sm font-medium">
                  Betreuungsform
                </legend>
                <div className="grid gap-3 sm:grid-cols-2">
                  {(
                    [
                      ["regel", "Regelbetreuung"],
                      ["unternehmer", "Unternehmermodell"],
                    ] as const
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      role="radio"
                      aria-checked={model === id}
                      onClick={() => {
                        setModel(id);
                        clearError("model");
                      }}
                      className={cn(
                        "flex items-center gap-2 rounded-lg border px-4 py-2.5 text-left text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                        model === id
                          ? "border-primary bg-secondary"
                          : "hover:bg-muted",
                      )}
                    >
                      <span
                        className={cn(
                          "size-3 rounded-full border",
                          model === id
                            ? "border-primary bg-primary"
                            : "border-muted-foreground",
                        )}
                      />
                      {label}
                    </button>
                  ))}
                </div>
                {errors.model && (
                  <p role="alert" className="text-sm text-destructive">
                    {errors.model}
                  </p>
                )}
              </fieldset>
            </>
          )}

          {step === 1 && (
            <>
              <fieldset className="grid gap-3">
                <legend className="mb-1 text-sm font-medium">
                  Tätigkeiten &amp; Gefährdungen{" "}
                  <span className="font-normal text-muted-foreground">
                    (Mehrfachauswahl)
                  </span>
                </legend>
                <div className="grid gap-2 sm:grid-cols-2">
                  {activities.map((a) => {
                    const on = selected.includes(a.id);
                    return (
                      <label
                        key={a.id}
                        className={cn(
                          "flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm",
                          on ? "border-primary bg-secondary" : "hover:bg-muted",
                        )}
                      >
                        <input
                          type="checkbox"
                          checked={on}
                          onChange={() => {
                            toggleActivity(a.id);
                            clearError("selected");
                          }}
                          className="size-4 accent-primary"
                        />
                        {a.label}
                      </label>
                    );
                  })}
                </div>
                {errors.selected && (
                  <p role="alert" className="text-sm text-destructive">
                    {errors.selected}
                  </p>
                )}
              </fieldset>

              <div className="grid gap-2">
                <h3 className="text-sm font-medium">
                  Abgeleitete Vorsorge-Anhaltspunkte
                </h3>
                <div className="flex flex-wrap gap-2">
                  {gCodes.length ? (
                    gCodes.map((g) => (
                      <span
                        key={g}
                        className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground"
                      >
                        {g}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-muted-foreground">
                      Noch keine Tätigkeit gewählt.
                    </span>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">
                  Unverbindliche Orientierung: Vorsorgebedarfe müssen im Rahmen
                  der Gefährdungsbeurteilung fachkundig ermittelt werden.
                </p>
              </div>

              <fieldset className="grid gap-3">
                <legend className="mb-1 text-sm font-medium">
                  Eigener Untersuchungsraum im Unternehmen vorhanden?
                </legend>
                <div className="flex gap-3">
                  {(
                    [
                      [true, "Ja"],
                      [false, "Nein"],
                    ] as const
                  ).map(([val, label]) => (
                    <button
                      key={label}
                      type="button"
                      role="radio"
                      aria-checked={ownRoom === val}
                      onClick={() => {
                        setOwnRoom(val);
                        clearError("ownRoom");
                      }}
                      className={cn(
                        "min-w-20 rounded-lg border px-4 py-2 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                        ownRoom === val
                          ? "border-primary bg-secondary"
                          : "hover:bg-muted",
                      )}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </fieldset>
            </>
          )}

          {step === 2 && (
            <div className="grid gap-4 sm:grid-cols-2">
              {contactFields.map((f) => (
                <div key={f.key} className="grid gap-1.5">
                  <Label htmlFor={`c-${f.key}`}>{f.label}</Label>
                  <Input
                    id={`c-${f.key}`}
                    type={f.type ?? "text"}
                    required={f.required}
                    value={contact[f.key]}
                    aria-invalid={Boolean(errors[f.key])}
                    aria-describedby={
                      errors[f.key] ? `error-${f.key}` : undefined
                    }
                    onChange={(e) => {
                      setContact((p) => ({...p, [f.key]: e.target.value}));
                      clearError(f.key);
                    }}
                  />
                  {errors[f.key] && (
                    <p
                      id={`error-${f.key}`}
                      role="alert"
                      className="text-sm text-destructive"
                    >
                      {errors[f.key]}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}

          <div className="flex items-center justify-between border-t pt-6">
            {step > 0 ? (
              <Button
                variant="default"
                className="cursor-pointer hover:border-primary hover:border-bs-accent-foreground"
                onClick={() => {
                  setErrors({});
                  setStep(step - 1);
                }}
              >
                <ArrowLeft aria-hidden className="mr-2" />
                Zurück
              </Button>
            ) : (
              <span />
            )}
            {step < STEPS.length - 1 ? (
              <Button onClick={continueToNextStep}>
                Weiter
                <ArrowRight aria-hidden />
              </Button>
            ) : (
              <Button onClick={continueToNextStep}>
                Absenden
                <ArrowRight aria-hidden />
              </Button>
            )}
          </div>
        </div>

        <aside
          aria-live="polite"
          className="h-fit rounded-xl bg-dark p-5 text-dark-foreground lg:sticky lg:top-24"
        >
          <div className="flex items-center gap-2 text-sm font-medium text-emerald-300">
            <Clock className="size-4" aria-hidden />
            Live-Berechnung
          </div>
          <p className="mt-4 text-xs text-white/70">Gewichtete Beschäftigte</p>
          <p className="font-heading text-3xl font-bold tabular-nums">
            {numberFormat.format(weighted)}
            <span className="ml-2 text-sm font-normal text-white/70">
              Personen
            </span>
          </p>
          <p className="mt-4 border-t border-white/10 pt-4 text-xs text-white/70">
            Gesetzliche Grundbetreuungszeit
          </p>
          <p className="font-heading text-3xl font-bold tabular-nums">
            {numberFormat.format(total)}
            <span className="ml-2 text-sm font-normal text-white/70">
              Std. / Jahr
            </span>
          </p>
          <p className="mt-3 text-xs text-white/70">
            {numberFormat.format(weighted)} gewichtete Beschäftigte ×{" "}
            {numberFormat.format(perPerson)} Std. (Gruppe {branch.group})
          </p>
          <p className="mt-4 rounded-lg bg-white/10 p-3 text-xs text-white/80">
            Unverbindliche Erstberechnung nach DGUV Vorschrift 2, Anlage 1.
          </p>
          <p className="mt-4 rounded-lg bg-white/10 p-3 text-xs text-white/80">
            Die betriebsspezifische Betreuung kommt hinzu.
          </p>
        </aside>
      </div>
    </div>
  );
}
