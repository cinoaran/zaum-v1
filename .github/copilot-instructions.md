# Projekt: Kundenportal für arbeitsmedizinische und sicherheitstechnische Anfragen

## Zweck

Strukturierte Anfrage statt Freitext. Unternehmen (B2B) fordern Leistungen an,
der Anbieter prüft und erstellt Angebote. Keine automatisierten fachlichen
Entscheidungen, keine Preiszusagen, keine medizinischen Daten.
Alle Ergebnisse des Rechners sind unverbindliche Orientierung.

## Stack

- Next.js 16.4.6, TypeScript strikt
- zod, react-hook-form, @hookform/resolvers (Versionen aus package.json beachten)
- Vitest für Tests
- shadcn (Version aus package.json beachten ^4.23.1)

## Regeln

- Deutsche UI-Texte, Fehlermeldungen verständlich und ohne Fachjargon.
- Validierung nur über Zod-Schemas in /lib/schemas, nie inline in Komponenten.
- Server-Actions src\lib\db\needs-calculator.ts getNeeds-Calculator, addNeeds-Calculator und updateNeeds-Calculator als zentrale Schnittstelle für den Bedarfskalkulator implementieren.
  Beim addNeeds-Calculator müssen alle erforderlichen Felder validiert und korrekt initialisiert werden, Datensatz wird erst später in die DB gescrieben. Vorerst reicht eine Rückgabe der Daten an den Client.
- Fachliche Zuordnungen (Tätigkeit zu Vorsorge) nie erfinden. Offene Punkte als
  TODO mit Frage hinterlassen.
- Vorsorge-Bezeichnungen nach ArbMedVV (Pflicht-, Angebots-, Wunschvorsorge).
  G-Nummern nur als optionales Zusatzfeld, nicht als Hauptbezeichnung.
- Fachliche Referenzdaten später in DB-Tabellen mit Versionierung, nicht im Code.
- Keine echten personenbezogenen Daten in Beispielen, Tests oder Logs.
- Auth, Rollen und Löschlogik nie ohne Rückfrage ändern.

## Arbeitsweise

- Kleine Schritte, pro Auftrag eine Aufgabe.
- Nach jeder Änderung Tests ausführen und das Ergebnis nennen.
- Nichts installieren ohne Rückfrage.
- Änderungen an der Projektstruktur oder Konfiguration nur nach Absprache.
