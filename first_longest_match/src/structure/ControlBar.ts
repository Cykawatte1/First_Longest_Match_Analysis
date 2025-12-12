import './ControlBar.ts';
import { eAEFDowncast } from "../controller/ControlbarController.ts";


export function eAEFSplitter() {
    const dslElement = document.getElementById("dsl-textarea") as HTMLTextAreaElement;
    const dsl : string = dslElement.value;
    const dslArray = dsl.split("\n\n"); //splittet durch doppel Zeilenumbruch die einzlenen DSL-Elemente voneinander und speichert sie ins Array
    const dslName : string = dslArray[0];
    const dslRegex : string = dslArray[1];
    const dslSyntax : string = dslArray[2];
    const dslFinal = [];
    for(let i = 3; i <= dslArray.length + 1; i++) {
       dslFinal[i-3] = dslArray[i];
    }

    eAEFDowncast(dslName, dslRegex, dslSyntax, dslFinal);
}


