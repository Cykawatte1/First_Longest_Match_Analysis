import './ControlBar.ts';
import { eAEFDowncast, flmAnalysis } from "../controller/ControlbarController.ts";

export interface dslElement {
    name: string | null,
    regex: string | null,
    dslSyntax: string[],
    finals: string[][] //Schreibweise string[][] sagt, finals ist ein Array, in dem String Arrays gespeichert werden sollen
}


export function eAEFSplitter() : void {
    const dslElement = document.getElementById("dsl-textarea") as HTMLTextAreaElement;
    const dsl : string = dslElement.value;

    //Erstellung eines string[] wo alle lines die nicht leer sind drinne gespeichert sind
    const lines : string[] = dsl.split('\n').map(line => line.trim()).filter(line => line.length > 0);

    const result : dslElement = {
        name : null,
        regex : null,
        dslSyntax : [],
        finals : [],
    };

    // Regex um die Tags ausfindig zu machen
    const nameRegex = /#\s*@NAME\s+(.*)/;
    const regexRegex = /#\s*@REGEX\s+(.*)/;
    const finalRegex = /#\s*@FINAL\s+(.*)/;

    for (const line of lines) {
        let match;

        match = line.match(nameRegex);
        if (match) {
            //replaceAll() Methode um die Anführungszeichen ganz vorne und hinten rauszusortieren
            result.name = match[1].replaceAll(/"/g, "");
            continue;
        }
        match = line.match(regexRegex);
        if (match) {
            result.regex = match[1].replaceAll(/"/g, "");
            continue;
        }
        match = line.match(finalRegex);
        if (match) {
            const cleanLine = match[1].trim().replace(/^"|"$/g, "");
            const finals : string[] = cleanLine.split(/"\s+"/);
            result.finals.push(finals);
            console.log("result finals:")
            console.log(result.finals)
            continue;
        }
        if (!line.startsWith('#')) {
            result.dslSyntax.push(line.replaceAll(/"/g, ""));
            continue;
        }
    }
    eAEFDowncast(result);
}


export function flmInputDowncast(): void {
    const flmInput = document.getElementById("dsl-searchbar") as HTMLInputElement;
    flmAnalysis(flmInput.value);
}

export function clearTextarea() : void {
    const dslElement = document.getElementById("dsl-textarea") as HTMLTextAreaElement;
    dslElement.value = "";
}

export function clearInputfield() : void {
    const searchbarElement = document.getElementById("dsl-searchbar") as HTMLTextAreaElement;
    searchbarElement.value = "";
}
