/**
 * First-Longest-Match (FLM) Implementation für deterministische DFAs.
 *
 * Diese Datei implementiert:
 *
 * 1. computeProductiveStates(dfa)
 *    -> Berechnet die Menge aller Zustände, von denen aus noch
 *       ein akzeptierender Zustand erreichbar ist (produktiv).
 *
 * 2. runFlmAnalysis(dfa, input)
 *    -> Führt die FLM-Analyse im Sinne der Vorlesungsfolien aus.
 *       Liefert eine Liste von Tripeln und erkannte Token-Sequenz.
 */

import type {
    AnalysisTriple,
    DfaDefinition,
    FlmAnalysisResult,
    StateId,
    TokenId,
    TokenInstance,
} from './dfaTypes';

/* ---------------------------------------------------------------------
   computeProductiveStates
   ---------------------------------------------------------------------
   Idee:
   - Ein Zustand q ist "produktiv", wenn es ein Wort x gibt mit
       δ(q, x) ∈ F
     also: von q aus kann noch (eventuell nach mehreren Schritten) ein
     akzeptierender Zustand erreicht werden.
   - Wir berechnen die Menge P aller produktiven Zustände per
     Rückwärts-BFS ausgehend von allen Finalzuständen.
   - Rückwärtsgraph: für jeden Übergang from --a--> to fügen wir in
     reverse[to] den Vorgänger from hinzu.
   - Start in der Queue: alle akzeptierenden Zustände.
   - Laufzeit: O(|Q| + |δ|).
   ------------------------------------------------------------------ */
function computeProductiveStates(dfa: DfaDefinition): Set<StateId> {
    const productive = new Set<StateId>();
    // reverse[to] = [list of from states that have a transition to "to"]
    const reverse: Record<StateId, StateId[]> = {};

    // Baue reverse graph
    for (const from of dfa.states) {
        for (const sym of dfa.alphabet) {
            const to = dfa.transitions[from][sym];
            if (!reverse[to]) reverse[to] = [];
            reverse[to].push(from);
        }
    }

    // BFS initialisieren mit allen finalen Zuständen
    const queue: StateId[] = [];
    for (const f of dfa.acceptingStates) {
        productive.add(f);
        queue.push(f);
    }

    // klassische BFS über reverse graph
    while (queue.length > 0) {
        const q = queue.shift()!;
        const preds = reverse[q] || [];
        for (const p of preds) {
            if (!productive.has(p)) {
                productive.add(p);
                queue.push(p);
            }
        }
    }

    return productive;
}

/* ---------------------------------------------------------------------
   Hilfsfunktionen
   --------------------------------------------------------------------- */

// Überprüft, ob ein Zustand final ist
function isFinal(dfa: DfaDefinition, state: StateId): boolean {
    return dfa.acceptingStates.includes(state);
}

// gibt Info zurück, ob state einem Token zugeordnet ist (tokenId + priority)
// (oder null, falls state nicht final / keine Tokenzuordnung)
function getFinalToken(
    dfa: DfaDefinition,
    state: StateId
): { tokenId: TokenId; priority: number } | null {
    const info = dfa.finalTokens[state];
    return info ?? null;
}

interface FlmInternalStep {
    mode: 'N' | TokenId;
    state: StateId;
    inputPos: number;
    inputSymbol: string | null;
    outputSymbol: TokenId | 'lexerr' | null;
    ruleId: string;
    description: string;
}

/* ---------------------------------------------------------------------
   runFlmAnalysis
   ---------------------------------------------------------------------
   Beschreibung:
   - input: Eingabewort (String) über Alphabet Σ (ein Zeichen = Symbol)
   - dfa: deterministischer DFA (vollständig bzgl. Alphabet)
   - Result: FlmAnalysisResult mit Tripeln (Schrittprotokoll) und Tokenfolge

   Kernidee (Folien):
   - Wir simulieren einen Produkt-/Backtrackautomaten.
   - Zustand wird durch (mode, q, startIndex, i, candidateToken) beschrieben:
       mode ∈ { "N" } ∪ {TokenId}    // "N" = normal mode, sonst Lookahead mit gemerktem Token
       q: aktueller DFA-Zustand
       startIndex: Startposition des gerade versuchten Lexems
       i: aktuelle Leseposition (Index in input)
       candidateToken: falls während Lookahead ein Finalzustand erreicht wurde,
                       merken wir (tokenId, endIndex)
   - Wir führen schrittweise Übergänge aus und protokollieren Tripel.
   - Produktive Zustände: falls Nachfolger nicht produktiv ist, wissen wir,
     dass keine Verlängerung mehr möglich ist (Backtrack).
   ------------------------------------------------------------------ */
