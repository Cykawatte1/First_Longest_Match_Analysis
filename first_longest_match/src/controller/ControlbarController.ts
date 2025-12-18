import "../structure/ControlBar.ts";
import type {dslElement} from "../structure/ControlBar.ts";
import {runFLM, setDSLElement, translateDFA} from "../logik/Application.ts";

//Funktion um die eAEF DSL an die Logik zu senden
//Eingabe: Die DSL aufgeteilt in ihre einzelteile als Array
//die Funktionen der Logik, die die gespaltenen String Elemente annehmen müssen noch definiert werden
export function eAEFDowncast(dsl : dslElement) : void {
    setDSLElement(dsl);
    translateDFA();
}

export function flmAnalysis(input : string) : void {
    runFLM(input);
}

