import "../structure/ControlBar.ts";
import type {dslElement} from "../structure/ControlBar.ts";
import type {DfaDefinition} from "../dfa/dfaTypes.ts";
import {
    applicationReset,
    getApplicationFinalOutput,
    getApplicationFutureTriples,
    type GuiTriple
} from "../logik/Application.ts";
import {runFLM, setDSLElement, translateDFA, getApplicationGuiTriples,
    getApplicationAutomata, moveApplicationForward, moveApplicationBackwards} from "../logik/Application.ts";

/**
 * Controller als Vermittler zwischen View/Nutzereingabe und der Logik.
 * Inputs auf der View -> Controller ruft Application auf.
 */

/**
 * Methode um die eAEF DSL an die Logik zu senden
 * @param dsl Die DSL aufgeteilt in ihre einzelteile als Array
 * die Funktionen der Logik, die die gespaltenen String Elemente annehmen, müssen noch definiert werden!
 */
export function eAEFDowncast(dsl : dslElement) : void {
    setDSLElement(dsl);
    translateDFA();
}

//führt FLM Analysis aus. Überlegung ob Rückgabetyp boolean um zu erkennen ob Analyse erfolgreich war oder nicht.
export function flmAnalysis(input : string) : void {
    runFLM(input);
}

//Vermutung: falls du hier die Referenzvariable nimmst von GuiTriple nimmst
//und dann forward/backward gehst, wird es es nicht nötig sein
//nochmal getTriples zum update aufzurufen, da man auf das selbe (nun geupdatete)
//Array zeigt ala Java
export function getTriples() : GuiTriple[] {
    return getApplicationGuiTriples();
}

/**
 * Gibt den finalOutput einer Analyse zurück. Falls es keine Analyse gab, wird null zurückgegeben.
 */
export function getFinalOutput() : string | null {
    return getApplicationFinalOutput();
}

export function getBacktrackAutomata() : DfaDefinition {
    return getApplicationAutomata();
}

export function goForward() : void {
    moveApplicationForward();
}

export function goBackward() : void {
    moveApplicationBackwards();
}

export function goToBeginning() : void {
    const triples : GuiTriple[] = getApplicationGuiTriples();
    while (triples.length > 1) { //referenzvariable aus instance, length sollte sich somit mit verändern
        moveApplicationBackwards(); //hoffe es läuft nicht iterativ ab und man sieht wie es schritt für schritt zurück geht
        //werden wir wohl erst später sehen
    }
}

export function goToEnd() : void {
    const futureTriples : GuiTriple[] = getApplicationFutureTriples();
    while (futureTriples.length > 0) {
        moveApplicationForward();
    }
}

export function reset() : void {
    applicationReset();
}

//überlegung ob import hier wirklich sein soll, da soweit ich
//weiß nur der text in die Frontend "DSL eingeben..." box importiert wird
//anschließend kann ja die pipeline auf den inhalt der box angewandt werden
//wobei wir nur einen import button haben, hab nicht in SRS reingeschaut ob wir auch importen für JSON
export function importText() : void {

}

export function exportDSL() : void {

}

export function exportJSON() : void {

}
