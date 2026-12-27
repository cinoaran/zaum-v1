// Untersuchungsarten für den Terminassistenten. Als reine Daten gehalten, damit sie später ersetzt werden können.
export type Location = { id: string; label: string; hint: string };

export const locations: Record<string, Location> = {
  praxis: {
    id: "praxis",
    label: "Praxis Berlin-Spandau",
    hint: "Vor Ort in unserer Praxis",
  },
  betrieb: {
    id: "betrieb",
    label: "Im Unternehmen",
    hint: "Wir kommen zu Ihnen",
  },
};

export const examinations: {
  id: string;
  label: string;
  price: number;
  minutes: number;
}[] = [
  { id: "fev", label: "LKW / Bus Führerschein (FeV)", price: 95, minutes: 45 },
  { id: "g25", label: "Fahr-, Steuer- und Überwachungstätigkeiten (G25)", price: 65, minutes: 30 },
  { id: "g37", label: "Bildschirmarbeit (G37)", price: 45, minutes: 30 },
  { id: "g20", label: "Lärm (G20)", price: 55, minutes: 30 },
  { id: "g24", label: "Hauterkrankungen (G24)", price: 55, minutes: 30 },
  { id: "g26", label: "Atemschutzgeräte (G26)", price: 75, minutes: 45 },
  { id: "einstellung", label: "Einstellungsuntersuchung", price: 70, minutes: 30 },
];

export const slotTimes = ["08:30", "09:15", "10:00", "11:30", "14:00"];
export const weekdays = [1, 2, 3, 4, 5];
export const languages = ["Deutsch", "English", "Türkçe", "Русский", "العربية"] as const;
