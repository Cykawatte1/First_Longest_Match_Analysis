# FOPRA_2526_Emrich_Sinner_Zimbelmann


- [ ] [Hier der Link zur TypeScript Dokumentation](https://www.typescriptlang.org/docs/)

# Visualizing Lexical Analysis: First-Longest-Match (FLM)

Dieses Projekt ist eine Webanwendung zur Visualisierung der **First-Longest-Match Analyse** in der lexikalischen Analyse (Compilerbau). Sie wurde im Rahmen des Fortgeschrittenenpraktikums an der Philipps-Universität Marburg entwickelt.

Das Tool ermöglicht es, deterministische endliche Automaten (DFA) mittels einer DSL zu definieren, ein Eingabewort zu simulieren und den Backtracking-Algorithmus des Scanners Schritt für Schritt nachzuvollziehen.

---

## 👥 Autoren

* **Dominik Sinner**
* **Elias Emrich**
* **Danny Zimbelmann**

**Kontext:** Fortgeschrittenenpraktikum "Programmiersprachen und Werkzeuge" (AG Prof. Dr. C. Bockisch).

---

## 🚀 Features

* **DFA-Import via DSL:** Definition von Automaten im *Extended Automata Exchange Format* (basierend auf `automata-golf`).
* **FLM-Visualisierung:**
    * Anzeige des **Lesebands** (Reading Tape) mit aktuellem Zustand und Lesekopf.
    * Unterscheidung zwischen **Normal Mode** (Suche nach Match) und **Lookahead Mode** (Gierige Suche nach längstem Match).
    * Visualisierung von **Backtracking-Schritten** bei Sackgassen.
* **Interaktive Steuerung:**
    * Schritt-für-Schritt Navigation (Vor/Zurück).
    * Sprung zum Anfang/Ende.
* **Logging:** Integrierte Konsole für Statusmeldungen und Syntaxfehler.
* **Technologie:** Single-Page-Application (SPA) basierend auf **React** und **TypeScript** (ohne Backend).

---

## Folgendes gilt für die lokale Installation mit Ausführung in einer IDE:

## 📋 Voraussetzungen

Bevor du beginnst, stelle sicher, dass folgende Software installiert ist:

* [Node.js](https://nodejs.org/) (Empfohlen: LTS Version, z.B. v18 oder neuer)
* npm (wird normalerweise mit Node.js installiert)

---

## 🛠 Installation & Start

Befolge diese Schritte, um das Projekt lokal auszuführen:

1.  **Repository klonen** (oder entpacken):
    ```bash
    git clone <repository-url>
    cd <projekt-ordner-name>
    ```

2.  **Abhängigkeiten installieren**:
    Stelle sicher, dass du dich im Verzeichnis mit der `package.json` befindest.
    ```bash
    npm install
    ```

3.  **Entwicklungsserver starten**:
    Startet die Anwendung lokal mit Vite.
    ```bash
    npm run dev
    ```

    Öffne anschließend die angezeigte URL (meist `http://localhost:5173/`) in deinem Browser.

---

## 🧪 Tests ausführen

Das Projekt enthält Unit-Tests für die Validierung der FLM-Logik und des DSL-Parsers (Jest).

```bash
npm test