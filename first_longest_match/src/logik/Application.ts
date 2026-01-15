import type {AnalysisTriple, DfaDefinition, FlmAnalysisResult} from "../dfa/dfaTypes.ts";
import { runFlmAnalysis } from "../dfa/flm.ts";
import { processEAEF } from "./dsl/DSL.ts";
import type { dslElement } from "../structure/ControlBar.ts"

// Logging System
type LogCallback = (message: string) => void;
const logListeners: LogCallback[] = [];

/**
 * Meldet einen Listener an, der bei jedem neuen Log-Eintrag aufgerufen wird.
 * Gibt eine Funktion zum Abmelden zurück (Cleanup).
 */
export function subscribeToLogs(callback: LogCallback): () => void {
    logListeners.push(callback);
    return () => {
        const index = logListeners.indexOf(callback);
        if (index > -1) logListeners.splice(index, 1);
    };
}

/**
 * Sendet eine Nachricht an alle angemeldeten Listener (z.B. die Konsole).
 */
export function logToConsole(message: string) {
    const timestamp = new Date().toLocaleTimeString();
    const formattedMessage = `[${timestamp}] ${message}`;
    logListeners.forEach(cb => cb(formattedMessage));
}

/**
 * Repräsentiert einen einzelnen Schritt in der GUI-Darstellung.
 * Enthält bereits aufbereitete Strings (z.B. das Leseband mit Sternchen).
 */
export type GuiTriple = {
    mode : string,
    readingTape : string,
    output : string,
    rule : string;
}

/**
 * Zentraler State-Container der Anwendung.
 */
type Application = {
    input : dslElement | null,
    dfa : DfaDefinition | null,
    result : FlmAnalysisResult | null,
    guiStack : GuiTriple[]
    futureStack : GuiTriple[]
};


/**
 * Das Singleton-Objekt (einzige Instanz der Anwendung).
 */
const instance : Application = {
    input : null,
    dfa : null,
    result : null,
    guiStack : [],
    futureStack : []
}

export function setDSLElement(dslElement : dslElement) : void {
    instance.input = dslElement;
    logToConsole("DSL Input received"); // Info log
}

/**
 * Wandelt die DSL-Eingabe in einen DFA um.
 * Fängt Fehler beim Parsen ab und loggt sie.
 */
export function translateDFA() : void {
    if (instance.input === null) {
        logToConsole("ERROR: Input is required but was null.");
        return; // Statt Error werfen, loggen und abbrechen (SRS Req 32, 57)
    }

    // Try-Catch Block um Syntaxfehler der DSL abzufangen (SRS Req 31)
    try {
        instance.dfa = processEAEF(instance.input);
        logToConsole(`DFA imported successfully. Start state: ${instance.dfa.startState}`);
    } catch (e: any) {
        logToConsole(`DSL SYNTAX ERROR: ${e.message}`);
        instance.dfa = null;
    }
}

/**
 * Führt die FLM-Analyse für ein Eingabewort aus und initialisiert die GUI-Stacks.
 *
 * @param input - Das zu analysierende Wort.
 */
export function runFLM(input : string) : void {
    if (instance.dfa === null) {
        logToConsole("ERROR: No valid DFA loaded.");
        return;
    }
    logToConsole(`Starting FLM analysis for input: "${input}"`);

    instance.result = runFlmAnalysis(instance.dfa, input); //Aufruf von flm.ts

    // Prüfung auf Fehler im Resultat (z.B. leeres Wort, lexerr)
    if (!instance.result.success) {
        logToConsole(`ANALYSIS FAILED: ${instance.result.errorMessage}`);
    } else {
        logToConsole("Analysis finished successfully.");
    }

    // Stacks zurücksetzen
    instance.guiStack = [];
    instance.futureStack = [];

    // Algorithmus-Ergebnis in GUI-Schritte umwandeln
    const guiTriples : GuiTriple[] = translateFLMAnalysis(instance.result, input);

    if(guiTriples.length > 0) {
        instance.guiStack.push(guiTriples[0]); //Ersten Schritt sofort anzeigen
        instance.futureStack = guiTriples.slice(1).reverse(); // Restliche Schritte kommen in den Future-Stack (umgekehrt, damit pop() den nächsten liefert)
    }
}

/**
 * Wandelt die technischen Analysedaten (AnalysisTriple) in anzeigbare Daten (GuiTriple) um.
 * Hier wird vor allem das "Leseband" (Stringmanipulation) zusammengebaut.
 */
