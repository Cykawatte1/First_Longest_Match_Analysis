import "../structure/ControlBar.ts";
import type {dslElement} from "../structure/ControlBar.ts";

/**
 * Methode um die eAEF DSL an die Logik zu senden
 * @param dsl Die DSL aufgeteilt in ihre einzelteile als Array
 * die Funktionen der Logik, die die gespaltenen String Elemente annehmen, müssen noch definiert werden!
 */
export function eAEFDowncast(dsl : dslElement) : void {
    console.log(dsl);
}

