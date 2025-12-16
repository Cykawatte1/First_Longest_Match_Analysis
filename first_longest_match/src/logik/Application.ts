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
    instance.dfa = processEAEF(instance.input as dslElement);
}
export function runFLM(input : string) : void {
    instance.result = runFlmAnalysis(instance.dfa as DfaDefinition, input);
}