export function translateFLMAnalysis(input : FlmAnalysisResult, wordInput : string) : GuiTriple[] {
    if(!input.triples || input.triples.length === 0) return [];

    let curOutput : string = "";
    let curTrailingInput : string = ""; // Hilfsvariable für Lookahead-Visualisierung

    //starting triple manuell hinzufügen
    const shownTriples : GuiTriple[] = [{
        mode : "N", readingTape : "*" + instance.dfa?.startState + "*" + wordInput, output : "", rule : "start"} //rule Feld später vllt ändern
    ];
    const internalTriples : AnalysisTriple[] = input.triples;

    for (const internalTriple of internalTriples) {
        // Logik zur String-Erstellung je nach Regel-Typ
        // (Baut den String "*Zustand*Restwort" zusammen)
        switch (internalTriple.ruleId) {
            case "normal-productive-nonfinal" : {
                shownTriples.push({
                    mode : "N",
                    readingTape : "*" + internalTriple.state + "*" + wordInput.slice(internalTriple.inputPosition + 1, wordInput.length),
                    output : curOutput,
                    rule : internalTriple.ruleId
                });
                break;
            }
            case "normal-enter-lookahead" : {
                shownTriples.push({
                    mode : internalTriple.mode,
                    readingTape : "*" + internalTriple.state + "*" + wordInput.slice(internalTriple.inputPosition + 1, wordInput.length),
                    output : curOutput,
                    rule : internalTriple.ruleId
                });
                break;
            }
            case "normal-nonproductive" : {
                input.tokens.push({
                    lexeme : "",
                    tokenId : "lexerr"
                });
                break;
            }
            case "lookahead-productive-nonfinal" : {
                curTrailingInput = curTrailingInput + internalTriple.inputSymbol;
                shownTriples.push({
                    mode : internalTriple.mode,
                    readingTape : curTrailingInput + "*" + internalTriple.state + "*" + wordInput.slice(internalTriple.inputPosition + 1, wordInput.length),
                    output : curOutput,
                    rule : internalTriple.ruleId
                });
                break;
            }
            case "lookahead-update-candidate" : {
                curTrailingInput = "";
                shownTriples.push({
                    mode : internalTriple.mode,
                    readingTape : "*" + internalTriple.state + "*" + wordInput.slice(internalTriple.inputPosition + 1, wordInput.length),
                    output : curOutput,
                    rule : internalTriple.ruleId
                });
                break;
            }
            case "lookahead-backtrack-output" : { //bemerke obwohl kein zeichen konsumiert wird, wird trotzdem der
                curTrailingInput = "";            //input index um 1 nach vorne geschoben bei dieser regel
                curOutput = curOutput + internalTriple.outputSymbol;
                shownTriples.push({
                    mode : "N",
                    readingTape : "*" + instance.dfa?.startState + "*" + wordInput.slice(internalTriple.inputPosition, wordInput.length),
                    output : curOutput,
                    rule : internalTriple.ruleId
                });
                break;
            }
            case "eoi-no-final" : {
                input.tokens.push({
                    lexeme : "",
                    tokenId : "lexerr" //wird nicht automatisch als TokenInstance abgelegt und muss somit manuell hinzugefügt werden
                });
                break;
            }
            case "eoi-output-final" : {
                //prinzipiell irrelevant
                break;
            }
            case "eoi-output-candidate" : {
                curTrailingInput = "";
                curOutput = curOutput + internalTriple.outputSymbol;
                shownTriples.push({
                    mode : "N",
                    readingTape : "*" + instance.dfa?.startState + "*" + wordInput.slice(internalTriple.inputPosition, wordInput.length),
                    output : curOutput,
                    rule : internalTriple.ruleId
                });
                break;
            }
            default : {
                //default case for error handling, may be subject to change
            }
        }
    }
    return shownTriples;
}

/**
 * Geht einen Schritt weiter: Nimmt Element vom Future-Stack und packt es auf den GUI-Stack.
 */
export function moveApplicationForward() : void {
    if (instance.futureStack.length === 0) {
        logToConsole("ERROR: No more Triples left, automata is already done.");
    } else {
        instance.guiStack.push(instance.futureStack.pop() as GuiTriple)

        // Falls das gerade gepushte Element das letzte war:
        if (instance.futureStack.length === 0) {
            printFinalOutput();
        }
    }

}

/**
 * Hilfsmethode für moveApplicationForward() um das FinalOutput auf der Console auszugeben
 */
function printFinalOutput() {
    const finalResult = instance.result;
    if (finalResult && finalResult.success) {
        logToConsole("FINAL OUTPUT: " + getApplicationFinalOutput());
    }
}

/**
 * Geht einen Schritt zurück: Nimmt Element vom GUI-Stack und packt es zurück auf den Future-Stack.
 * Verhindert, dass der allererste Schritt (Startzustand) entfernt wird.
 */
export function moveApplicationBackwards() : void {
    if (instance.guiStack.length <= 1) {
        logToConsole("ERROR: Always have atleast one Triple in automata.")
    } else {
        instance.futureStack.push(instance.guiStack.pop() as GuiTriple)
    }
}

// Getter-Funktionen (hauptsächlich für den Controller)
export function getApplicationGuiTriples() : GuiTriple[] {
    return instance.guiStack;
}

export function getApplicationFutureTriples() : GuiTriple[] {
    return instance.futureStack;
}

export function getApplicationAutomata() : DfaDefinition {
    return instance.dfa as DfaDefinition;
}

export function getApplicationFinalOutput() : string | null {
    if (instance.result === null)
        return null;

    let output : string = "";
    for (const s of instance.result.tokens)
        output = output + s.tokenId;
    return output;
}
/**
 * Setzt die Anwendung auf den Startzustand zurück.
 */
export function applicationReset() : void {
    instance.input = null;
    instance.dfa = null;
    instance.result = null;
    instance.guiStack = [];
    instance.futureStack =[];
}

export function applicationClearInput() : void {
    instance.input = null;
    instance.result = null;
    instance.guiStack = [];
    instance.futureStack = [];
}