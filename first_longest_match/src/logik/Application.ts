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


export type GuiTriple = {
    mode : string,
    readingTape : string,
    output : string,
    rule : string;
}

type Application = {
    input : dslElement | null,
    dfa : DfaDefinition | null,
    result : FlmAnalysisResult | null,
    guiStack : GuiTriple[]
    futureStack : GuiTriple[]
};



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

export function runFLM(input : string) : void {
    if (instance.dfa === null) {
        logToConsole("ERROR: No valid DFA loaded.");
        return;
    }
    logToConsole(`Starting FLM analysis for input: "${input}"`);

    instance.result = runFlmAnalysis(instance.dfa, input);

    // Prüfung auf Fehler im Resultat (z.B. leeres Wort, lexerr)
    if (!instance.result.success) {
        logToConsole(`ANALYSIS FAILED: ${instance.result.errorMessage}`);
    } else {
        logToConsole("Analysis finished successfully.");
    }

    instance.guiStack = [];
    instance.futureStack = [];

    const guiTriples : GuiTriple[] = translateFLMAnalysis(instance.result, input);

    if(guiTriples.length > 0) {
        instance.guiStack.push(guiTriples[0]);
        instance.futureStack = guiTriples.slice(1).reverse();
    }
}

export function translateFLMAnalysis(input : FlmAnalysisResult, wordInput : string) : GuiTriple[] {
    if(!input.triples || input.triples.length === 0) return [];

    let curOutput : string = "";
    let curTrailingInput : string = "";

    //starting triple has to be added manually
    const shownTriples : GuiTriple[] = [{
        mode : "N", readingTape : "*" + instance.dfa?.startState + "*" + wordInput, output : "", rule : "start"} //rule field may be subject to change later
    ];
    const internalTriples : AnalysisTriple[] = input.triples;


    for (const internalTriple of internalTriples) {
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
                //ab hier direkt die Ausgabe benutzen
                //hier möglicherweise für die Ausgabe die Regel beifügen?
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
            case "lookahead-backtrack-output" : { //bemerke obwohl keine zeichen konsumiert wird, wird trotzdem der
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
                //Ausgabe, ähnlich zu fall normal-nonproductive
                break;
            }
            case "eoi-output-final" : {
                //-||-
                break;
            }
            case "eoi-output-candidate" : {
                curTrailingInput = "";
                curOutput = curOutput + internalTriple.outputSymbol;
                shownTriples.push({
                    mode : "N",
                    readingTape : "*" + instance.dfa?.startState + "*" + wordInput.slice(internalTriple.inputPosition + 1, wordInput.length),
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

export function moveApplicationForward() : void {
    if (instance.futureStack.length === 0) {
        logToConsole("ERROR: No more Triples left, automata is already done.");
    } else {
        instance.guiStack.push(instance.futureStack.pop() as GuiTriple)
    }
}

export function moveApplicationBackwards() : void {} {
    if (instance.guiStack.length <= 1) {
        logToConsole("ERROR: Always have atleast one Triple in automata.")
    } else {
        instance.futureStack.push(instance.guiStack.pop() as GuiTriple)
    }
}

export function getApplicationGuiTriples() : GuiTriple[] {
    return instance.guiStack;
}

export function getApplicationFutureTriples() : GuiTriple[] {
    return instance.futureStack;
}

export function getApplicationAutomata() : DfaDefinition {
    return instance.dfa as DfaDefinition;
}

export function applicationReset() : void {
    instance.input = null;
    instance.dfa = null;
    instance.result = null;
    instance.guiStack = [];
    instance.futureStack =[];
}