export function runFlmAnalysis(dfa: DfaDefinition, input: string): FlmAnalysisResult {
    if (!input || input.length === 0) { //Eingabe nicht leer
        return {
            triples: [],
            tokens: [],
            success: false,
            errorMessage: 'Input word must be non-empty (Σ+).',
        };
    }

    const productive = computeProductiveStates(dfa); // Produktive Zustände einmalig berechnen (wichtig für Longest-Match-Entscheidungen)
    const steps: FlmInternalStep[] = []; //interne Schrittliste (wird später zu AnalysisTriple[], interface steht paar Zeilen drüber)
    const tokens: TokenInstance[] = [];  // erkannte Tokens (Result) (interface aus dfaTypes)

    // Produkt-/Backtrack-Automat: Anfangszustand
    let mode: 'N' | TokenId = 'N'; // "N" = normal, sonst Lookahead mit TokenId
    let q: StateId = dfa.startState; // aktueller Zustand im Produkt-DFA (hier: ursprünglicher DFA)
    let startIndex = 0; // Startindex des aktuellen Lexems
    let i = 0; // aktueller Lesekopf (Index in input)

    // candidateToken : wenn wir bereits einen akzeptierenden Zustand gesehen haben
    //   // candidateToken.endIndex ist die Position nach dem letzten Zeichen des Kandidaten
    let candidateToken: { tokenId: TokenId; endIndex: number } | null = null;

    // Hilfsfunktionen zum Protokollieren eines Schritts
    function pushStep(
        ruleId: string,
        description: string,
        inputPos: number,
        inputSymbol: string | null,
        outputSymbol: TokenId | 'lexerr' | null,
    ) {
        steps.push({
            mode,
            state: q,
            inputPos,
            inputSymbol,
            outputSymbol,
            ruleId,
            description,
        });
    }

    // -------------Hauptschleife------------
    while (true) {
        // Fall A: noch Zeichen übrig -> normalen Übergang ausführen
        if (i < input.length) {
            const a = input[i];
            const next = dfa.transitions[q]?.[a];

            // Wenn Transition nicht definiert ist => Laufzeit-Fehler (Alphabetverletzung)
            if (!next) {
                pushStep(
                    'runtime-missing-transition',
                    'No transition for current symbol; lexical error.',
                    i,
                    a,
                    'lexerr',
                );
                return finalize(false, 'Missing transition at runtime');
            }

            q = next; // aktuellen Zustand aktualisieren

            // Prüfe Produktivität und ob Zustand final ist
            const qPrimeProductive = productive.has(q);
            const finalInfo = getFinalToken(dfa, q);
            const qPrimeFinal = finalInfo !== null;

            // -----------Normal Mode-----------
            if (mode === 'N') {
                // Fall: Nachfolger ist produktiv, aber nicht final:
                // -> weiter lesen, noch kein Kandidat
                if (qPrimeProductive && !qPrimeFinal) {
                    pushStep(
                        'normal-productive-nonfinal',
                        'Normal mode: successor productive but not final.',
                        i,
                        a,
                        null,
                    );
                    i++;
                    continue;
                }
                // Fall: Nachfolger ist final:
                // -> Wir haben erstmals einen Kandidaten (Lookahead beginnt)
                else if (qPrimeFinal) {
                    // Speichere das Token + Endposition (i+1)
                    mode = finalInfo!.tokenId;
                    candidateToken = { tokenId: finalInfo!.tokenId, endIndex: i + 1 };
                    pushStep(
                        'normal-enter-lookahead',
                        `Normal mode: reached final state, candidate token ${finalInfo!.tokenId}.`,
                        i,
                        a,
                        null,
                    );
                    i++;
                    continue;
                }
                // Fall: Nachfolger nicht produktiv:
                // -> Von hier aus kein Finalzustand erreichbar und wir hatten noch keinen Kandidaten:
                // => lexerr (keine gültige FLM-Zerlegung)
                else {
                    pushStep(
                        'normal-nonproductive',
                        'Normal mode: no future final state reachable; lexical error.',
                        i,
                        a,
                        'lexerr',
                    );
                    return finalize(false, 'No longest-match decomposition (lexerr).');
                }
            }
            //-------Lookahead Mode----------
            else {
                // mode != "N" => wir haben einen Kandidaten (candidateToken sollte gesetzt sein)
                // Fall: produktiv & nicht final -> einfach weitermachen (vielleicht später final)
                if (qPrimeProductive && !qPrimeFinal) {
                    pushStep(
                        'lookahead-productive-nonfinal',
                        'Lookahead mode: successor productive but not final.',
                        i,
                        a,
                        null,
                    );
                    i++;
                    continue;
                }
                // Fall: final -> längeres Match gefunden => aktualisiere Kandidaten
                else if (qPrimeFinal) {
                    const newInfo = finalInfo!;
                    candidateToken = { tokenId: newInfo.tokenId, endIndex: i + 1 };
                    // wir setzen mode auf den (evtl. anderen) tokenId; Priorität wurde bereits
                    // beim Product-DFA-Mapping berücksichtigt (finalTokens).
                    mode = newInfo.tokenId;
                    pushStep(
                        'lookahead-update-candidate',
                        `Lookahead mode: reached new final state, candidate token ${newInfo.tokenId}.`,
                        i,
                        a,
                        null,
                    );
                    i++;
                    continue;
                }
                    // Fall: nicht produktiv -> keine Verlängerung möglich:
                    // Der bisherige candidateToken ist das Longest-Match -> Ausgabe + Backtrack
                else {
                    if (!candidateToken) {
                        // Sollte in korrekter FLM-Simulation nicht vorkommen (defensiv absichern)
                        pushStep(
                            'lookahead-no-candidate',
                            'Lookahead mode: lost productivity without candidate; lexical error.',
                            i,
                            a,
                            'lexerr',
                        );
                        return finalize(false, 'No candidate token during lookahead (lexerr).');
                    }

                    // Erzeuge das Token aus startIndex..candidateToken.endIndex (end exclusive)
                    const lexeme = input.slice(startIndex, candidateToken.endIndex);
                    tokens.push({
                        lexeme,
                        tokenId: candidateToken.tokenId,
                    });

                    // Protokolliere den ε-Ausgabe-Schritt (Backtrack-Ausgabe)
                    pushStep(
                        'lookahead-backtrack-output',
                        `Backtrack: output token ${candidateToken.tokenId} and reset to start.`,
                        candidateToken.endIndex,
                        null,
                        candidateToken.tokenId,
                    );

                    // Backtrack-Reset:
                    // - setze Leseposition auf Ende des erkannten Tokens
                    // - setze q zurück auf Startzustand
                    // - setze mode zurück auf "N"
                    // - lösche candidateToken
                    startIndex = candidateToken.endIndex;
                    i = startIndex;
                    q = dfa.startState;
                    mode = 'N';
                    candidateToken = null;

                    // Wenn wir am Ende angekommen sind, fertig
                    if (startIndex >= input.length) {
                        return finalize(true);
                    }
                    // andernfalls weiter mit nächster Runde
                    continue;
                }
            }
        }
        // FALL B: Ende der Eingabe erreicht (i >= input.length)
        else {
            // Wenn noch ein Kandidat existiert (Lookahead offen), dann ist dieser das Longest-Match
            if (mode !== 'N' && candidateToken) {
                const lexeme = input.slice(startIndex, candidateToken.endIndex);
                tokens.push({
                    lexeme,
                    tokenId: candidateToken.tokenId,
                });

                pushStep(
                    'eoi-output-candidate',
                    `End of input: output candidate token ${candidateToken.tokenId}.`,
                    candidateToken.endIndex,
                    null,
                    candidateToken.tokenId,
                );

                // Backtrack-Reset analog zur Schleife oben
                startIndex = candidateToken.endIndex;
                mode = 'N';
                q = dfa.startState;
                if (startIndex === input.length) {
                    // Eingabe vollständig verarbeitet
                    return finalize(true);
                }
                i = startIndex;
                continue;
            }
            // Wenn kein Lookahead offen, aber q final ist -> gib letztes Token aus
            else if (isFinal(dfa, q)) {
                const info = getFinalToken(dfa, q);
                if (!info) {
                    // Falls ein finaler Zustand keine Tokenzuordnung hat, ist das ein Inkonsistenzfall
                    return finalize(false, 'Final state has no token mapping.');
                }
                const lexeme = input.slice(startIndex, i);
                tokens.push({
                    lexeme,
                    tokenId: info.tokenId,
                });

                pushStep(
                    'eoi-output-final',
                    `End of input: final state -> output token ${info.tokenId}.`,
                    i,
                    null,
                    info.tokenId,
                );

                return finalize(true);
            }
            // Sonst: kein Kandidat, kein finaler Zustand -> lexerr
            else {
                pushStep(
                    'eoi-no-final',
                    'End of input: no final state and no candidate; lexical error.',
                    i,
                    null,
                    'lexerr',
                );
                return finalize(false, 'No FLM analysis exists for input (lexerr).');
            }
        }
    }

    /* ---------------------------------------------------------------------
     finalize: Baue das FlmAnalysisResult aus den internen steps & tokens
     --------------------------------------------------------------------- */
    function finalize(success: boolean, errorMessage?: string): FlmAnalysisResult {
        const triples: AnalysisTriple[] = steps.map((s, idx) => ({
            stepIndex: idx,
            state: s.state,
            inputSymbol: s.inputSymbol,
            outputSymbol: s.outputSymbol,
            ruleId: s.ruleId,
            description: s.description,
            mode: s.mode,
            inputPosition: s.inputPos,
        }));

        return {
            triples,
            tokens,
            success,
            errorMessage,
        };
    }
}
