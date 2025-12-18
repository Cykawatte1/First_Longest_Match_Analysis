import type {AnalysisTriple, DfaDefinition, FlmAnalysisResult} from "../dfa/dfaTypes.ts";
import { runFlmAnalysis } from "../dfa/flm.ts";
import { processEAEF } from "./dsl/DSL.ts";
import type { dslElement } from "../structure/ControlBar.ts"


type application = {
    input : dslElement | null,
    dfa : DfaDefinition | null,
    result : FlmAnalysisResult | null,
    guiStack : AnalysisTriple[]
    futureStack : AnalysisTriple[]
};

const instance : application = {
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
    //on hold während analysis triples überprüft werden
    //idee prinzipielle funktion muss eingeführt werden um passende analysis triple an
    //oberflächendarstellung anzupassen
    //funktion in controller stecken?
}