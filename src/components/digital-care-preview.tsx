"use client";

import {useState} from "react";
import {ArrowRight} from "lucide-react";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {Label} from "@/components/ui/label";

const services = [
  "Arbeitsmedizin (ASiG)",
  "Arbeitssicherheit (ASiG)",
  "Gefährdungsbeurteilung",
  "Verkehrsmedizinische und -psychologische Untersuchungen",
  "Digitale Arbeitsschutzlösungen",
  "Betriebliches Eingliederungsmanagement (BEM)",
];

export function DigitalCarePreview() {
  const [showConfirmation, setShowConfirmation] = useState(false);

  return (
    <div className="space-y-5">
      <p className="rounded-lg bg-muted p-3 text-sm text-secondary-foreground">
        Vorschau: Ihre Angaben werden nicht gespeichert oder versendet. Es wird
        keine Einladung verschickt.
      </p>
      {showConfirmation ? (
        <div role="status" className="space-y-4">
          <div>
            <p className="text-sm font-semibold text-primary">
              Vorschau der späteren Bestätigung
            </p>
            <p className="mt-2 text-base leading-relaxed text-dark">
              Vielen Dank für Ihre Anfrage! Wir melden uns schnellstmöglich bei
              Ihnen mit einer Einladung zu einem Online-Gespräch.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={() => setShowConfirmation(false)}
          >
            Zurück zum Formular
          </Button>
        </div>
      ) : (
        <form
          className="grid gap-4 md:grid-cols-2"
          onSubmit={(event) => {
            event.preventDefault();
            setShowConfirmation(true);
          }}
        >
          <div className="grid gap-2 md:col-span-2">
            <Label htmlFor="digital-service">Ich interessiere mich für *</Label>
            <select
              id="digital-service"
              name="service"
              required
              defaultValue=""
              className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <option value="" disabled>Bitte auswählen</option>
              {services.map((service) => (
                <option key={service} value={service}>{service}</option>
              ))}
            </select>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="digital-company">Firmenname *</Label>
            <Input id="digital-company" name="company" autoComplete="organization" required className="h-10" />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="digital-contact">Ansprechpartner *</Label>
            <Input id="digital-contact" name="contact" autoComplete="name" required className="h-10" />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="digital-email">E-Mail-Adresse *</Label>
            <Input id="digital-email" name="email" type="email" autoComplete="email" required className="h-10" />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="digital-phone">Telefonnummer für Rückfragen (optional)</Label>
            <Input id="digital-phone" name="phone" type="tel" autoComplete="tel" className="h-10" />
          </div>
          <Button type="submit" className="w-full sm:w-fit">
            Dankesansicht ansehen <ArrowRight aria-hidden />
          </Button>
        </form>
      )}
    </div>
  );
}
