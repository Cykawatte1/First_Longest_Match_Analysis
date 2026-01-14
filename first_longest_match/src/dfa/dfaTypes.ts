/**
Definition aller grundlegenden Typen, die für DFA, Produktautomat,
Backtrackingautomat sowie Tokens gebraucht werden. Nichts davon enthält
Logik, nur strukturelle Definitionen.
 */

export type StateId = string; // Zustände werden durch Strings repräsentiert (z.B. "1", "q0")
export type TokenId = string; // Token-IDs (z.B. "S1", "S2", ...)


/**
 * Der DFA. Er entspricht der Definition:
 * Menge von Zuständen
 * Alphabet
 * Übergangsfunktion δ(q,a)
 * Startzustand
 * Akzeptierende Zustände
 * Zusätzlich: finalTokens -> Token-ID + Priorität pro akzeptierendem Zustand
 */
export interface DfaDefinition {
    states: StateId[];    // Menge aller Zustände (Nodes)
    alphabet: string[];   // Menge aller Symbole (nur einzelne Zeichen) (Eingabeworte)
    transitions: Record<StateId, Record<string, StateId>>;  //Übergangsfunktion (Edges)
    startState: StateId;  // Der Startzustand
    acceptingStates: StateId[]; // Menge aller akzeptierenden Zustände
    finalTokens: Record<StateId, { tokenId: TokenId; priority: number } | undefined>; // Jeder akzeptierende Zustand kann (muss aber nicht) ein Token erzeugen. priority ist relevant, wenn mehrere Finalzustände konkurrieren.
    golfAutomataMachine? : any //nachträglich hinzugefügt um über den Rückverweis zum golf-Autom. zu verfügen
    // möglicherweise konkreten Typen erforschen in automata-golf
}

// Ein konkretes Token im Analyseergebnis. Bsp: lexeme = "while", tokenId = S1
export interface TokenInstance {
    lexeme: string;
    tokenId: TokenId;
    attributes?: Record<string, string>;
}

// Ein einzelner Schritt im FLM-Produkt-/Backtrackingautomaten
// Wird visualisiert als Tripel: (aktueller Zustand, gelesenes Symbol, ausgegebenes Symbol)
export interface AnalysisTriple {
    stepIndex: number;                       // Nummer dieses Schritts (0,1,2,...)
    state: StateId;                          // aktueller DFA-Zustand
    inputSymbol: string | null;              // gelesenes Zeichen (null = ε-Schritt)
    outputSymbol: TokenId | "lexerr" | null; // Token-Ausgabe, Fehler oder keine Ausgabe
    ruleId: string;                          // Name der angewendeten Regelform
    description: string;                     // Menschlich lesbare Erklärung
    mode: "N" | TokenId;                     // FLM-Modus "N" = normal, sonst Lookahead mit TokenId
    inputPosition: number;                   // Index im Eingabewort (i)
}

// Gesamtergebnis einer FLM-Analyse
export interface FlmAnalysisResult {
    triples: AnalysisTriple[];  // alle generierten Tripel
    tokens: TokenInstance[];    // endgültige Tokens
    success: boolean;           // ob Analyse ohne Fehler abgeschlossen wurde
    errorMessage?: string;      // falls Fehler aufgetreten ist
}

