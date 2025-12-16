import type {AnalysisTriple, DfaDefinition, FlmAnalysisResult} from "../dfa/dfaTypes.ts";
import { runFlmAnalysis} from "../dfa/flm.ts";
import { processEAEF} from "./dsl/DSL.ts";


type application = {
    input : dslElement | null,
        dfa : DfaDefinition | null,
        result : FlmAnalysisResult | null,
        guiStack : AnalysisTriple[]
    futureStack : AnalysisTriple[]
};

export interface dslElement {
    name: string | null,
    regex: string | null,
    dslSyntax: string[],
    finals: string[][] //[0] == acc. state, [1] == name automaton, [2] == regex
}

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
export function translateDFA(input : dslElement) : void {
    instance.dfa = processEAEF(input);
}
export function runFLM(input : string) : void {
    //runFLM hat wird nicht aufgerufen falls null in instance sitzt
    instance.result = runFlmAnalysis(instance.dfa as DfaDefinition, input);
}