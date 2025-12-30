import type {AnalysisTriple, DfaDefinition, FlmAnalysisResult} from "../dfa/dfaTypes.ts";
import { runFlmAnalysis } from "../dfa/flm.ts";
import { processEAEF } from "./dsl/DSL.ts";
import type { dslElement } from "../structure/ControlBar.ts"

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
}
export function translateDFA() : void {
    if (instance.input === null) {
        throw new Error("Input is required");
    }
    instance.dfa = processEAEF(instance.input);
}
export function runFLM(input : string) : void {
    if (instance.dfa === null) {
        throw new Error("Dfa is required");
    }
    instance.result = runFlmAnalysis(instance.dfa, input);
    instance.guiStack = [];
    instance.futureStack = [];

    const guiTriples : GuiTriple[] = translateFLMAnalysis(instance.result, input);

    instance.guiStack.push(guiTriples[0]);

    for (let i = 1; i < guiTriples.length; i++) {
        instance.futureStack.push(guiTriples[i]);
    }
}

export function translateFLMAnalysis(input : FlmAnalysisResult, wordInput : string) : GuiTriple[] {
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